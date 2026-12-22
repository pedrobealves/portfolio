import { NgOptimizedImage } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  inject,
  signal,
  viewChild
} from '@angular/core'
import { NgIconComponent, provideIcons } from '@ng-icons/core'
import { faBrandGithub } from '@ng-icons/font-awesome/brands'
import {
  faSolidArrowUpRightFromSquare,
  faSolidImage
} from '@ng-icons/font-awesome/solid'
import { EmblaCarouselDirective } from 'embla-carousel-angular'
import { Button } from '../../../shared/button/button'
import { DetailDialog } from '../../../shared/detail-dialog/detail-dialog'
import { Project } from '../../models/project'
import { PortfolioContent } from '../../portfolio-content'

type CarouselAriaCopy = {
  details: (title: string) => string
  site: (title: string) => string
  github: (title: string) => string
}

const CAROUSEL_ARIA: Record<string, CarouselAriaCopy> = {
  'pt-BR': {
    details: (title) => `Ver detalhes de ${title}`,
    site: (title) => `Visitar site de ${title} (abre em nova aba)`,
    github: (title) => `Ver código de ${title} no GitHub (abre em nova aba)`
  },
  en: {
    details: (title) => `View details for ${title}`,
    site: (title) => `Visit ${title} website (opens in a new tab)`,
    github: (title) => `View ${title} code on GitHub (opens in a new tab)`
  }
}

@Component({
  selector: 'app-home-carousel',
  imports: [
    EmblaCarouselDirective,
    NgOptimizedImage,
    DetailDialog,
    Button,
    NgIconComponent
  ],
  viewProviders: [
    provideIcons({ faSolidImage, faSolidArrowUpRightFromSquare, faBrandGithub })
  ],
  templateUrl: './home-carousel.html',
  styleUrl: './home-carousel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeCarousel {
  private readonly locale = inject(LOCALE_ID)
  private readonly ariaCopy = CAROUSEL_ARIA[this.locale] ?? CAROUSEL_ARIA['pt-BR']
  private emblaRef = viewChild(EmblaCarouselDirective)

  protected projects = inject(PortfolioContent).projects
  protected options = { loop: true }
  protected selected = signal<Project | null>(null)

  protected detailsAriaLabel(project: Project): string {
    return this.ariaCopy.details(project.title)
  }

  protected siteAriaLabel(project: Project): string {
    return this.ariaCopy.site(project.title)
  }

  protected githubAriaLabel(project: Project): string {
    return this.ariaCopy.github(project.title)
  }

  scrollNext() {
    this.emblaRef()?.emblaApi?.scrollNext()
  }

  scrollPrev() {
    this.emblaRef()?.emblaApi?.scrollPrev()
  }
}
