import { LOCALE_COPY } from './locale-copy.ts'
import type {
  CvContactLink,
  CvDocument,
  CvEducationEntry,
  CvExperienceEntry,
  CvProjectEntry,
  CvSkillRow
} from './types.ts'

export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function formatInlineBold(text: string): string {
  const escaped = escapeHtml(text)
  return escaped.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
}

function renderContactLinks(links: CvContactLink[]): string {
  return links
    .map((link) => {
      const label = escapeHtml(link.label)
      if (!link.href) {
        return `<span class="contact-item">${label}</span>`
      }
      const href = escapeHtml(link.href)
      return `<a class="contact-link" href="${href}">${label}</a>`
    })
    .join('<span class="contact-sep" aria-hidden="true"> | </span>')
}

function renderMeta(location: string, period: string): string {
  const parts = [location, period].filter((part) => part.trim().length > 0)
  return escapeHtml(parts.join(' | '))
}

function renderExperienceEntry(entry: CvExperienceEntry): string {
  const bullets = entry.achievements
    .map((bullet) => `<li>${formatInlineBold(bullet)}</li>`)
    .join('\n          ')

  return `      <article class="entry">
        <div class="entry-header">
          <div class="entry-title">
            <strong>${escapeHtml(entry.company)}</strong><span class="title-sep"> | </span><em>${escapeHtml(entry.role)}</em>
          </div>
          <div class="entry-meta">${renderMeta(entry.location, entry.period)}</div>
        </div>
        <ul class="bullet-list">
          ${bullets}
        </ul>
      </article>`
}

function renderEducationEntry(entry: CvEducationEntry): string {
  const gpaHtml = entry.gpa
    ? `<span class="title-sep"> | </span><span class="entry-gpa">${escapeHtml(entry.gpa)}</span>`
    : ''

  return `      <article class="entry entry--compact">
        <div class="entry-header entry-header--tight">
          <div class="entry-title">
            <strong>${escapeHtml(entry.institution)}</strong>
          </div>
          <div class="entry-meta">${renderMeta(entry.location, entry.period)}</div>
        </div>
        <div class="entry-subtitle"><em>${escapeHtml(entry.degreeTitle)}</em>${gpaHtml}</div>
      </article>`
}

function renderProjectEntry(entry: CvProjectEntry): string {
  const subtitleHtml = entry.subtitle
    ? `<span class="title-sep"> | </span><em>${escapeHtml(entry.subtitle)}</em>`
    : ''
  const bullets = entry.bullets
    .map((bullet) => `<li>${formatInlineBold(bullet)}</li>`)
    .join('\n          ')

  return `      <article class="entry">
        <div class="entry-header">
          <div class="entry-title">
            <strong>${escapeHtml(entry.title)}</strong>${subtitleHtml}
          </div>
          <div class="entry-meta">${renderMeta(entry.location, entry.year)}</div>
        </div>
        <ul class="bullet-list">
          ${bullets}
        </ul>
      </article>`
}

function renderSkillRow(row: CvSkillRow): string {
  return `      <div class="skill-row">
        <span class="skill-label">${escapeHtml(row.label)}</span>
        <span class="skill-items">${escapeHtml(row.items.join(', '))}</span>
      </div>`
}

