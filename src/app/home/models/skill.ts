export type SkillCategory = 'ai' | 'backend' | 'frontend' | 'cloud'

export type Skill = {
  name: string
  logo?: string
  category?: SkillCategory
  cvLabel?: string
  featured?: boolean
  includeInCv?: boolean
  priority?: number
}
