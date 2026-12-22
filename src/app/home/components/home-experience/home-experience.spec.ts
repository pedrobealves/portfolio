import { provideHttpClient, withFetch } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ApplicationRef, LOCALE_ID } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { provideAngularSvgIcon } from 'angular-svg-icon'
import { HomeExperience } from './home-experience'

const EXPERIENCE = [
  {
    role: 'AI Engineer',
    company: 'Meerkat Coding',
    period: 'mai/2024 – atual',
    icon: 'faSolidRobot',
    achievements: ['Pipeline de OCR com **90+ tipos** de documentos.'],
    technologies: ['Python', 'LangGraph']
  },
  {
    role: 'Monitor — Programação Web',
    company: 'UTFPR',
    period: 'Abr 2020 – Nov 2021',
    icon: 'faSolidGraduationCap',
    showOnSite: false,
    includeInCv: true,
    achievements: ['Apoiou alunos em fundamentos web.'],
    technologies: ['HTML', 'CSS', 'JavaScript']
  }
]

describe('HomeExperience', () => {
  const setup = async () => {
    TestBed.configureTestingModule({
      imports: [HomeExperience],
      providers: [
        provideHttpClient(withFetch()),
        provideHttpClientTesting(),
        provideAngularSvgIcon(),
        { provide: LOCALE_ID, useValue: 'pt-BR' }
      ]
    })
    const http = TestBed.inject(HttpTestingController)
    const fixture = TestBed.createComponent(HomeExperience)
    TestBed.tick()
    http.expectOne('assets/i18n/pt-BR/experience.json').flush(EXPERIENCE)
    http.match(() => true).forEach((r) => r.flush([]))
    await TestBed.inject(ApplicationRef).whenStable()
    fixture.detectChanges()
    return fixture
  }

  it('renders one button per visible role and excludes entries hidden from the site', async () => {
    const fixture = await setup()
    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('.role')
    expect(buttons.length).toBe(1)
    expect(buttons[0]?.getAttribute('aria-label')).toContain('Meerkat Coding')
  })

  it('opens the dialog with role details when a role is clicked', async () => {
    const fixture = await setup()
    const button = (fixture.nativeElement as HTMLElement).querySelector('.role') as HTMLButtonElement
    button.click()
    fixture.detectChanges()
    const dialog = (fixture.nativeElement as HTMLElement).querySelector('dialog') as HTMLDialogElement
    expect(dialog.open).toBe(true)
    expect(dialog.textContent).toContain('Meerkat Coding')
    expect(dialog.textContent).toContain('Pipeline de OCR')
    expect(dialog.textContent).not.toContain('**')
    expect(dialog.querySelector('strong')?.textContent).toBe('90+ tipos')
  })

  it('renders structured highlight cards with title, metric, bold summary, and stack tags when provided', async () => {
    TestBed.configureTestingModule({
      imports: [HomeExperience],
      providers: [
        provideHttpClient(withFetch()),
        provideHttpClientTesting(),
        provideAngularSvgIcon(),
        { provide: LOCALE_ID, useValue: 'pt-BR' }
      ]
    })
    const http = TestBed.inject(HttpTestingController)
    const fixture = TestBed.createComponent(HomeExperience)
    TestBed.tick()
    http.expectOne('assets/i18n/pt-BR/experience.json').flush([
      {
        role: 'Engenheiro de IA',
        company: 'Meerkat Coding',
        location: 'Brasil (Remoto)',
        period: 'Mai 2024 – Atual',
        icon: 'faSolidRobot',
        achievements: ['Fallback bullet.'],
        highlights: [
          {
            title: 'POC de Visão Computacional',
            metric: '5,8 → 1,6 peças',
            summary: 'Redução de erro para **1,6 peças**.',
            stack: ['PyTorch', 'CUDA']
          }
        ],
        technologies: ['Python']
      }
    ])
    http.match(() => true).forEach((r) => r.flush([]))
    await TestBed.inject(ApplicationRef).whenStable()
    fixture.detectChanges()

    const button = (fixture.nativeElement as HTMLElement).querySelector('.role') as HTMLButtonElement
    button.click()
    fixture.detectChanges()

    const dialog = (fixture.nativeElement as HTMLElement).querySelector('dialog') as HTMLDialogElement
    expect(dialog.querySelector('.detail__location')?.textContent?.trim()).toBe('Brasil (Remoto)')
    expect(dialog.querySelector('.detail__card-title')?.textContent?.trim()).toBe(
      'POC de Visão Computacional'
    )
    expect(dialog.querySelector('.detail__card-metric')?.textContent?.trim()).toBe('5,8 → 1,6 peças')
    expect(dialog.querySelector('.detail__card-body strong')?.textContent).toBe('1,6 peças')
    expect(
      Array.from(dialog.querySelectorAll('.detail__card-tag')).map((el) => el.textContent?.trim())
    ).toEqual(['PyTorch', 'CUDA'])
  })

  it('renders a custom SVG logo inside the button and dialog header when logo is set', async () => {
    TestBed.configureTestingModule({
      imports: [HomeExperience],
      providers: [
        provideHttpClient(withFetch()),
        provideHttpClientTesting(),
        provideAngularSvgIcon(),
        { provide: LOCALE_ID, useValue: 'pt-BR' }
      ]
    })
    const http = TestBed.inject(HttpTestingController)
    const fixture = TestBed.createComponent(HomeExperience)
    TestBed.tick()
    http.expectOne('assets/i18n/pt-BR/experience.json').flush([
      {
        role: 'Engenheiro de IA',
        company: 'Meerkat Coding',
        period: 'Mai 2024 – Atual',
        icon: 'faSolidRobot',
        logo: 'assets/images/meerkat.svg',
        achievements: ['Entrega.'],
        technologies: ['Python']
      }
    ])
    http.match(() => true).forEach((r) => r.flush([]))
    await TestBed.inject(ApplicationRef).whenStable()
    fixture.detectChanges()

    const root = fixture.nativeElement as HTMLElement
    const btnLogo = root.querySelector<HTMLImageElement>('.role__logo')
    expect(btnLogo?.getAttribute('src')).toBe('assets/images/meerkat.svg')
    expect(btnLogo?.getAttribute('alt')).toBe('')

    root.querySelector<HTMLButtonElement>('.role')?.click()
    fixture.detectChanges()

    const dialogLogo = root.querySelector<HTMLImageElement>('dialog .dialog__logo')
    expect(dialogLogo?.getAttribute('src')).toBe('assets/images/meerkat.svg')
  })
})
