import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { checkLinearSectionOrder, parseFontReport, parsePageCount } from './audit-pdf.ts'
import { parseCliArgs } from './build.ts'
import { applyTailorOverlay, loadCvDocument } from './load-data.ts'
import { escapeHtml, formatInlineBold, renderCvHtml } from './render-html.ts'
import type { CvDocument } from './types.ts'
import { validateCvDocument } from './validate.ts'

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..')

describe('loadCvDocument', () => {
  it('loads English portfolio JSONs without exposing a phone number by default', async () => {
    const missingLocalPath = path.join(os.tmpdir(), `nonexistent-cv-local-${Date.now()}.json`)
    const doc = await loadCvDocument({
      locale: 'en',
      rootDir: REPO_ROOT,
      localConfigPath: missingLocalPath
    })

    expect(doc.name).toBe('Pedro Bernardi')
    expect(doc.email).toBe('hello@pedrobernardi.com')
    expect(doc.phone).toBeUndefined()
    expect(doc.contactLinks.map((link) => link.label)).toEqual([
      'LinkedIn',
      'GitHub',
      'Portfolio',
      'hello@pedrobernardi.com'
    ])
    expect(doc.experiences.map((entry) => entry.company)).toContain('Meerkat Coding')
    expect(doc.educations).toHaveLength(2)
    expect(doc.educations[0]?.period).toBe('Apr 2026 – Expected Jan 2028')
    expect(doc.educations[0]?.gpa).toBeUndefined()
    expect(doc.educations[1]?.period).toBe('Mar 2017 – Jul 2025')
    expect(doc.educations[1]?.gpa).toBe('GPA: 8.5/10')
    expect(doc.projects.map((project) => project.title)).toContain('Circulogi (B.Sc. Thesis)')
    expect(doc.skillRows.map((row) => row.key)).toEqual([
      'ai',
      'backend',
      'frontend',
      'cloud',
      'languages'
    ])
  })

  it('loads Portuguese portfolio JSONs with localized labels and phone from local config', async () => {
    const tempDir = await mkdtemp(path.join(os.tmpdir(), 'cv-local-test-'))
    try {
      const localPath = path.join(tempDir, 'cv.local.json')
      await writeFile(localPath, JSON.stringify({ phone: '+55 (43) 99182-7934' }), 'utf8')

      const doc = await loadCvDocument({
        locale: 'pt-BR',
        rootDir: REPO_ROOT,
        localConfigPath: localPath
      })

      expect(doc.phone).toBe('+55 (43) 99182-7934')
      expect(doc.contactLinks.map((link) => link.label)).toContain('Portfólio')
      expect(doc.contactLinks.map((link) => link.label)).toContain('+55 (43) 99182-7934')
      expect(doc.educations[0]?.period).toBe('Abr 2026 – Previsto Jan 2028')
      expect(doc.educations[1]?.period).toBe('Mar 2017 – Jul 2025')
      expect(doc.educations[1]?.gpa).toBe('CR: 0,85')
      expect(doc.skillRows.map((row) => row.label)).toEqual([
        'IA e LLMs',
        'Arquitetura e Backend',
        'Frontend',
        'Cloud e DevOps',
        'Idiomas'
      ])
    } finally {
      await rm(tempDir, { recursive: true, force: true })
    }
  })

  it('prefers CV_PHONE environment variable over cv.local.json', async () => {
    const tempDir = await mkdtemp(path.join(os.tmpdir(), 'cv-env-test-'))
    try {
      const localPath = path.join(tempDir, 'cv.local.json')
      await writeFile(localPath, JSON.stringify({ phone: '+55 (11) 00000-0000' }), 'utf8')

      const doc = await loadCvDocument({
        locale: 'en',
        rootDir: REPO_ROOT,
        localConfigPath: localPath,
        envPhone: '+55 (43) 99182-7934'
      })

      expect(doc.phone).toBe('+55 (43) 99182-7934')
    } finally {
      await rm(tempDir, { recursive: true, force: true })
    }
  })
})

