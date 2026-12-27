// Sisipkan CSP (hash untuk skrip inline) dan buat 404.html
import { createHash } from 'node:crypto'
import { copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const root = 'dist/client'
for (const f of readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.html'))) {
  const p = join(root, f)
  let html = readFileSync(p, 'utf8')
  const hashes = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`)
  const csp = `default-src 'self'; script-src 'self' ${hashes.join(' ')}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'`
  html = html.replace('<head>', `<head><meta http-equiv="Content-Security-Policy" content="${csp}">`)
  writeFileSync(p, html)
}
copyFileSync(join(root, 'index.html'), join(root, '404.html'))
