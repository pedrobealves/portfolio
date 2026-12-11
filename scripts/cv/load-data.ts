import { access, readFile } from 'node:fs/promises'
import path from 'node:path'
import { LOCALE_COPY, SKILL_CATEGORY_ORDER } from './locale-copy.ts'
import type {
  CvContactLink,
  CvDocument,
  CvEducationEntry,
  CvExperienceEntry,
  CvLocalConfig,
  CvProjectEntry,
  CvSkillRow,
  CvTailorOverlay,
  Locale,
  RawEducation,
  RawExperience,
  RawProfile,
  RawProject,
  RawSkill,
  SkillCategory
} from './types.ts'

export type LoadCvOptions = {
  locale: Locale
  rootDir: string
  localConfigPath?: string
  envPhone?: string
  tailorPath?: string
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath)
    return true
  } catch {
    return false
  }
}

async function readJsonFile<T>(filePath: string): Promise<T> {
  const raw = await readFile(filePath, 'utf8')
  return JSON.parse(raw) as T
}

function resolveSocialLink(profile: RawProfile, name: string): string | undefined {
  return profile.socialLinks.find((link) => link.name.toLowerCase() === name.toLowerCase())?.href
}

function buildContactLinks(
  profile: RawProfile,
  locale: Locale,
  phone: string | undefined
): CvContactLink[] {
  const copy = LOCALE_COPY[locale]
  const links: CvContactLink[] = []

  const linkedinUrl = resolveSocialLink(profile, 'linkedin')
  if (linkedinUrl) {
    links.push({ label: 'LinkedIn', href: linkedinUrl })
  }

  const githubUrl = resolveSocialLink(profile, 'github')
  if (githubUrl) {
    links.push({ label: 'GitHub', href: githubUrl })
  }

  if (profile.portfolioUrl) {
    links.push({ label: copy.portfolioLabel, href: profile.portfolioUrl })
  }

  if (profile.email) {
    links.push({ label: profile.email, href: `mailto:${profile.email}` })
  }

  if (phone && phone.trim().length > 0) {
    links.push({ label: phone.trim() })
  }

  return links
}

function buildSkillRows(
  skills: RawSkill[],
  profile: RawProfile,
  locale: Locale
): CvSkillRow[] {
  const labels = LOCALE_COPY[locale].skillCategoryLabels
  const grouped: Record<SkillCategory, string[]> = {
    ai: [],
    backend: [],
    frontend: [],
    cloud: []
  }

  for (const skill of skills) {
    if (skill.includeInCv === false || !skill.category) {
      continue
    }
    grouped[skill.category].push(skill.cvLabel ?? skill.name)
  }

  const rows: CvSkillRow[] = []
  for (const category of SKILL_CATEGORY_ORDER) {
    if (grouped[category].length > 0) {
      rows.push({
        key: category,
        label: labels[category],
        items: grouped[category]
      })
    }
  }

  if (profile.languages && profile.languages.length > 0) {
    rows.push({
      key: 'languages',
      label: labels.languages,
      items: profile.languages.map((lang) => `${lang.name} (${lang.level})`)
    })
  }

  return rows
}

function normalizeExperiences(rawExperiences: RawExperience[]): CvExperienceEntry[] {
  return rawExperiences
    .filter((entry) => entry.includeInCv !== false)
    .map((entry) => ({
      company: entry.company,
      role: entry.role,
      location: entry.location ?? '',
      period: entry.period,
      achievements: [...entry.achievements]
    }))
}

function normalizeEducations(rawEducations: RawEducation[]): CvEducationEntry[] {
  return rawEducations
    .filter((entry) => entry.includeInCv !== false)
    .map((entry) => {
      const gpa = entry.gpa?.trim() || undefined
      return {
        institution: entry.institutionFull ?? entry.institution,
        degreeTitle: entry.cvTitle ?? entry.name,
        location: entry.location ?? '',
        period: entry.cvPeriod ?? (entry.end ? `${entry.start} – ${entry.end}` : entry.start),
        ...(gpa ? { gpa } : {})
      }
    })
}

function normalizeProjects(rawProjects: RawProject[]): CvProjectEntry[] {
  return rawProjects
    .filter((entry) => entry.cvFeatured === true)
    .map((entry) => ({
      title: entry.cvTitle ?? entry.title,
      subtitle: entry.cvSubtitle ?? '',
      location: entry.cvLocation ?? '',
      year: entry.year,
      bullets: entry.cvBullets ? [...entry.cvBullets] : [entry.description]
    }))
}