describe('applyTailorOverlay', () => {
  it('applies company exclusions, bullet overrides, and skill overrides without mutating the base document', async () => {
    const baseDoc = await loadCvDocument({
      locale: 'en',
      rootDir: REPO_ROOT,
      localConfigPath: path.join(os.tmpdir(), 'missing-cv-local.json')
    })
    const originalExperienceCount = baseDoc.experiences.length

    const tailored = applyTailorOverlay(baseDoc, {
      headline: 'Staff AI Architect',
      excludeCompanies: ['Universidade Tecnológica Federal do Paraná – UTFPR'],
      experiences: [
        {
          company: 'Freelancer',
          achievements: ['Built **BlogMIL** (**200K+ users**).']
        }
      ],
      skills: {
        ai: ['OpenAI API', 'LangGraph', 'PyTorch / CUDA']
      }
    })

    expect(baseDoc.experiences).toHaveLength(originalExperienceCount)
    expect(tailored.headline).toBe('Staff AI Architect')
    expect(tailored.experiences.map((entry) => entry.company)).toEqual([
      'Meerkat Coding',
      'Freelancer'
    ])
    expect(tailored.experiences[1]?.achievements).toEqual(['Built **BlogMIL** (**200K+ users**).'])
    expect(tailored.skillRows.find((row) => row.key === 'ai')?.items).toEqual([
      'OpenAI API',
      'LangGraph',
      'PyTorch / CUDA'
    ])
  })
})

describe('validateCvDocument', () => {
  it('passes with zero errors and zero warnings for both production EN and PT-BR content', async () => {
    for (const locale of ['en', 'pt-BR'] as const) {
      const doc = await loadCvDocument({
        locale,
        rootDir: REPO_ROOT,
        localConfigPath: path.join(os.tmpdir(), 'missing-cv-local.json')
      })
      const result = validateCvDocument(doc)
      expect(result.errors).toEqual([])
      expect(result.warnings).toEqual([])
    }
  })

  it('blocks unresolved [?] placeholders anywhere in the document', () => {
    const doc = createSampleDocument({
      experiences: [
        {
          company: 'Meerkat Coding',
          role: 'AI Engineer',
          location: 'Remote',
          period: 'May 2024 – Present',
          achievements: ['Reduced latency by [?] ms across inference nodes.']
        }
      ]
    })

    const result = validateCvDocument(doc)
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0]?.message).toContain('[?]')
  })

  it('blocks unbalanced bold markers, privacy leaks, and chronological inversions', () => {
    const doc = createSampleDocument({
      experiences: [
        {
          company: 'Freelancer',
          role: 'Engineer',
          location: 'Brazil',
          period: 'Mar 2019 – Dec 2023',
          achievements: ['Shipped **unclosed metric for Ismart.']
        },
        {
          company: 'Meerkat Coding',
          role: 'AI Engineer',
          location: 'Remote',
          period: 'May 2024 – Present',
          achievements: ['Deployed scaffolding vision system in production.']
        }
      ]
    })

    const result = validateCvDocument(doc)
    const messages = result.errors.map((issue) => issue.message)
    expect(messages.some((message) => message.includes('Unbalanced "**"'))).toBe(true)
    expect(messages.some((message) => message.includes('anonymized'))).toBe(true)
    expect(messages.some((message) => message.includes('reverse-chronological'))).toBe(true)
    expect(messages.some((message) => message.includes('POC'))).toBe(true)
  })

  it('warns when AI-slop buzzwords appear without blocking', () => {
    const doc = createSampleDocument({
      experiences: [
        {
          company: 'Meerkat Coding',
          role: 'AI Engineer',
          location: 'Remote',
          period: 'May 2024 – Present',
          achievements: ['Spearheaded cutting-edge systems with passionate synergy.']
        }
      ]
    })

    const result = validateCvDocument(doc)
    expect(result.errors).toEqual([])
    expect(result.warnings.length).toBeGreaterThanOrEqual(3)
  })
})

