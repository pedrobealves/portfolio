export type ExperienceHighlight = {
  title: string
  metric?: string
  summary: string
  stack?: string[]
}

export type Experience = {
  role: string
  company: string
  period: string
  location?: string
  icon: string
  logo?: string
  showOnSite?: boolean
  includeInCv?: boolean
  achievements: string[]
  highlights?: ExperienceHighlight[]
  technologies: string[]
}
