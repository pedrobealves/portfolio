import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core'
import { Skill, SkillCategory } from '../../models/skill'
import { PortfolioContent } from '../../portfolio-content'

const SKILL_ICON_CDN = 'https://cdn.simpleicons.org'
const SKILL_ICON_COLOR = '62FD85'

export type SkillFilter = 'featured' | SkillCategory | 'all'

const CATEGORY_PRIORITY: Record<SkillCategory, number> = {
  ai: 0,
  backend: 1,
  cloud: 2,
  frontend: 3
}

function prioritizeSkills(skills: Skill[]): Skill[] {
  return [...skills].sort((left, right) => {
    const featuredDiff = Number(Boolean(right.featured)) - Number(Boolean(left.featured))
    if (featuredDiff !== 0) {
      return featuredDiff
    }
    const leftCategory = left.category ? CATEGORY_PRIORITY[left.category] : 99
    const rightCategory = right.category ? CATEGORY_PRIORITY[right.category] : 99
    return leftCategory - rightCategory
  })
}

@Component({
  selector: 'app-home-skills-wall',
  standalone: true,
  templateUrl: './home-skills-wall.html',
  styleUrl: './home-skills-wall.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeSkillsWall {
  private readonly skills = inject(PortfolioContent).skills
  protected readonly activeFilter = signal<SkillFilter>('featured')

  protected readonly hasCategories = computed(() =>
    this.skills.value().some((skill) => skill.category !== undefined || skill.featured === true)
  )

  protected readonly visibleSkills = computed(() => {
    const all = this.skills.value()
    const filter = this.activeFilter()

    if (filter === 'all') {
      return prioritizeSkills(all)
    }

    if (filter === 'featured') {
      const featured = all.filter((skill) => skill.featured)
      return featured.length > 0 ? prioritizeSkills(featured) : all
    }

    return prioritizeSkills(all.filter((skill) => skill.category === filter))
  })

  protected selectFilter(filter: SkillFilter): void {
    this.activeFilter.set(filter)
  }

  protected onFilterKeydown(event: KeyboardEvent): void {
    const container = event.currentTarget
    if (!(container instanceof HTMLElement)) {
      return
    }
    const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('button'))
    const activeElement = document.activeElement
    const currentIndex = buttons.findIndex((button) => button === activeElement)
    if (currentIndex === -1) {
      return
    }

    const nextIndexLookup: Record<string, number> = {
      ArrowRight: (currentIndex + 1) % buttons.length,
      ArrowLeft: (currentIndex - 1 + buttons.length) % buttons.length,
      Home: 0,
      End: buttons.length - 1
    }

    const nextIndex = nextIndexLookup[event.key]
    if (nextIndex === undefined) {
      return
    }

    event.preventDefault()
    buttons[nextIndex]?.focus()
  }

  protected iconUrl(skill: Skill): string {
    const slug = (skill.logo ?? skill.name).toLowerCase()
    return `${SKILL_ICON_CDN}/${slug}/${SKILL_ICON_COLOR}`
  }

  protected hideIcon(event: Event): void {
    if (event.target instanceof HTMLImageElement) {
      event.target.style.display = 'none'
    }
  }
}
