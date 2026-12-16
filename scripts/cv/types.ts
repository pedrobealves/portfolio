export type Locale = 'en' | 'pt-BR'

export type SkillCategory = 'ai' | 'backend' | 'frontend' | 'cloud'

export type SocialLink = {
  name: string
  href: string
  icon: string
}

export type SpokenLanguage = {
  name: string
  level: string
}

export type RawProfile = {
  name: string
  user: string
  description: string
  email: string
  repository: string
  portfolioUrl?: string
  location?: string
  languages?: SpokenLanguage[]
  socialLinks: SocialLink[]
}

export type RawExperience = {
  role: string
  company: string
  period: string
  location?: string
  icon: string
  includeInCv?: boolean
  achievements: string[]
  technologies: string[]
}

export type RawEducation = {
  name: string
  institution: string
  institutionFull?: string
  degree: string
  start: string
  end?: string
  location?: string
  gpa?: string
  cvTitle?: string
  cvPeriod?: string
  includeInCv?: boolean
  logo: string
  description: string
}

export type RawProject = {
  title: string
  year: string
  description: string
  image: string
  technologies: string[]
  site?: string
  github?: string
  cvFeatured?: boolean
  cvTitle?: string
  cvSubtitle?: string
  cvLocation?: string
  cvBullets?: string[]
}

export type RawSkill = {
  name: string
  logo?: string
  category?: SkillCategory
  cvLabel?: string
  includeInCv?: boolean
}

export type CvContactLink = {
  label: string
  href?: string
}

export type CvExperienceEntry = {
  company: string
  role: string
  location: string
  period: string
  achievements: string[]
}

export type CvEducationEntry = {
  institution: string
  degreeTitle: string
  location: string
  period: string
  gpa?: string
}

export type CvProjectEntry = {
  title: string
  subtitle: string
  location: string
  year: string
  bullets: string[]
}

export type CvSkillRow = {
  key: SkillCategory | 'languages'
  label: string
  items: string[]
}

export type CvDocument = {
  locale: Locale
  name: string
  headline: string
  email: string
  phone?: string
  location: string
  contactLinks: CvContactLink[]
  experiences: CvExperienceEntry[]
  educations: CvEducationEntry[]
  projects: CvProjectEntry[]
  skillRows: CvSkillRow[]
}

export type CvLocalConfig = {
  phone?: string
}

export type CvExperienceOverlay = {
  company: string
  include?: boolean
  role?: string
  location?: string
  period?: string
  achievements?: string[]
}

export type CvProjectOverlay = {
  title: string
  include?: boolean
  subtitle?: string
  bullets?: string[]
}

export type CvTailorOverlay = {
  headline?: string
  phone?: string
  excludeCompanies?: string[]
  experienceOrder?: string[]
  experiences?: CvExperienceOverlay[]
  projects?: CvProjectOverlay[]
  skills?: Partial<Record<SkillCategory, string[]>>
}

export type ValidationIssue = {
  severity: 'error' | 'warning'
  field: string
  message: string
}

export type ValidationResult = {
  errors: ValidationIssue[]
  warnings: ValidationIssue[]
}

export type PdfAuditResult = {
  pages: number
  fonts: string[]
  hasEmbeddedUnicodeFonts: boolean
  extractedText: string
  missingSections: string[]
  orderValid: boolean
}
