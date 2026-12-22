import { provideHttpClient, withFetch } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ApplicationRef, LOCALE_ID } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { provideAngularSvgIcon } from 'angular-svg-icon'
import { HomeEducation } from './home-education'

const EDUCATION = [
  {
    name: 'Pós-graduação em IA Generativa Aplicada',
    degree: 'Especialização (Lato Sensu)',
    status: 'Em andamento',
    institution: 'UTFPR',
    institutionFull: 'Universidade Tecnológica Federal do Paraná (UTFPR)',
    location: 'Curitiba, Brasil',
    start: 'Abr 2026',
    end: 'Previsto Jan 2028',
    logo: 'assets/images/pos-utfpr.svg',
    description: 'Ciclo completo de IA generativa.',
    topics: ['LangGraph', 'RAG']
  },
  {
    name: 'Bacharelado em Engenharia de Computação',
    degree: 'Graduação',
    institution: 'UTFPR',
    start: 'Mar 2017',
    end: 'Jul 2025',
    gpa: 'CR: 0,85',
    logo: 'assets/images/utfpr.svg',
    description: 'Formação em software, hardware e sistemas integrados.'
  }
]

describe('HomeEducation', () => {
  const setup = async () => {
    TestBed.configureTestingModule({
      imports: [HomeEducation],
      providers: [
        provideHttpClient(withFetch()),
        provideHttpClientTesting(),
        provideAngularSvgIcon(),
        { provide: LOCALE_ID, useValue: 'pt-BR' }
      ]
    })
    const http = TestBed.inject(HttpTestingController)
    const fixture = TestBed.createComponent(HomeEducation)
    TestBed.tick()
    http.expectOne('assets/i18n/pt-BR/education.json').flush(EDUCATION)
    http.match(() => true).forEach((r) => r.flush([]))
    await TestBed.inject(ApplicationRef).whenStable()
    fixture.detectChanges()
    return fixture
  }

  it('renders one button per education', async () => {
    const fixture = await setup()
    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('.course')
    expect(buttons.length).toBe(2)
  })

  it('opens the dialog with the course period and description when a logo is clicked', async () => {
    const fixture = await setup()
    const logos = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('.course')
    logos[0].click()
    fixture.detectChanges()
    const dialog = (fixture.nativeElement as HTMLElement).querySelector('dialog') as HTMLDialogElement
    expect(dialog.open).toBe(true)
    expect(dialog.textContent).toContain('IA Generativa')
    expect(dialog.textContent).toContain('Abr 2026 – Previsto Jan 2028')
    expect(dialog.textContent).not.toContain('CR:')
    expect(dialog.querySelector('.detail__card-metric')?.textContent?.trim()).toBe('Em andamento')
    expect(
      Array.from(dialog.querySelectorAll('.detail__card-tag')).map((el) => el.textContent?.trim())
    ).toEqual(['LangGraph', 'RAG'])
  })

  it('displays GPA/CR in the period line when provided', async () => {
    const fixture = await setup()
    const logos = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('.course')
    logos[1].click()
    fixture.detectChanges()
    const dialog = (fixture.nativeElement as HTMLElement).querySelector('dialog') as HTMLDialogElement
    expect(dialog.open).toBe(true)
    expect(dialog.textContent).toContain('Mar 2017 – Jul 2025')
    expect(dialog.textContent).toContain('CR: 0,85')
  })
})
