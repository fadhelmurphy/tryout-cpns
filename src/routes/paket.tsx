import { Link, createFileRoute } from '@tanstack/react-router'
import { useCallback, useEffect, useState } from 'react'
import index from '../../public/data/index.json'
import Explain from '../components/Explain'
import { THRESHOLD, minutes, score } from '../lib/score'
import { drop, history, load, save, type Result, type Session } from '../lib/store'
import type { Key, Pack, Question, Subtest } from '../lib/types'

type Mode = Result['mode']
type Search = { d?: string; mode?: Mode; k?: string; n?: number; r?: number }
const SUBTESTS: Subtest[] = ['TWK', 'TIU', 'TKP', 'SKB']
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })

export const Route = createFileRoute('/paket')({
  validateSearch: (s: Record<string, unknown>): Search => ({
    d: typeof s.d === 'string' && /^\d{4}-\d{2}-\d{2}(-skb)?$/.test(s.d) ? s.d : undefined,
    mode: s.mode === 'cat' || s.mode === 'ulang' ? s.mode : 'latihan',
    k: typeof s.k === 'string' && s.k.split('-').every((x) => SUBTESTS.includes(x as Subtest)) ? [...new Set(s.k.split('-'))].join('-') : undefined,
    n: [10, 20, 40, 50, 110].includes(Number(s.n)) ? Number(s.n) : undefined,
    r: Number.isFinite(Number(s.r)) && Number(s.r) > 0 ? Number(s.r) : undefined,
  }),
  component: PaketPage,
})

const fetchPack = (date: string): Promise<Pack> =>
  fetch(`${import.meta.env.BASE_URL}data/${date}.json`).then((r) => (r.ok ? r.json() : Promise.reject()))
const fetchByIds = async (ids: string[]) => {
  const packs = await Promise.all([...new Set(ids.map((id) => id.slice(0, 10) + (id.slice(10).startsWith('-skb-') ? '-skb' : '')))].map(fetchPack))
  const all = new Map(packs.flatMap((p) => p.questions).map((q) => [q.id, q]))
  return ids.flatMap((id) => all.get(id) ?? [])
}
const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1])

async function loadQuiz({ d, mode, k, n = 20, r }: Search, key: string): Promise<Pack> {
  if (mode === 'ulang') {
    const last = history().find((h) => h.at === r)
    if (!last?.wrong.length) throw new Error('Tidak ada soal salah untuk diulang.')
    return { date: last.date, type: 'harian', questions: await fetchByIds(last.wrong) }
  }
  if (d) return fetchPack(d)
  if (!k) throw new Error('Pilih paket dari Bank Soal.')
  const saved = load<Session | null>(key, null)
  if (saved?.ids) return { date: today(), type: 'harian', questions: await fetchByIds(saved.ids) }
  const want = k.split('-')
  const seen = new Set(load<string[]>('seen', []))
  // unduh dari paket terbaru, berhenti saat soal baru sudah cukup (bank membesar tiap hari)
  const packs: Pack[] = []
  const fresh = (s: string) => packs.flatMap((p) => p.questions).filter((q) => q.subtest === s && !seen.has(q.id)).length
  for (const e of index) {
    const short = want.filter((s) => fresh(s) < Math.ceil(n / want.length))
    if (!short.length) break
    if (short.some((s) => e.by[s as Subtest])) packs.push(await fetchPack(e.file))
  }
  // soal yang belum pernah dikerjakan didahulukan, lalu jatah dibagi rata antar kategori
  const pools = want.map((s) => shuffle(packs.flatMap((p) => p.questions).filter((q) => q.subtest === s)).sort((a, b) => Number(seen.has(a.id)) - Number(seen.has(b.id))))
  const picked: Question[] = []
  while (picked.length < n && pools.some((p) => p.length)) for (const p of pools) { const q = p.shift(); if (q && picked.length < n) picked.push(q) }
  picked.sort((a, b) => SUBTESTS.indexOf(a.subtest) - SUBTESTS.indexOf(b.subtest))
  return { date: today(), type: 'harian', questions: picked }
}

