import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core'
import { Skill, SkillCategory } from '../../models/skill'
import { PortfolioContent } from '../../portfolio-content'

const SKILL_ICON_CDN = 'https://cdn.simpleicons.org'
const SKILL_ICON_COLOR = '62FD85'

const CATEGORY_PRIORITY: Record<SkillCategory, number> = {
  ai: 0,
  backend: 1,
  cloud: 2,
  frontend: 3
}

const DEFAULT_SKILL_PRIORITY = 999
const DEFAULT_CATEGORY_PRIORITY = 99

function prioritizeSkills(skills: Skill[]): Skill[] {
  return [...skills].sort((left, right) => {
    const leftPriority = left.priority ?? DEFAULT_SKILL_PRIORITY
    const rightPriority = right.priority ?? DEFAULT_SKILL_PRIORITY
    if (leftPriority !== rightPriority) {
      return leftPriority - rightPriority
    }
    const leftCategory = left.category ? CATEGORY_PRIORITY[left.category] : DEFAULT_CATEGORY_PRIORITY
    const rightCategory = right.category ? CATEGORY_PRIORITY[right.category] : DEFAULT_CATEGORY_PRIORITY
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

  protected readonly visibleSkills = computed(() => {
    const all = this.skills.value()
    const featured = all.filter((skill) => skill.featured)
    return featured.length > 0 ? prioritizeSkills(featured) : all
  })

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
