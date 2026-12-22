import { LOCALE_ID } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { HomeContact } from './home-contact'

describe('HomeContact', () => {
  const setup = (locale: string) => {
    TestBed.configureTestingModule({
      imports: [HomeContact],
      providers: [{ provide: LOCALE_ID, useValue: locale }]
    })
    const fixture = TestBed.createComponent(HomeContact)
    fixture.detectChanges()
    return fixture
  }

  it('links to the Portuguese CV PDF with download attribute for pt-BR locale', () => {
    const fixture = setup('pt-BR')
    const link = (fixture.nativeElement as HTMLElement).querySelector('a') as HTMLAnchorElement
    expect(link.getAttribute('href')).toBe('assets/cv/Pedro_Bernardi_CV_PT-BR.pdf')
    expect(link.getAttribute('download')).toBe('Pedro_Bernardi_CV_PT-BR.pdf')
    expect(link.getAttribute('aria-label')).toContain('PDF')
    expect(link.textContent?.trim()).toBe('Baixar CV')
  })

  it('links to the English CV PDF with download attribute for en locale', () => {
    const fixture = setup('en')
    const link = (fixture.nativeElement as HTMLElement).querySelector('a') as HTMLAnchorElement
    expect(link.getAttribute('href')).toBe('assets/cv/Pedro_Bernardi_Resume_EN.pdf')
    expect(link.getAttribute('download')).toBe('Pedro_Bernardi_Resume_EN.pdf')
  })
})
