import type { CvDocument, ValidationIssue, ValidationResult } from './types.ts'

const PLACEHOLDER_PATTERN = /\[\?\]/

const AI_SLOP_TERMS = [
  'passionate',
  'synergy',
  'leveraged',
  'cutting-edge',
  'spearheaded',
  'revolutionized',
  'transformative',
  'rockstar',
  'ninja',
  'guru',
  'results-driven',
  'game-changing',
  'apaixonado',
  'sinergia',
  'revolucionou',
  'disruptivo'
] as const

const PRIVACY_BLOCK_PATTERNS: readonly { pattern: RegExp; reason: string }[] = [
  {
    pattern: /scaffolding[^.\n]*in production|andaimes[^.\n]*em produção/i,
    reason: 'Industrial scaffolding computer-vision work must be described as a POC, not in production.'
  },
  {
    pattern: /\b(ismart|sparx|lendco)\b/i,
    reason: 'Client company names must stay anonymized by sector.'
  }
]

const CURRENT_PERIOD_PATTERN = /(present|atual)/i
const YEAR_PATTERN = /\b(19|20)\d{2}\b/g

function extractEndYearScore(period: string): number | null {
  if (CURRENT_PERIOD_PATTERN.test(period)) {
    return 9999
  }
  const matches = period.match(YEAR_PATTERN)
  if (!matches || matches.length === 0) {
    return null
  }
  return Number(matches[matches.length - 1])
}

function hasUnbalancedBoldMarkers(text: string): boolean {
  const markers = text.match(/\*\*/g)
  return markers !== null && markers.length % 2 !== 0
}

function scanText(
  text: string,
  field: string,
  errors: ValidationIssue[],
  warnings: ValidationIssue[]
): void {
  if (PLACEHOLDER_PATTERN.test(text)) {
    errors.push({
      severity: 'error',
      field,
      message: `Unresolved "[?]" placeholder found in ${field}.`
    })
  }

  if (hasUnbalancedBoldMarkers(text)) {
    errors.push({
      severity: 'error',
      field,
      message: `Unbalanced "**" bold markers found in ${field}.`
    })
  }

  for (const rule of PRIVACY_BLOCK_PATTERNS) {
    if (rule.pattern.test(text)) {
      errors.push({
        severity: 'error',
        field,
        message: rule.reason
      })
    }
  }

  const lower = text.toLowerCase()
  for (const term of AI_SLOP_TERMS) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    if (new RegExp(`\\b${escaped}\\b`, 'i').test(lower)) {
      warnings.push({
        severity: 'warning',
        field,
        message: `Potential AI-slop term "${term}" detected.`
      })
    }
  }
}

export function validateCvDocument(doc: CvDocument): ValidationResult {
  const errors: ValidationIssue[] = []
  const warnings: ValidationIssue[] = []

  if (!doc.name.trim()) {
    errors.push({ severity: 'error', field: 'name', message: 'Profile name is required.' })
  }
  if (!doc.email.trim()) {
    errors.push({ severity: 'error', field: 'email', message: 'Profile email is required.' })
  }
  if (doc.experiences.length === 0) {
    errors.push({
      severity: 'error',
      field: 'experiences',
      message: 'At least one experience entry is required.'
    })
  }
  if (doc.educations.length === 0) {
    errors.push({
      severity: 'error',
      field: 'educations',
      message: 'At least one education entry is required.'
    })
  }
  if (doc.skillRows.length === 0) {
    errors.push({
      severity: 'error',
      field: 'skillRows',
      message: 'At least one skill category is required.'
    })
  }

  scanText(doc.name, 'name', errors, warnings)
  scanText(doc.headline, 'headline', errors, warnings)
  scanText(doc.location, 'location', errors, warnings)

  let previousEndYear: number | null = null
  doc.experiences.forEach((exp, expIndex) => {
    const prefix = `experiences[${expIndex}]`
    scanText(exp.company, `${prefix}.company`, errors, warnings)
    scanText(exp.role, `${prefix}.role`, errors, warnings)
    scanText(exp.location, `${prefix}.location`, errors, warnings)
    scanText(exp.period, `${prefix}.period`, errors, warnings)

    const endYear = extractEndYearScore(exp.period)
    if (previousEndYear !== null && endYear !== null && endYear > previousEndYear) {
      errors.push({
        severity: 'error',
        field: `${prefix}.period`,
        message: `Experience "${exp.company}" (${exp.period}) is out of reverse-chronological order.`
      })
    }
    if (endYear !== null) {
      previousEndYear = endYear
    }

    if (exp.achievements.length === 0) {
      errors.push({
        severity: 'error',
        field: `${prefix}.achievements`,
        message: `Experience "${exp.company}" must have at least one achievement bullet.`
      })
    }

    exp.achievements.forEach((bullet, bulletIndex) => {
      scanText(bullet, `${prefix}.achievements[${bulletIndex}]`, errors, warnings)
    })
  })

  doc.educations.forEach((edu, eduIndex) => {
    const prefix = `educations[${eduIndex}]`
    scanText(edu.institution, `${prefix}.institution`, errors, warnings)
    scanText(edu.degreeTitle, `${prefix}.degreeTitle`, errors, warnings)
    scanText(edu.location, `${prefix}.location`, errors, warnings)
    scanText(edu.period, `${prefix}.period`, errors, warnings)
    if (edu.gpa) {
      scanText(edu.gpa, `${prefix}.gpa`, errors, warnings)
    }
  })

  doc.projects.forEach((project, projectIndex) => {
    const prefix = `projects[${projectIndex}]`
    scanText(project.title, `${prefix}.title`, errors, warnings)
    scanText(project.subtitle, `${prefix}.subtitle`, errors, warnings)
    scanText(project.location, `${prefix}.location`, errors, warnings)
    project.bullets.forEach((bullet, bulletIndex) => {
      scanText(bullet, `${prefix}.bullets[${bulletIndex}]`, errors, warnings)
    })
  })

  doc.skillRows.forEach((row, rowIndex) => {
    scanText(row.label, `skillRows[${rowIndex}].label`, errors, warnings)
    row.items.forEach((item, itemIndex) => {
      scanText(item, `skillRows[${rowIndex}].items[${itemIndex}]`, errors, warnings)
    })
  })

  return { errors, warnings }
}
