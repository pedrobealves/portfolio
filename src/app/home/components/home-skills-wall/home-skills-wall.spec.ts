import { provideHttpClient, withFetch } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ApplicationRef, LOCALE_ID } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { Skill } from '../../models/skill'
import { HomeSkillsWall } from './home-skills-wall'

const CURATED_SKILLS: Skill[] = [
  { name: 'React', category: 'frontend' },
  { name: 'AWS', category: 'cloud', featured: true },
  { name: 'Systems Design', category: 'backend', featured: true },
  { name: 'Docker', category: 'cloud' },
  { name: 'OpenAI API', category: 'ai', featured: true }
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

  it('renders only curated featured skills prioritized by AI and architecture without filter buttons', async () => {
    const fixture = await setup(CURATED_SKILLS)
    const root = fixture.nativeElement as HTMLElement
    const tags = Array.from(root.querySelectorAll('.skills__tag')).map((el) =>
      el.textContent?.trim()
    )

    expect(tags).toEqual(['OpenAI API', 'Systems Design', 'AWS'])
    expect(root.querySelectorAll('button')).toHaveLength(0)
  })

  it('orders featured skills by explicit priority when provided', async () => {
    const fixture = await setup([
      { name: 'OpenAI API', category: 'ai', featured: true, priority: 3 },
      { name: 'Python', category: 'backend', featured: true, priority: 2 },
      { name: 'AI Agents', category: 'ai', featured: true, priority: 1 }
    ])
    const root = fixture.nativeElement as HTMLElement
    const tags = Array.from(root.querySelectorAll('.skills__tag')).map((el) =>
      el.textContent?.trim()
    )

    expect(tags).toEqual(['AI Agents', 'Python', 'OpenAI API'])
  })
})
