export type SkillCategory = 'ai' | 'backend' | 'frontend' | 'cloud'

export type Skill = {
  name: string
  logo?: string
  category?: SkillCategory
  cvLabel?: string
  includeInCv?: boolean
}
