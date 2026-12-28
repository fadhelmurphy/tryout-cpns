// Validasi semua paket soal, lalu tulis ulang public/data/index.json
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const { perKategori: N } = JSON.parse(readFileSync(new URL('jumlah.json', import.meta.url), 'utf8'))
const KEYS = ['A', 'B', 'C', 'D', 'E']
const COUNTS = { harian: { TWK: N, TIU: N, TKP: N }, simulasi: { TWK: 30, TIU: 35, TKP: 45 }, skb: { SKB: N } }
const text = (v) => typeof v === 'string' && v.trim().length > 0
export const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

export function validatePack(pack, date, seen = new Map()) {
  const errors = []
  const fail = (m) => errors.push(`${date}: ${m}`)
  if (pack.date !== date.slice(0, 10) || date.endsWith('-skb') !== (pack.type === 'skb')) fail('field date tidak sama dengan nama file')
  if (!COUNTS[pack.type]) return [...errors, `${date}: type tidak dikenal`]
  if (!Array.isArray(pack.questions)) return [...errors, `${date}: questions bukan array`]
  for (const [sub, n] of Object.entries(COUNTS[pack.type])) {
    const got = pack.questions.filter((q) => q.subtest === sub).length
    if (got !== n) fail(`${sub} harus ${n}, ada ${got}`)
  }
  const ids = new Set()
  for (const q of pack.questions) {
    const at = (m) => fail(`${q.id}: ${m}`)
    if (!text(q.id) || ids.has(q.id)) at('id kosong/ganda')
    ids.add(q.id)
    // web memuat ulang soal dari awalan id (lihat fetchByIds), jadi harus cocok dengan nama file
    if (text(q.id) && (!q.id.startsWith(`${date}-`) || (pack.type !== 'skb' && q.id.startsWith(`${date}-skb-`)))) at('id harus berawalan nama file')
    if (!(q.subtest in COUNTS[pack.type])) at('subtest salah')
    if (q.subtest === 'SKB' && !text(q.ref)) at('SKB wajib punya ref (dasar/sumber)')
    // label asal pola soal SKD: wajib mulai 29 Des 2026, tanpa tautan (repo publik)
    if (pack.type !== 'skb' && pack.date >= '2026-12-29' && !text(q.sumber)) at('soal SKD wajib punya sumber')
    if (q.sumber !== undefined && (!text(q.sumber) || q.sumber.length > 100 || /https?:|drive\.google/i.test(q.sumber))) at('sumber harus label singkat tanpa tautan')
    if (!text(q.topic) || !text(q.question)) at('topic/question kosong')
    else {
      // figural boleh berteks sama asal gambarnya beda
      const k = norm(q.question) + (q.svg ?? '') + JSON.stringify((q.options ?? []).map((o) => o.text))
      if (seen.has(k)) at(`duplikat dengan ${seen.get(k)}`)
      seen.set(k, q.id)
    }
    if (q.svg !== undefined && (!text(q.svg) || !q.svg.startsWith('<svg') || !q.svg.includes('xmlns=') || /<script|<foreignObject|\son\w+=|href=/i.test(q.svg))) at('svg tidak aman/tidak valid')
    if (!Array.isArray(q.options) || q.options.map((o) => o.key).join() !== KEYS.join() || !q.options.every((o) => text(o.text))) { at('opsi harus A-E'); continue }
    if (new Set(q.options.map((o) => norm(o.text) || o.text)).size !== 5) at('teks opsi ganda')
    const scores = q.options.map((o) => o.score)
    if (!scores.every(Number.isInteger)) at('skor harus angka bulat')
    const right = q.options.find((o) => o.key === q.answer)
    if (q.subtest === 'TKP') {
      if ([...scores].sort().join() !== '1,2,3,4,5') at('skor TKP harus unik 1-5')
      if (right?.score !== 5) at('answer TKP harus opsi skor 5')
    } else if (right?.score !== 5 || scores.filter((s) => s === 0).length !== 4) at('skor TWK/TIU harus satu 5, sisanya 0')
    const e = q.explanation
    if (!e || !text(e.concept) || !text(e.shortcut) || !text(e.trap) || !Array.isArray(e.steps) || !e.steps.length || !e.steps.every(text) || !KEYS.every((k) => text(e.perOption?.[k]))) at('pembahasan belum lengkap')
  }
  return errors
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = 'public/data'
  const seen = new Map()
  const errors = []
  const index = []
  for (const f of readdirSync(dir).filter((f) => f !== 'index.json' && f.endsWith('.json')).sort()) {
    const date = f.slice(0, -5)
    if (!/^\d{4}-\d{2}-\d{2}(-skb)?$/.test(date)) { errors.push(`${f}: nama file salah`); continue }
    const pack = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'))
    errors.push(...validatePack(pack, date, seen))
    const by = Object.fromEntries(['TWK', 'TIU', 'TKP', 'SKB'].map((k) => [k, pack.questions?.filter((q) => q.subtest === k).length ?? 0]))
    index.unshift({ file: date, date: date.slice(0, 10), type: pack.type, count: pack.questions?.length ?? 0, by })
  }
  if (errors.length) { console.error(errors.join('\n')); process.exit(1) }
  writeFileSync(`${dir}/index.json`, JSON.stringify(index) + '\n')
  console.log(`OK: ${index.length} paket`)
}
