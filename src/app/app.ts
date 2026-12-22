import { ChangeDetectionStrategy, Component, DOCUMENT, LOCALE_ID, inject } from '@angular/core'
import { Meta, Title } from '@angular/platform-browser'
import { RouterOutlet } from '@angular/router'

type LocaleMeta = {
  title: string
  description: string
  jobTitle: string
  ogLocale: string
  ogLocaleAlternate: string
  ogImageAlt: string
  url: string
}

const META: Record<string, LocaleMeta> = {
  'pt-BR': {
    title: 'Pedro Bernardi | Engenheiro de IA · Arquitetura de software',
    description:
      'Pedro Bernardi desenvolve agentes de IA e sistemas de processamento de documentos com Python, TypeScript e AWS. Veja projetos, experiência e currículo.',
    jobTitle: 'Engenheiro de IA',
    ogLocale: 'pt_BR',
    ogLocaleAlternate: 'en_US',
    ogImageAlt: 'Circulogi, simulador de circuitos digitais desenvolvido por Pedro Bernardi',
    url: 'https://pedrobernardi.com/'
  },
  en: {
    title: 'Pedro Bernardi | AI Engineer · Software Architecture',
    description:
      'Pedro Bernardi builds AI agents and document processing systems with Python, TypeScript, and AWS. Explore his projects, experience, and résumé.',
    jobTitle: 'AI Engineer',
    ogLocale: 'en_US',
    ogLocaleAlternate: 'pt_BR',
    ogImageAlt: 'Circulogi, a digital circuit simulator built by Pedro Bernardi',
    url: 'https://pedrobernardi.com/en/'
  }
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  constructor() {
    const locale = inject(LOCALE_ID)
    const meta = META[locale] ?? META['pt-BR']
    const doc = inject(DOCUMENT)
    doc.documentElement.lang = locale

    inject(Title).setTitle(meta.title)
    const metaService = inject(Meta)
    metaService.updateTag({ name: 'description', content: meta.description })
    metaService.updateTag({ property: 'og:title', content: meta.title })
    metaService.updateTag({ property: 'og:description', content: meta.description })
    metaService.updateTag({ property: 'og:locale', content: meta.ogLocale })
    metaService.updateTag({ property: 'og:locale:alternate', content: meta.ogLocaleAlternate })
    metaService.updateTag({ property: 'og:url', content: meta.url })
    metaService.updateTag({ property: 'og:image:alt', content: meta.ogImageAlt })

    const jsonLdEl = doc.querySelector('script[type="application/ld+json"]')
    if (jsonLdEl?.textContent) {
      try {
        const structured = JSON.parse(jsonLdEl.textContent) as Record<string, unknown>
        structured['jobTitle'] = meta.jobTitle
        structured['url'] = meta.url
        jsonLdEl.textContent = JSON.stringify(structured)
      } catch {
        // Keep static JSON-LD intact if malformed
      }
    }
  }
}
