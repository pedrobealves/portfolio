import { ChangeDetectionStrategy, Component, LOCALE_ID, computed, inject, signal } from '@angular/core'

type SupportedLocale = 'pt-BR' | 'en'

type LocaleOption = {
  isEn: boolean
  otherHref: string
  targetLocale: SupportedLocale
}

const LOCALES = {
  'pt-BR': { isEn: false, otherHref: '/en/', targetLocale: 'en' },
  en: { isEn: true, otherHref: '/', targetLocale: 'pt-BR' }
} as const satisfies Record<SupportedLocale, LocaleOption>

@Component({
  selector: 'app-home-language',
  standalone: true,
  templateUrl: './home-language.html',
  styleUrl: './home-language.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeLanguage {
  private readonly current = inject(LOCALE_ID) === 'en' ? LOCALES.en : LOCALES['pt-BR']
  protected readonly otherHref = this.current.otherHref
  protected readonly targetLocale = this.current.targetLocale
  protected readonly isSwitching = signal(false)
  protected readonly isEnActive = computed(() =>
    this.isSwitching() ? !this.current.isEn : this.current.isEn
  )

  protected onSwitchClick(): void {
    this.isSwitching.set(true)
  }
}
