import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import type { PdfAuditResult } from './types.ts'

const execFileAsync = promisify(execFile)

async function runTool(command: string, args: string[]): Promise<string> {
  const { stdout } = await execFileAsync(command, args, { maxBuffer: 10 * 1024 * 1024 })
  return stdout
}

export function parsePageCount(pdfInfoOutput: string): number {
  const match = pdfInfoOutput.match(/^Pages:\s+(\d+)/m)
  return match ? Number(match[1]) : 0
}

export function parseFontReport(pdfFontsOutput: string): {
  fonts: string[]
  hasEmbeddedUnicodeFonts: boolean
} {
  const lines = pdfFontsOutput
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)

  const dataLines = lines.slice(2)
  if (dataLines.length === 0) {
    return { fonts: [], hasEmbeddedUnicodeFonts: false }
  }

  const fonts: string[] = []
  let allEmbeddedUnicode = true

  for (const line of dataLines) {
    const columns = line.split(/\s+/)
    const fontName = columns[0]
    if (fontName) {
      fonts.push(fontName)
    }
    const flagsMatch = line.match(/\b(yes|no)\s+(yes|no)\s+(yes|no)\s+\d+\s+\d+$/)
    if (!flagsMatch) {
      allEmbeddedUnicode = false
      continue
    }
    const embedded = flagsMatch[1] === 'yes'
    const unicode = flagsMatch[3] === 'yes'
    if (!embedded || !unicode) {
      allEmbeddedUnicode = false
    }
  }

  return { fonts, hasEmbeddedUnicodeFonts: allEmbeddedUnicode }
}

export function checkLinearSectionOrder(
  extractedText: string,
  expectedMarkers: string[]
): { missingSections: string[]; orderValid: boolean } {
  const missingSections: string[] = []
  let lastIndex = -1
  let orderValid = true

  for (const marker of expectedMarkers) {
    const index = extractedText.indexOf(marker)
    if (index === -1) {
      missingSections.push(marker)
      orderValid = false
      continue
    }
    if (index < lastIndex) {
      orderValid = false
    }
    lastIndex = index
  }

  return { missingSections, orderValid }
}

export async function auditPdf(
  pdfPath: string,
  expectedMarkers: string[]
): Promise<PdfAuditResult> {
  const [pdfInfoOut, pdfFontsOut, pdfTextOut] = await Promise.all([
    runTool('pdfinfo', [pdfPath]),
    runTool('pdffonts', [pdfPath]),
    runTool('pdftotext', [pdfPath, '-'])
  ])

  const pages = parsePageCount(pdfInfoOut)
  const { fonts, hasEmbeddedUnicodeFonts } = parseFontReport(pdfFontsOut)
  const { missingSections, orderValid } = checkLinearSectionOrder(pdfTextOut, expectedMarkers)

  return {
    pages,
    fonts,
    hasEmbeddedUnicodeFonts,
    extractedText: pdfTextOut,
    missingSections,
    orderValid
  }
}