function PaketPage() {
  const search = Route.useSearch()
  const { d, mode = 'latihan', k, n, r } = search
  const id = mode === 'ulang' ? `ulang:${r}` : d ?? `bebas:${k}:${n}`
  const key = `session:${id}:${mode}`
  const [pack, setPack] = useState<Pack>()
  const [error, setError] = useState('')
  useEffect(() => {
    setPack(undefined); setError('')
    let live = true
    loadQuiz({ d, mode, k, n, r }, key)
      .then((p) => { if (live) p.questions.length ? setPack(p) : setError('Belum ada soal untuk pilihan ini.') })
      .catch((e) => live && setError(e?.message && !String(e.message).includes('fetch') ? e.message : 'Paket gagal dimuat.'))
    return () => { live = false }
  }, [d, mode, k, n, r, key])
  if (error) return <div className="card"><h1 className="font-semibold">{error}</h1><Link to="/" className="btn mt-3">Kembali</Link></div>
  if (!pack) return <h1 className="min-h-screen">Memuat soal…</h1>
  const title = mode === 'ulang' ? 'Ulang salah' : `${d?.replace('-skb', ' SKB') ?? (k!.includes('-') ? 'Campuran' : k)} · ${mode === 'cat' ? 'CAT' : 'Latihan'}`
  return <Quiz key={key} storeKey={key} title={title} pack={pack} mode={mode} />
}

