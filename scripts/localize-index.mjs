import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const EN_INDEX_PATH = path.resolve(SCRIPT_DIR, '..', 'dist', 'portfolio', 'browser', 'en', 'index.html')

const EN_META = {
  title: 'Pedro Bernardi | AI Engineer · Software Architecture',
  description:
    'Pedro Bernardi builds AI agents and document processing systems with Python, TypeScript, and AWS. Explore his projects, experience, and résumé.',
  jobTitle: 'AI Engineer',
  ogLocale: 'en_US',
  ogLocaleAlternate: 'pt_BR',
  ogImageAlt: 'Circulogi, a digital circuit simulator built by Pedro Bernardi',
  url: 'https://pedrobernardi.com/en/'
}

function replaceMetaTag(html, attrName, attrValue, content) {
  const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex = new RegExp(`(<meta\\s+${attrName}="${escaped}"\\s+content=")[^"]*(")`, 'i')
  if (!regex.test(html)) {
    throw new Error(`Expected meta tag ${attrName}="${attrValue}" in ${EN_INDEX_PATH}`)
  }
  return html.replace(regex, `$1${content}$2`)
}

let html = await readFile(EN_INDEX_PATH, 'utf8')

html = html.replace(/<title>[^<]*<\/title>/i, `<title>${EN_META.title}</title>`)
html = replaceMetaTag(html, 'name', 'description', EN_META.description)
html = replaceMetaTag(html, 'property', 'og:title', EN_META.title)
html = replaceMetaTag(html, 'property', 'og:description', EN_META.description)
html = replaceMetaTag(html, 'property', 'og:locale', EN_META.ogLocale)
html = replaceMetaTag(html, 'property', 'og:locale:alternate', EN_META.ogLocaleAlternate)
html = replaceMetaTag(html, 'property', 'og:url', EN_META.url)
html = replaceMetaTag(html, 'property', 'og:image:alt', EN_META.ogImageAlt)

html = html.replace(
  /(<script\s+type="application\/ld\+json">)([\s\S]*?)(<\/script>)/i,
  (_match, openTag, jsonText, closeTag) => {
    const parsed = JSON.parse(jsonText)
    parsed.jobTitle = EN_META.jobTitle
    parsed.url = EN_META.url
    return `${openTag}\n    ${JSON.stringify(parsed, null, 2).replace(/\n/g, '\n    ')}\n  ${closeTag}`
  }
)

await writeFile(EN_INDEX_PATH, html, 'utf8')
console.log(`Localized static metadata in ${EN_INDEX_PATH}`)