describe('renderCvHtml and formatInlineBold', () => {
  it('escapes HTML characters before converting bold markdown into strong tags', () => {
    expect(escapeHtml('<script>&"test"</script>')).toBe('&lt;script&gt;&amp;&quot;test&quot;&lt;/script&gt;')
    expect(formatInlineBold('Processed **40K docs/wk** with <5% error & **99%** uptime')).toBe(
      'Processed <strong>40K docs/wk</strong> with &lt;5% error &amp; <strong>99%</strong> uptime'
    )
  })

  it('generates semantic single-column HTML with neutral palette and localized sections', async () => {
    const doc = await loadCvDocument({
      locale: 'en',
      rootDir: REPO_ROOT,
      localConfigPath: path.join(os.tmpdir(), 'missing-cv-local.json'),
      envPhone: '+55 (43) 99182-7934'
    })

    const html = renderCvHtml(doc)
    expect(html).toContain('<html lang="en">')
    expect(html).toContain('Pedro Bernardi')
    expect(html).toContain('href="mailto:hello@pedrobernardi.com"')
    expect(html).toContain('+55 (43) 99182-7934')
    expect(html).toContain('EXPERIENCE')
    expect(html).toContain('EDUCATION')
    expect(html).toContain('Apr 2026 – Expected Jan 2028')
    expect(html).toContain('Mar 2017 – Jul 2025')
    expect(html).toContain('GPA: 8.5/10')
    expect(html).toContain('PROJECTS AND AWARDS')
    expect(html).toContain('SKILLS')
    expect(html).toContain('<strong>5–7 stage</strong>')
    expect(html).not.toContain('**')
    expect(html).not.toContain('#232E40')
    expect(html).not.toContain('#15344F')
  })
})

describe('PDF audit parsers and CLI arguments', () => {
  it('parses page counts, embedded Unicode fonts, and ATS section order', () => {
    expect(parsePageCount('Title: Resume\nPages:           1\nEncrypted: no')).toBe(1)

    const fontReport = parseFontReport(
      [
        'name                                 type              encoding         emb sub uni object ID',
        '------------------------------------ ----------------- ---------------- --- --- --- ---------',
        'AAAAAA+Carlito-Bold                  CID TrueType      Identity-H       yes yes yes      5  0',
        'BAAAAA+Carlito                       CID TrueType      Identity-H       yes yes yes      6  0'
      ].join('\n')
    )
    expect(fontReport.fonts).toEqual(['AAAAAA+Carlito-Bold', 'BAAAAA+Carlito'])
    expect(fontReport.hasEmbeddedUnicodeFonts).toBe(true)

    const orderOk = checkLinearSectionOrder(
      'Pedro Bernardi\nhello@pedrobernardi.com\nEXPERIENCE\nEDUCATION\nSKILLS',
      ['Pedro Bernardi', 'hello@pedrobernardi.com', 'EXPERIENCE', 'EDUCATION', 'SKILLS']
    )
    expect(orderOk).toEqual({ missingSections: [], orderValid: true })

    const orderBad = checkLinearSectionOrder('SKILLS\nEXPERIENCE', ['EXPERIENCE', 'SKILLS'])
    expect(orderBad.orderValid).toBe(false)
  })

  it('defaults CLI language to en and parses all supported flags', () => {
    expect(parseCliArgs([])).toEqual({
      locales: ['en'],
      tailorPath: undefined,
      outPath: undefined,
      site: false,
      validate: true,
      chromePath: undefined
    })

    const parsed = parseCliArgs(['--lang', 'all', '--site', '--no-validate', '--out', 'dist/custom'])
    expect(parsed.locales).toEqual(['en', 'pt-BR'])
    expect(parsed.site).toBe(true)
    expect(parsed.validate).toBe(false)
    expect(parsed.outPath).toBe(path.resolve('dist/custom'))
  })
})

function createSampleDocument(overrides: Partial<CvDocument> = {}): CvDocument {
  return {
    locale: 'en',
    name: 'Pedro Bernardi',
    headline: 'Software & AI Engineer',
    email: 'hello@pedrobernardi.com',
    location: 'Paraná, Brazil (Remote)',
    contactLinks: [{ label: 'hello@pedrobernardi.com', href: 'mailto:hello@pedrobernardi.com' }],
    experiences: [
      {
        company: 'Meerkat Coding',
        role: 'Software & AI Engineer',
        location: 'Brazil (Remote)',
        period: 'May 2024 – Present',
        achievements: ['Built an **81-node** pipeline.']
      }
    ],
    educations: [
      {
        institution: 'UTFPR',
        degreeTitle: 'B.Sc. in Computer Engineering',
        location: 'Brazil',
        period: 'Mar 2017 – Jul 2025',
        gpa: 'GPA: 8.5/10'
      }
    ],
    projects: [],
    skillRows: [{ key: 'ai', label: 'AI & LLMs', items: ['OpenAI API', 'PyTorch'] }],
    ...overrides
  }
}
