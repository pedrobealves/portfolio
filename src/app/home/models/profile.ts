export type SocialLink = {
  name: string
  href: string
  icon: string
}

export type SpokenLanguage = {
  name: string
  level: string
}

export type Profile = {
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
