import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import { auditPdf } from './audit-pdf.ts'
import { loadCvDocument } from './load-data.ts'
import { LOCALE_COPY } from './locale-copy.ts'
import { renderCvHtml } from './render-html.ts'
import type { Locale } from './types.ts'
import { validateCvDocument } from './validate.ts'

const execFileAsync = promisify(execFile)

const CHROME_CANDIDATES = ['google-chrome', 'chromium', 'chromium-browser'] as const

type CliOptions = {
  locales: Locale[]
  tailorPath?: string
  outPath?: string
  site: boolean
  validate: boolean
  chromePath?: string
}

function parseLocaleArg(value: string): Locale[] {
  if (value === 'en') {
    return ['en']
  }
  if (value === 'pt-BR') {
    return ['pt-BR']
  }
  if (value === 'all') {
    return ['en', 'pt-BR']
  }
  throw new Error(`Invalid --lang value "${value}". Expected "en", "pt-BR", or "all".`)
}

export function parseCliArgs(argv: string[]): CliOptions {
  let locales: Locale[] = ['en']
  let tailorPath: string | undefined
  let outPath: string | undefined
  let site = false
  let validate = true
  let chromePath: string | undefined

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--lang') {
      const value = argv[index + 1]
      if (!value) {
        throw new Error('Missing value for --lang')
      }
      locales = parseLocaleArg(value)
      index += 1
      continue
    }
    if (arg === '--tailor') {
      const value = argv[index + 1]
      if (!value) {
        throw new Error('Missing value for --tailor')
      }
      tailorPath = path.resolve(value)
      index += 1
      continue
    }
    if (arg === '--out') {
      const value = argv[index + 1]
      if (!value) {
        throw new Error('Missing value for --out')
      }
      outPath = path.resolve(value)
      index += 1
      continue
    }
    if (arg === '--site') {
      site = true
      continue
    }
    if (arg === '--no-validate') {
      validate = false
      continue
    }
    if (arg === '--chrome') {
      const value = argv[index + 1]
      if (!value) {
        throw new Error('Missing value for --chrome')
      }
      chromePath = value
      index += 1
      continue
    }
    throw new Error(`Unknown CLI argument: ${arg}`)
  }

  return { locales, tailorPath, outPath, site, validate, chromePath }
}

async function resolveChromeBinary(explicitPath?: string): Promise<string> {
  const preferred = explicitPath ?? process.env['CHROME_PATH']
  if (preferred) {
    return preferred
  }

  for (const candidate of CHROME_CANDIDATES) {
    try {
      const { stdout } = await execFileAsync('which', [candidate])
      const resolved = stdout.trim()
      if (resolved) {
        return resolved
      }
    } catch {
      // Try next candidate
    }
  }

  throw new Error(
    'Headless Chrome binary not found. Install google-chrome/chromium or pass --chrome <path>.'
  )
}

function resolveOutputPath(
  rootDir: string,
  locale: Locale,
  totalLocales: number,
  site: boolean,
  customOut?: string
): string {
  const defaultFilename = LOCALE_COPY[locale].defaultFilename
  if (!customOut) {
    const baseDir = site
      ? path.join(rootDir, 'src', 'assets', 'cv')
      : path.join(rootDir, 'dist', 'cv')
    return path.join(baseDir, defaultFilename)
  }
  if (totalLocales > 1 || !customOut.toLowerCase().endsWith('.pdf')) {
    return path.join(customOut, defaultFilename)
  }
  return customOut
}

async function renderPdfWithChrome(
  chromeBinary: string,
  htmlContent: string,
  outputPath: string
): Promise<void> {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'cv-render-'))
  try {
    const htmlPath = path.join(tempDir, 'cv.html')
    await writeFile(htmlPath, htmlContent, 'utf8')
    await mkdir(path.dirname(outputPath), { recursive: true })

    const fileUrl = pathToFileURL(htmlPath).href
    await execFileAsync(chromeBinary, [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--no-pdf-header-footer',
      `--print-to-pdf=${outputPath}`,
      fileUrl
    ])
  } finally {
    await rm(tempDir, { recursive: true, force: true })
  }
}

async function buildSingleLocale(
  locale: Locale,
  rootDir: string,
  chromeBinary: string,
  options: CliOptions
): Promise<string> {
  const doc = await loadCvDocument({
    locale,
    rootDir,
    envPhone: process.env['CV_PHONE'],
    tailorPath: options.tailorPath
  })

  const validation = validateCvDocument(doc)
  for (const warning of validation.warnings) {
    console.warn(`[cv:warn][${locale}] ${warning.field}: ${warning.message}`)
  }

  if (options.validate && validation.errors.length > 0) {
    const details = validation.errors
      .map((issue) => `  - ${issue.field}: ${issue.message}`)
      .join('\n')
    throw new Error(`CV pre-render validation failed for ${locale}:\n${details}`)
  }

  const html = renderCvHtml(doc)
  const outputPath = resolveOutputPath(
    rootDir,
    locale,
    options.locales.length,
    options.site,
    options.outPath
  )
  await renderPdfWithChrome(chromeBinary, html, outputPath)

  const copy = LOCALE_COPY[locale]
  const expectedMarkers = [
    doc.name,
    doc.email,
    copy.sections.experience,
    copy.sections.education,
    ...(doc.projects.length > 0 ? [copy.sections.projects] : []),
    copy.sections.skills
  ]

  const audit = await auditPdf(outputPath, expectedMarkers)
  if (audit.pages !== 1) {
    throw new Error(`Expected 1 page for ${outputPath}, got ${audit.pages} pages.`)
  }
  if (!audit.hasEmbeddedUnicodeFonts) {
    throw new Error(
      `PDF font audit failed for ${outputPath}: fonts must be embedded Unicode (${audit.fonts.join(', ')}).`
    )
  }
  if (!audit.orderValid || audit.missingSections.length > 0) {
    throw new Error(
      `ATS linear text audit failed for ${outputPath}. Missing: [${audit.missingSections.join(', ')}], orderValid=${audit.orderValid}.`
    )
  }

  console.log(
    `[cv:ok][${locale}] ${outputPath} (${audit.pages} page, ${audit.fonts.length} embedded Unicode fonts, ATS order verified)`
  )
  return outputPath
}

async function main(): Promise<void> {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url))
  const rootDir = path.resolve(scriptDir, '..', '..')
  const options = parseCliArgs(process.argv.slice(2))
  const chromeBinary = await resolveChromeBinary(options.chromePath)

  for (const locale of options.locales) {
    await buildSingleLocale(locale, rootDir, chromeBinary, options)
  }
}

const isMainModule =
  process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMainModule) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  })
}
