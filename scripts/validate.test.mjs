import assert from 'node:assert'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { validatePack } from './validate.mjs'

const file = readdirSync('public/data').find((f) => /^\d{4}/.test(f))
const load = () => JSON.parse(readFileSync(`public/data/${file}`, 'utf8'))
const date = file.slice(0, -5)

test('paket contoh valid', () => assert.deepEqual(validatePack(load(), date), []))
test('menolak kunci salah, svg berbahaya, dan duplikat', () => {
  const p = load()
  p.questions[0].answer = p.questions[0].options.find((o) => o.score === 0).key
  p.questions[1].svg = '<svg xmlns="x" onload="alert(1)"></svg>'
  p.questions[3] = { ...p.questions[2], id: 'lain' }
  const e = validatePack(p, date).join()
  for (const m of [/skor TWK/, /svg/, /duplikat/]) assert.match(e, m)
})

test('menolak skor bertipe teks dan id yang tidak cocok dengan nama file', () => {
  const harian = readdirSync('public/data').find((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).slice(0, -5)
  const p = JSON.parse(readFileSync(`public/data/${harian}.json`, 'utf8'))
  for (const o of p.questions.find((q) => q.subtest === 'TKP').options) if (o.score !== 5) o.score = String(o.score)
  p.questions[0].id = 'soal-1'
  const e = validatePack(p, harian).join()
  for (const m of [/skor harus angka/, /id harus berawalan/]) assert.match(e, m)
})

test('soal SKD baru wajib berlabel sumber tanpa tautan', () => {
  const skd = readdirSync('public/data').find((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
  const p = JSON.parse(readFileSync(`public/data/${skd}`, 'utf8'))
  p.date = '2026-12-29'
  p.questions.forEach((q) => { q.sumber = 'Bukan dari ebook' })
  delete p.questions[0].sumber
  p.questions[1].sumber = 'https://drive.google.com/x'
  const e = validatePack(p, '2026-12-29').join()
  assert.match(e, /wajib punya sumber/)
  assert.match(e, /tanpa tautan/)
})