export function applyTailorOverlay(doc: CvDocument, overlay: CvTailorOverlay): CvDocument {
  const excludedCompanies = new Set(
    (overlay.excludeCompanies ?? []).map((company) => company.toLowerCase())
  )

  let experiences = doc.experiences
    .filter((entry) => !excludedCompanies.has(entry.company.toLowerCase()))
    .map((entry) => {
      const patch = overlay.experiences?.find(
        (candidate) => candidate.company.toLowerCase() === entry.company.toLowerCase()
      )
      if (!patch) {
        return { ...entry, achievements: [...entry.achievements] }
      }
      return {
        company: entry.company,
        role: patch.role ?? entry.role,
        location: patch.location ?? entry.location,
        period: patch.period ?? entry.period,
        achievements: patch.achievements ? [...patch.achievements] : [...entry.achievements]
      }
    })
    .filter((entry) => {
      const patch = overlay.experiences?.find(
        (candidate) => candidate.company.toLowerCase() === entry.company.toLowerCase()
      )
      return patch?.include !== false
    })

  if (overlay.experienceOrder && overlay.experienceOrder.length > 0) {
    const orderIndex = new Map(
      overlay.experienceOrder.map((company, index) => [company.toLowerCase(), index])
    )
    experiences = [...experiences].sort((left, right) => {
      const leftRank = orderIndex.get(left.company.toLowerCase()) ?? Number.MAX_SAFE_INTEGER
      const rightRank = orderIndex.get(right.company.toLowerCase()) ?? Number.MAX_SAFE_INTEGER
      return leftRank - rightRank
    })
  }

  const projects = doc.projects
    .filter((entry) => {
      const patch = overlay.projects?.find(
        (candidate) => candidate.title.toLowerCase() === entry.title.toLowerCase()
      )
      return patch?.include !== false
    })
    .map((entry) => {
      const patch = overlay.projects?.find(
        (candidate) => candidate.title.toLowerCase() === entry.title.toLowerCase()
      )
      if (!patch) {
        return { ...entry, bullets: [...entry.bullets] }
      }
      return {
        ...entry,
        subtitle: patch.subtitle ?? entry.subtitle,
        bullets: patch.bullets ? [...patch.bullets] : [...entry.bullets]
      }
    })

  const skillRows = doc.skillRows.map((row) => {
    if (row.key === 'languages') {
      return { ...row, items: [...row.items] }
    }
    const overrideItems = overlay.skills?.[row.key]
    return {
      ...row,
      items: overrideItems ? [...overrideItems] : [...row.items]
    }
  })

  const resolvedPhone = overlay.phone?.trim() || doc.phone
  const contactLinksWithoutPhone = doc.contactLinks.filter((link) => link.href !== undefined)
  const contactLinks = resolvedPhone
    ? [...contactLinksWithoutPhone, { label: resolvedPhone }]
    : contactLinksWithoutPhone

  return {
    ...doc,
    headline: overlay.headline ?? doc.headline,
    phone: resolvedPhone,
    contactLinks,
    experiences,
    educations: doc.educations.map((entry) => ({ ...entry })),
    projects,
    skillRows
  }
}

export async function loadCvDocument(options: LoadCvOptions): Promise<CvDocument> {
  const i18nDir = path.join(options.rootDir, 'src', 'assets', 'i18n', options.locale)

  const [profile, experiences, educations, projects, skills] = await Promise.all([
    readJsonFile<RawProfile>(path.join(i18nDir, 'profile.json')),
    readJsonFile<RawExperience[]>(path.join(i18nDir, 'experience.json')),
    readJsonFile<RawEducation[]>(path.join(i18nDir, 'education.json')),
    readJsonFile<RawProject[]>(path.join(i18nDir, 'projects.json')),
    readJsonFile<RawSkill[]>(path.join(i18nDir, 'skills.json'))
  ])

  const localConfigPath = options.localConfigPath ?? path.join(options.rootDir, 'cv.local.json')
  let localPhone: string | undefined
  if (await fileExists(localConfigPath)) {
    const localConfig = await readJsonFile<CvLocalConfig>(localConfigPath)
    localPhone = localConfig.phone?.trim() || undefined
  }

  const phone = options.envPhone?.trim() || localPhone

  const baseDocument: CvDocument = {
    locale: options.locale,
    name: profile.name,
    headline: profile.description,
    email: profile.email,
    phone,
    location: profile.location ?? '',
    contactLinks: buildContactLinks(profile, options.locale, phone),
    experiences: normalizeExperiences(experiences),
    educations: normalizeEducations(educations),
    projects: normalizeProjects(projects),
    skillRows: buildSkillRows(skills, profile, options.locale)
  }

  if (!options.tailorPath) {
    return baseDocument
  }

  const overlay = await readJsonFile<CvTailorOverlay>(options.tailorPath)
  return applyTailorOverlay(baseDocument, overlay)
}
