import { ChangeDetectionStrategy, Component, LOCALE_ID, inject } from '@angular/core'
import { NgIconComponent, provideIcons } from '@ng-icons/core'
import { faSolidDownload } from '@ng-icons/font-awesome/solid'
import { Button } from '../../../shared/button/button'

type CvAsset = {
  href: string
  filename: string
}

const CV_ASSETS: Record<string, CvAsset> = {
  'pt-BR': {
    href: 'assets/cv/Pedro_Bernardi_CV_PT-BR.pdf',
    filename: 'Pedro_Bernardi_CV_PT-BR.pdf'
  },
  en: {
    href: 'assets/cv/Pedro_Bernardi_Resume_EN.pdf',
    filename: 'Pedro_Bernardi_Resume_EN.pdf'
  }
}

@Component({
  selector: 'app-home-contact',
  standalone: true,
  imports: [Button, NgIconComponent],
  viewProviders: [provideIcons({ faSolidDownload })],
  templateUrl: './home-contact.html',
  styleUrl: './home-contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeContact {
  private readonly locale = inject(LOCALE_ID)
  protected readonly cvAsset = CV_ASSETS[this.locale] ?? CV_ASSETS['pt-BR']
}