function Quiz({ pack, mode, storeKey: key, title }: { pack: Pack; mode: Mode; storeKey: string; title: string }) {
  const cat = mode === 'cat'
  const [st, setSt] = useState<Session>(() => load<Session | null>(key, null) ?? { answers: {}, flags: [], index: 0, deadline: Date.now() + minutes(pack.questions.length) * 60000, ids: pack.questions.map((x) => x.id) })
  const [done, setDone] = useState(false)
  const [now, setNow] = useState(Date.now())
  const n = pack.questions.length
  const q = pack.questions[Math.min(st.index, n - 1)]!
  const chosen = st.answers[q.id]
  const reveal = done || (!cat && !!chosen)
  const left = Math.max(0, Math.ceil((st.deadline - now) / 1000))

  useEffect(() => { if (!done) save(key, st) }, [st, done, key])

  const finish = useCallback(() => {
    if (done) return
    setDone(true); drop(key)
    save('seen', [...new Set([...load<string[]>('seen', []), ...Object.keys(st.answers)])].slice(-20000))
    const r = score(pack, st.answers)
    if (Object.keys(st.answers).length) save('history', [...history(), { date: pack.date, at: Date.now(), mode, ...r }].slice(-500))
  }, [done, key, pack, st.answers, mode])

  useEffect(() => {
    if (!cat || done) return
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [cat, done])
  useEffect(() => { if (cat && !done && left === 0) finish() }, [cat, done, left, finish])

  const go = useCallback((i: number) => setSt((s) => ({ ...s, index: Math.max(0, Math.min(n - 1, i)) })), [n])
  const pick = useCallback((k: Key) => {
    if (done) return
    setSt((s) => (!cat && s.answers[q.id] ? s : { ...s, answers: { ...s.answers, [q.id]: k } }))
  }, [done, cat, q.id])

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const k = e.key.toUpperCase()
      if (/^[A-E]$/.test(k)) pick(k as Key)
      if (e.key === 'ArrowRight') go(st.index + 1)
      if (e.key === 'ArrowLeft') go(st.index - 1)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [pick, go, st.index])

  const result = done ? score(pack, st.answers) : undefined
  const flagged = st.flags.includes(q.id)
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold">{title}</h1>
        {cat && !done && <span role="timer" className="rounded-xl bg-tint px-4 py-1 text-xl font-bold tabular-nums text-brand-ink">{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</span>}
      </div>
      {result && (
        <div className="card mt-3" role="status">
          <h2 className="font-semibold">Hasil</h2>
          <ul>{SUBTESTS.filter((k) => result.s[k]!.max).map((k) => (
            <li key={k}>{k}: <b>{result.s[k]!.got}</b> / {result.s[k]!.max}{pack.type === 'simulasi' && mode !== 'ulang' && ` · ambang ${THRESHOLD[k]} ${result.s[k]!.got >= THRESHOLD[k]! ? '✓ lolos' : '✗ belum'}`}</li>
          ))}</ul>
        </div>
      )}
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-tint" aria-hidden="true"><div className="h-full bg-brand transition-[width]" style={{ width: `${(Object.keys(st.answers).length / n) * 100}%` }} /></div>
      <article className="card mt-4">
        <p className="text-sm text-soft">Soal {st.index + 1} dari {n} · {q.subtest} · {q.topic}</p>
        <p className="mt-2 whitespace-pre-line text-xl leading-relaxed font-medium">{q.question}</p>
        {q.svg && <img className="mt-3 w-full max-w-md rounded-lg bg-white p-2" alt="Gambar soal" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(q.svg)}`} />}
        <div className="mt-4 space-y-2">
          {q.options.map((o) => {
            const right = reveal && o.key === q.answer
            const wrong = reveal && !right && o.key === chosen
            const tone = right ? '!border-[var(--ok)] !bg-[var(--okbg)]' : wrong ? '!border-[var(--no)] !bg-[var(--nobg)]' : chosen === o.key ? '!border-brand bg-tint' : ''
            return (
              <button key={o.key} type="button" aria-pressed={chosen === o.key} onClick={() => pick(o.key)} className={`opt ${tone}`}>
                <span className={`badge ${chosen === o.key ? '!bg-brand !text-white' : ''}`}>{o.key}</span>
                <span className="flex-1">{o.text}</span>
                {(right || wrong) && <b className={right ? 'text-[var(--ok)]' : 'text-[var(--no)]'}>{right ? '✓' : '✗'}<span className="sr-only">{right ? ' benar' : ' salah'}</span></b>}
              </button>
            )
          })}
        </div>
        {reveal && <Explain q={q} chosen={chosen} />}
      </article>
      <div className="mt-3 flex flex-wrap justify-between gap-2">
        <button type="button" className="btn" disabled={st.index === 0} onClick={() => go(st.index - 1)}>← Sebelumnya</button>
        {cat && !done && <button type="button" className="btn" aria-pressed={flagged} onClick={() => setSt((s) => ({ ...s, flags: flagged ? s.flags.filter((f) => f !== q.id) : [...s.flags, q.id] }))}>{flagged ? '★ Ragu' : '☆ Ragu-ragu'}</button>}
        <button type="button" className="btn" disabled={st.index === n - 1} onClick={() => go(st.index + 1)}>Berikutnya →</button>
      </div>
      </div>
      <aside className="card lg:sticky lg:top-20">
      <h2 className="font-bold">Nomor soal</h2>
      <nav aria-label="Nomor soal" className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-2">
        {pack.questions.map((x, i) => (
          <button key={x.id} type="button" aria-current={i === st.index} aria-label={`Soal ${i + 1}${st.answers[x.id] ? ', terjawab' : ''}${st.flags.includes(x.id) ? ', ragu' : ''}`} onClick={() => go(i)}
            className={`num ${st.flags.includes(x.id) ? '!border-amber-400 !bg-amber-300 text-slate-900' : st.answers[x.id] ? '!border-brand !bg-brand text-white' : ''} ${i === st.index ? 'outline-3 outline-offset-2 outline-brand' : ''}`}>{i + 1}</button>
        ))}
      </nav>
      {!done && <button type="button" className="btn btn-primary mt-4 w-full" onClick={() => { if (window.confirm(`Selesai? Terjawab ${Object.keys(st.answers).length} dari ${n}.`)) finish() }}>Selesai & nilai</button>}
      </aside>
    </div>
  )
}
