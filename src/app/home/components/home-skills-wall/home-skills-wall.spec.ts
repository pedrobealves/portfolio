import { provideHttpClient, withFetch } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ApplicationRef, LOCALE_ID } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { Skill } from '../../models/skill'
import { HomeSkillsWall } from './home-skills-wall'

const CATEGORIZED_SKILLS: Skill[] = [
  { name: 'React', category: 'frontend' },
  { name: 'OpenAI API', category: 'ai', featured: true },
  { name: 'Systems Design', category: 'backend', featured: true },
  { name: 'Docker', category: 'cloud' },
  { name: 'AWS', category: 'cloud', featured: true }
]

describe('HomeSkillsWall', () => {
  const setup = async (skills: Skill[]) => {
    TestBed.configureTestingModule({
      imports: [HomeSkillsWall],
      providers: [
        provideHttpClient(withFetch()),
        provideHttpClientTesting(),
        { provide: LOCALE_ID, useValue: 'pt-BR' }
      ]
    })
    const http = TestBed.inject(HttpTestingController)
    const fixture = TestBed.createComponent(HomeSkillsWall)
    TestBed.tick()
    http.expectOne('assets/i18n/pt-BR/skills.json').flush(skills)
    http.match(() => true).forEach((r) => r.flush([]))
    await TestBed.inject(ApplicationRef).whenStable()
    fixture.detectChanges()
    return fixture
  }

  it('hides a skill icon when the image fails to load', async () => {
    const fixture = await setup([{ name: 'LLMOps' }])
    const img = (fixture.nativeElement as HTMLElement).querySelector('img') as HTMLImageElement
    img.dispatchEvent(new Event('error'))
    fixture.detectChanges()
    expect(img.style.display).toBe('none')
  })

  it('shows featured skills by default prioritized by AI and architecture first', async () => {
    const fixture = await setup(CATEGORIZED_SKILLS)
    const tags = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.skills__tag')
    ).map((el) => el.textContent?.trim())

    expect(tags).toEqual(['OpenAI API', 'Systems Design', 'AWS'])
  })

  it('filters skills by category and shows all prioritized skills when All is selected', async () => {
    const fixture = await setup(CATEGORIZED_SKILLS)
    const root = fixture.nativeElement as HTMLElement
    const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('.skills__filter'))

    const frontendButton = buttons.find((button) => button.textContent?.trim() === 'Frontend')
    frontendButton?.click()
    fixture.detectChanges()

    expect(frontendButton?.getAttribute('aria-pressed')).toBe('true')
    const frontendTags = Array.from(root.querySelectorAll('.skills__tag')).map((el) =>
      el.textContent?.trim()
    )
    expect(frontendTags).toEqual(['React'])

    const allButton = buttons.find((button) => button.textContent?.trim() === 'Todas')
    allButton?.click()
    fixture.detectChanges()

    const allTags = Array.from(root.querySelectorAll('.skills__tag')).map((el) =>
      el.textContent?.trim()
    )
    expect(allTags).toEqual(['OpenAI API', 'Systems Design', 'AWS', 'Docker', 'React'])
  })

  it('moves focus across filter buttons with arrow, Home, and End keys', async () => {
    const fixture = await setup(CATEGORIZED_SKILLS)
    const root = fixture.nativeElement as HTMLElement
    const group = root.querySelector('.skills__filters') as HTMLElement
    const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('.skills__filter'))

    buttons[0]?.focus()
    group.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    expect(document.activeElement).toBe(buttons[1])

    group.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
    expect(document.activeElement).toBe(buttons[buttons.length - 1])

    group.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }))
    expect(document.activeElement).toBe(buttons[0])
  })
})
