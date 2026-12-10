import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.resolve(SCRIPT_DIR, '..', 'dist', 'portfolio', 'browser')
const PORT = Number(process.env['PORT'] ?? '4173')

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
}

async function resolveFilePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0] ?? '/')
  const normalized = path.posix.normalize(decoded)
  const relative = normalized.startsWith('/') ? normalized.slice(1) : normalized
  const candidate = path.resolve(DIST_DIR, relative)

  if (!candidate.startsWith(DIST_DIR)) {
    return null
  }

  try {
    const info = await stat(candidate)
    if (info.isFile()) {
      return candidate
    }
    if (info.isDirectory()) {
      const indexFile = path.join(candidate, 'index.html')
      await stat(indexFile)
      return indexFile
    }
  } catch {
    // Fall back to locale index.html
  }

  if (normalized === '/en' || normalized.startsWith('/en/')) {
    return path.join(DIST_DIR, 'en', 'index.html')
  }
  return path.join(DIST_DIR, 'index.html')
}

const server = createServer(async (request, response) => {
  const rawUrl = request.url ?? '/'
  if (rawUrl === '/en') {
    response.writeHead(301, { Location: '/en/' })
    response.end()
    return
  }

  const filePath = await resolveFilePath(rawUrl)
  if (!filePath) {
    response.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' })
    response.end('Forbidden')
    return
  }

  try {
    const ext = path.extname(filePath).toLowerCase()
    const contentType = MIME_TYPES[ext] ?? 'application/octet-stream'
    response.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-cache' })
    createReadStream(filePath).pipe(response)
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    response.end('Not Found — run "npm run build" first.')
  }
})

server.listen(PORT, () => {
  console.log(`Bilingual portfolio preview running at:`)
  console.log(`  PT-BR: http://localhost:${PORT}/`)
  console.log(`  EN:    http://localhost:${PORT}/en/`)
})
