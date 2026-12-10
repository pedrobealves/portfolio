import type { Locale, SkillCategory } from './types.ts'

export type LocaleCopy = {
  documentTitleSuffix: string
  portfolioLabel: string
  sections: {
    experience: string
    education: string
    projects: string
    skills: string
  }
  skillCategoryLabels: Record<SkillCategory | 'languages', string>
  defaultFilename: string
}

export const SKILL_CATEGORY_ORDER: readonly SkillCategory[] = [
  'ai',
  'backend',
  'frontend',
  'cloud'
]

export const LOCALE_COPY = {
  en: {
    documentTitleSuffix: 'Resume',
    portfolioLabel: 'Portfolio',
    sections: {
      experience: 'EXPERIENCE',
      education: 'EDUCATION',
      projects: 'PROJECTS AND AWARDS',
      skills: 'SKILLS'
    },
    skillCategoryLabels: {
      ai: 'AI & LLMs',
      backend: 'Architecture & Backend',
      frontend: 'Frontend',
      cloud: 'Cloud & DevOps',
      languages: 'Languages'
    },
    defaultFilename: 'Pedro_Bernardi_Resume_EN.pdf'
  },
  'pt-BR': {
    documentTitleSuffix: 'Currículo',
    portfolioLabel: 'Portfólio',
    sections: {
      experience: 'EXPERIÊNCIA',
      education: 'FORMAÇÃO ACADÊMICA',
      projects: 'PROJETOS E PRÊMIOS',
      skills: 'COMPETÊNCIAS'
    },
    skillCategoryLabels: {
      ai: 'IA e LLMs',
      backend: 'Arquitetura e Backend',
      frontend: 'Frontend',
      cloud: 'Cloud e DevOps',
      languages: 'Idiomas'
    },
    defaultFilename: 'Pedro_Bernardi_CV_PT-BR.pdf'
  }
} as const satisfies Record<Locale, LocaleCopy>
