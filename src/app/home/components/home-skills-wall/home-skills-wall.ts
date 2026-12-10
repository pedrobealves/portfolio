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

function prioritizeSkills(skills: Skill[]): Skill[] {
  return [...skills].sort((left, right) => {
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
