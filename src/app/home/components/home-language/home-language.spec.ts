import { LOCALE_ID } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { HomeLanguage } from './home-language'

describe('HomeLanguage', () => {
  const setup = (locale: string) => {
    TestBed.configureTestingModule({
      imports: [HomeLanguage],
      providers: [{ provide: LOCALE_ID, useValue: locale }]
    })
    const fixture = TestBed.createComponent(HomeLanguage)
    fixture.detectChanges()
    return fixture
  }

  it('links to /en/ with PT active when locale is pt-BR', () => {
    const fixture = setup('pt-BR')
    const link = (fixture.nativeElement as HTMLElement).querySelector('a') as HTMLAnchorElement
    expect(link.getAttribute('href')).toBe('/en/')
    expect(link.getAttribute('hreflang')).toBe('en')
    expect(link.classList.contains('switch--en')).toBe(false)
    const activeOption = link.querySelector('.switch__option--active')
    expect(activeOption?.textContent?.trim()).toBe('PT')
  })

  it('links to / with EN active when locale is en', () => {
    const fixture = setup('en')
    const link = (fixture.nativeElement as HTMLElement).querySelector('a') as HTMLAnchorElement
    expect(link.getAttribute('href')).toBe('/')
    expect(link.getAttribute('hreflang')).toBe('pt-BR')
    expect(link.classList.contains('switch--en')).toBe(true)
    const activeOption = link.querySelector('.switch__option--active')
    expect(activeOption?.textContent?.trim()).toBe('EN')
  })

  it('slides the active state immediately on click for instant visual feedback', () => {
    const fixture = setup('pt-BR')
    const link = (fixture.nativeElement as HTMLElement).querySelector('a') as HTMLAnchorElement
    link.addEventListener('click', (event) => event.preventDefault())
    link.click()
    fixture.detectChanges()

    expect(link.classList.contains('switch--en')).toBe(true)
    expect(link.classList.contains('switch--switching')).toBe(true)
    const activeOption = link.querySelector('.switch__option--active')
    expect(activeOption?.textContent?.trim()).toBe('EN')
  })
})