const CV_STYLES = `
@page {
  size: A4;
  margin: 0;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html,
body {
  width: 210mm;
  background: #ffffff;
  color: #111111;
  font-family: 'Carlito', 'Calibri', Arial, sans-serif;
  font-size: 9.2pt;
  line-height: 1.27;
  -webkit-font-smoothing: antialiased;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.page {
  width: 210mm;
  min-height: 297mm;
  padding: 1.5mm 1.5mm 0 1.5mm;
}

.banner {
  background: linear-gradient(135deg, #1c1c1e 0%, #2c2c2e 100%);
  color: #ffffff;
  text-align: center;
  padding: 15pt 24pt 13pt 24pt;
}

.banner-name {
  font-size: 23pt;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.1;
  color: #ffffff;
  margin-bottom: 6pt;
}

.banner-contact {
  font-size: 9.3pt;
  line-height: 1.3;
  color: #d4d4d8;
}

.contact-link,
.contact-item {
  color: #e4e4e7;
  text-decoration: none;
}

.contact-sep {
  color: #a1a1aa;
  margin: 0 2pt;
}

.content {
  padding: 10pt 28pt 12pt 28pt;
}

.section {
  margin-bottom: 9.5pt;
}

.section:last-child {
  margin-bottom: 0;
}

.section-heading {
  font-size: 10.2pt;
  font-weight: 700;
  text-transform: uppercase;
  text-align: center;
  letter-spacing: 0.03em;
  color: #111111;
  border-top: 0.9pt solid #27272a;
  border-bottom: 0.9pt solid #27272a;
  padding: 2.2pt 0;
  margin-bottom: 6.5pt;
}

.entry {
  margin-bottom: 6.8pt;
}

.entry:last-child {
  margin-bottom: 0;
}

.entry--compact {
  margin-bottom: 4.5pt;
}

.entry-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8pt;
  margin-bottom: 2.4pt;
}

.entry-header--tight {
  margin-bottom: 1pt;
}

.entry-subtitle {
  font-size: 9.15pt;
  line-height: 1.25;
  color: #111111;
}

.entry-subtitle em {
  font-style: italic;
  color: #111111;
}

.entry-gpa {
  font-style: normal;
  color: #3f3f46;
}

.entry-title {
  font-size: 9.45pt;
  line-height: 1.25;
  color: #111111;
}

.entry-title strong {
  font-weight: 700;
  color: #09090b;
}

.entry-title em {
  font-style: italic;
  color: #111111;
}

.title-sep {
  color: #52525b;
  font-style: normal;
}

.entry-meta {
  font-size: 8.3pt;
  color: #52525b;
  white-space: nowrap;
  flex-shrink: 0;
  text-align: right;
}

.bullet-list {
  list-style-type: disc;
  padding-left: 16pt;
  margin-top: 1pt;
}

.bullet-list li {
  margin-bottom: 2.2pt;
  color: #111111;
  text-align: left;
}

.bullet-list li:last-child {
  margin-bottom: 0;
}

.bullet-list strong {
  font-weight: 700;
  color: #09090b;
}

.skills-list {
  display: flex;
  flex-direction: column;
  gap: 3pt;
}

.skill-row {
  display: flex;
  align-items: baseline;
  gap: 8pt;
  font-size: 9pt;
  line-height: 1.28;
}

.skill-label {
  width: 102pt;
  flex-shrink: 0;
  font-weight: 700;
  color: #09090b;
}

.skill-items {
  flex: 1;
  color: #111111;
}
`.trim()

export function renderCvHtml(doc: CvDocument): string {
  const copy = LOCALE_COPY[doc.locale]
  const pageTitle = `${doc.name} - ${copy.documentTitleSuffix}`

  const experienceSection = `    <section class="section">
      <h2 class="section-heading">${escapeHtml(copy.sections.experience)}</h2>
${doc.experiences.map(renderExperienceEntry).join('\n')}
    </section>`

  const educationSection = `    <section class="section">
      <h2 class="section-heading">${escapeHtml(copy.sections.education)}</h2>
${doc.educations.map(renderEducationEntry).join('\n')}
    </section>`

  const projectsSection =
    doc.projects.length > 0
      ? `    <section class="section">
      <h2 class="section-heading">${escapeHtml(copy.sections.projects)}</h2>
${doc.projects.map(renderProjectEntry).join('\n')}
    </section>`
      : ''

  const skillsSection = `    <section class="section">
      <h2 class="section-heading">${escapeHtml(copy.sections.skills)}</h2>
      <div class="skills-list">
${doc.skillRows.map(renderSkillRow).join('\n')}
      </div>
    </section>`

  return `<!DOCTYPE html>
<html lang="${escapeHtml(doc.locale)}">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(pageTitle)}</title>
  <style>
${CV_STYLES}
  </style>
</head>
<body>
  <div class="page">
    <header class="banner">
      <h1 class="banner-name">${escapeHtml(doc.name)}</h1>
      <div class="banner-contact">${renderContactLinks(doc.contactLinks)}</div>
    </header>
    <main class="content">
${experienceSection}
${educationSection}
${projectsSection}
${skillsSection}
    </main>
  </div>
</body>
</html>
`
}
