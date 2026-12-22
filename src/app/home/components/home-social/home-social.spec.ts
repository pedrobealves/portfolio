import { provideHttpClient, withFetch } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ApplicationRef, LOCALE_ID } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { HomeSocial } from './home-social'

const PROFILE = {
  name: 'Pedro Bernardi',
  user: 'pedrobealves',
  description: 'Engenheiro de Software e IA',
  email: 'hello@pedrobernardi.com',
  repository: 'https://github.com/pedrobealves/portfolio',
  socialLinks: [
    { name: 'github', icon: 'faBrandGithub', href: 'https://github.com/pedrobealves', label: 'GitHub' },
    {
      name: 'whatsapp',
      icon: 'faBrandWhatsapp',
      href: 'https://wa.me/5543991827934?text=Ol%C3%A1%20Pedro%2C%20vi%20seu%20portf%C3%B3lio%20e%20gostaria%20de%20conversar.',
      label: 'Conversar com Pedro no WhatsApp'
    },
    {
      name: 'linkedin',
      icon: 'faBrandLinkedinIn',
      href: 'https://www.linkedin.com/in/pedro-bernardi-alves/',
      label: 'LinkedIn'
    }
  ]
}

describe('HomeSocial', () => {
  it('renders accessible social links including WhatsApp instead of X.com', async () => {
    TestBed.configureTestingModule({
      imports: [HomeSocial],
      providers: [
        provideHttpClient(withFetch()),
        provideHttpClientTesting(),
        { provide: LOCALE_ID, useValue: 'pt-BR' }
      ]
    })
    const http = TestBed.inject(HttpTestingController)
    const fixture = TestBed.createComponent(HomeSocial)
    TestBed.tick()
    http.expectOne('assets/i18n/pt-BR/profile.json').flush(PROFILE)
    http.match(() => true).forEach((r) => r.flush([]))
    await TestBed.inject(ApplicationRef).whenStable()
    fixture.detectChanges()

    const links = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('a')
    )
    expect(links).toHaveLength(3)

    const whatsapp = links.find((link) => link.href.startsWith('https://wa.me/5543991827934'))
    expect(whatsapp).toBeDefined()
    expect(whatsapp?.getAttribute('aria-label')).toBe(
      'Conversar com Pedro no WhatsApp (abre em nova aba)'
    )
    expect(whatsapp?.getAttribute('target')).toBe('_blank')
    expect(whatsapp?.getAttribute('rel')).toBe('noopener noreferrer')
    expect(links.some((link) => link.href.includes('twitter.com') || link.href.includes('x.com'))).toBe(
      false
    )
  })
})
