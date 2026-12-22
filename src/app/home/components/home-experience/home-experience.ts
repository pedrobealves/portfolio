import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core'
import { NgIconComponent, provideIcons, provideNgIconsConfig } from '@ng-icons/core'
import { faSolidBriefcase, faSolidGraduationCap, faSolidRobot } from '@ng-icons/font-awesome/solid'
import { Card } from '../../../shared/card/card'
import { CardHeader } from '../../../shared/card-header/card-header'
import { CardButton } from '../../../shared/card-button/card-button'
import { DetailDialog } from '../../../shared/detail-dialog/detail-dialog'
import { Experience } from '../../models/experience'
import { PortfolioContent } from '../../portfolio-content'

type AchievementSegment = {
  text: string
  bold: boolean
}

function parseBoldSegments(text: string): AchievementSegment[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter((part) => part.length > 0)
    .map((part) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return { text: part.slice(2, -2), bold: true }
      }
      return { text: part, bold: false }
    })
}

const NON_BREAKING_HYPHEN = '\u2011'

function preventHyphenBreak(text: string): string {
  return text.replaceAll('-', NON_BREAKING_HYPHEN)
}

@Component({
  selector: 'app-home-experience',
  standalone: true,
  imports: [Card, CardHeader, CardButton, DetailDialog, NgIconComponent],
  viewProviders: [provideIcons({ faSolidRobot, faSolidBriefcase, faSolidGraduationCap })],
  providers: [provideNgIconsConfig({ size: '2.4em' })],
  templateUrl: './home-experience.html',
  styleUrl: './home-experience.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeExperience {
  private readonly experiences = inject(PortfolioContent).experiences
  protected readonly visibleExperiences = computed(() =>
    this.experiences.value().filter((experience) => experience.showOnSite !== false)
  )
  protected selected = signal<Experience | null>(null)
  protected readonly formatAchievement = parseBoldSegments
  protected readonly formatRoleSubtitle = preventHyphenBreak
}
