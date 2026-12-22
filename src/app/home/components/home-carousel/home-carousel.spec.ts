import { provideHttpClient, withFetch } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ApplicationRef, LOCALE_ID } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { provideAngularSvgIcon } from 'angular-svg-icon'
import { HomeCarousel } from './home-carousel'

const PROJECTS = [
  {
    title: 'Circulogi',
    year: '2025',
    site: 'https://circulogi.pedrobernardi.com/',
    github: 'https://github.com/pedrobealves/circulogi',
    image: 'assets/images/projects/circulogi.jpeg',
    description: 'Simulador web de circuitos digitais.',
    technologies: ['Nuxt', 'Vue 3']
  }
]

describe('HomeCarousel', () => {
  const setup = async (locale: 'pt-BR' | 'en' = 'pt-BR') => {
    TestBed.configureTestingModule({
      imports: [HomeCarousel],
      providers: [
        provideHttpClient(withFetch()),
        provideHttpClientTesting(),
        provideAngularSvgIcon(),
        { provide: LOCALE_ID, useValue: locale }
      ]
    })
    const http = TestBed.inject(HttpTestingController)
    const fixture = TestBed.createComponent(HomeCarousel)
    TestBed.tick()
    http.expectOne(`assets/i18n/${locale}/projects.json`).flush(PROJECTS)
    http.match(() => true).forEach((r) => r.flush([]))
    await TestBed.inject(ApplicationRef).whenStable()
    fixture.detectChanges()
    return fixture
  }

  it('renders a hover caption overlay with project title and year inside each slide', async () => {
    const fixture = await setup('pt-BR')
    const root = fixture.nativeElement as HTMLElement
    const slide = root.querySelector<HTMLButtonElement>('.embla__slide')
    const caption = slide?.querySelector<HTMLElement>('.embla__caption')

    expect(slide?.getAttribute('aria-label')).toBe('Ver detalhes de Circulogi')
    expect(caption).toBeTruthy()
    expect(caption?.getAttribute('aria-hidden')).toBe('true')
    expect(caption?.querySelector('.embla__title')?.textContent?.trim()).toBe('Circulogi')
    expect(caption?.querySelector('.embla__year')?.textContent?.trim()).toBe('2025')
  })

  it('opens the project dialog with accessible external links when a slide is clicked', async () => {
    const fixture = await setup('en')
    const root = fixture.nativeElement as HTMLElement
    const slide = root.querySelector<HTMLButtonElement>('.embla__slide')
    slide?.click()
    fixture.detectChanges()

    const dialog = root.querySelector<HTMLDialogElement>('dialog')
    const links = Array.from(dialog?.querySelectorAll<HTMLAnchorElement>('.detail__links a') ?? [])
    const tags = Array.from(dialog?.querySelectorAll('.detail__card-tag') ?? []).map((el) =>
      el.textContent?.trim()
    )

    expect(dialog?.open).toBe(true)
    expect(dialog?.querySelector('.detail__preview img')?.getAttribute('src')).toBe(
      'assets/images/projects/circulogi.jpeg'
    )
    expect(tags).toEqual(['Nuxt', 'Vue 3'])
    expect(links.map((link) => link.getAttribute('aria-label'))).toEqual([
      'Visit Circulogi website (opens in a new tab)',
      'View Circulogi code on GitHub (opens in a new tab)'
    ])
  })
})
