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
