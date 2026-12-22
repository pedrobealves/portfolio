import { ChangeDetectionStrategy, Component, LOCALE_ID, inject } from '@angular/core'
import { PortfolioContent } from '../../portfolio-content'
import { SocialLink } from '../../models/profile'
import { Card } from '../../../shared/card/card'
import { CardButton } from '../../../shared/card-button/card-button'
import { RoundButton } from '../../../shared/round-button/round-button'
import {
  NgIconComponent,
  provideIcons,
  provideNgIconsConfig
} from '@ng-icons/core'
import {
  faBrandWhatsapp,
  faBrandGithub,
  faBrandLinkedinIn
} from '@ng-icons/font-awesome/brands'

const NEW_TAB_SUFFIX: Record<string, string> = {
  'pt-BR': 'abre em nova aba',
  en: 'opens in a new tab'
}

@Component({
  selector: 'app-home-social',
  imports: [
    Card,
    CardButton,
    RoundButton,
    NgIconComponent
  ],
  viewProviders: [
    provideIcons({ faBrandWhatsapp, faBrandGithub, faBrandLinkedinIn })
  ],
  providers: [
    provideNgIconsConfig({
      size: '2em'
    })
  ],
  templateUrl: './home-social.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeSocial {
  private readonly locale = inject(LOCALE_ID)
  protected profile = inject(PortfolioContent).profile

  protected linkAriaLabel(social: SocialLink): string {
    const label = social.label ?? social.name
    const suffix = NEW_TAB_SUFFIX[this.locale] ?? NEW_TAB_SUFFIX['pt-BR']
    return `${label} (${suffix})`
  }
}
