import { Link, createFileRoute } from '@tanstack/react-router'
import { useCallback, useEffect, useState } from 'react'
import Explain from '../components/Explain'
import { THRESHOLD, minutes, score } from '../lib/score'
import { drop, history, load, save, type Result, type Session } from '../lib/store'
import type { Key, Pack } from '../lib/types'

type Mode = Result['mode']
type Search = { d?: string; mode?: Mode }

export const Route = createFileRoute('/paket')({
  validateSearch: (s: Record<string, unknown>): Search => ({
    d: typeof s.d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.d) ? s.d : undefined,
    mode: s.mode === 'cat' || s.mode === 'ulang' ? s.mode : 'latihan',
  }),
  component: PaketPage,
})

function PaketPage() {
  const { d, mode = 'latihan' } = Route.useSearch()
  const [pack, setPack] = useState<Pack>()
  const [error, setError] = useState('')
  useEffect(() => {
    setPack(undefined); setError('')
    if (!d) { setError('Pilih paket dari Bank Soal.'); return }
    let live = true
    fetch(`${import.meta.env.BASE_URL}data/${d}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((p: Pack) => {
        if (!live) return
        if (mode === 'ulang') {
          const last = history().filter((h) => h.date === d && h.mode !== 'ulang').at(-1)
          const qs = p.questions.filter((q) => last?.wrong.includes(q.id))
          if (!qs.length) return setError('Tidak ada soal salah untuk diulang.')
          p = { ...p, questions: qs }
        }
        setPack(p)
      })
      .catch(() => live && setError('Paket gagal dimuat.'))
    return () => { live = false }
  }, [d, mode])
  if (error) return <div className="card"><h1 className="font-semibold">{error}</h1><Link to="/" className="btn mt-3">Kembali</Link></div>
  if (!pack) return <h1 className="min-h-screen">Memuat soal…</h1>
  return <Quiz key={`${pack.date}-${mode}`} pack={pack} mode={mode} />
}

function Quiz({ pack, mode }: { pack: Pack; mode: Mode }) {
  const cat = mode === 'cat'
  const key = `session:${pack.date}:${mode}`
  const [st, setSt] = useState<Session>(() => load<Session | null>(key, null) ?? { answers: {}, flags: [], index: 0, deadline: Date.now() + minutes(pack.questions.length) * 60000 })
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
    const r = score(pack, st.answers)
    save('history', [...history(), { date: pack.date, at: Date.now(), mode, ...r }].slice(-500))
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
    <>
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold">{pack.date} · {mode === 'cat' ? 'CAT' : mode === 'ulang' ? 'Ulang salah' : 'Latihan'}</h1>
        {cat && !done && <span role="timer" className="rounded-lg bg-slate-200 px-3 py-1 font-mono text-lg dark:bg-slate-800">{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</span>}
      </div>
      {result && (
        <div className="card mt-3" role="status">
          <h2 className="font-semibold">Hasil</h2>
          <ul>{(['TWK', 'TIU', 'TKP'] as const).filter((k) => result.s[k].max).map((k) => (
            <li key={k}>{k}: <b>{result.s[k].got}</b> / {result.s[k].max}{pack.type === 'simulasi' && mode !== 'ulang' && ` · ambang ${THRESHOLD[k]} ${result.s[k].got >= THRESHOLD[k] ? '✓ lolos' : '✗ belum'}`}</li>
          ))}</ul>
        </div>
      )}
      <article className="card mt-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">Soal {st.index + 1} dari {n} · {q.subtest} · {q.topic}</p>
        <p className="mt-2 whitespace-pre-line text-lg">{q.question}</p>
        {q.svg && <img className="mt-3 w-full max-w-md rounded-lg bg-white p-2" alt="Gambar soal" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(q.svg)}`} />}
        <div className="mt-4 space-y-2">
          {q.options.map((o) => {
            const tone = reveal && o.key === q.answer ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950' : reveal && o.key === chosen ? 'border-rose-600 bg-rose-50 dark:bg-rose-950' : chosen === o.key ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950' : ''
            return <button key={o.key} type="button" aria-pressed={chosen === o.key} onClick={() => pick(o.key)} className={`btn w-full !justify-start gap-3 py-2 text-left ${tone}`}><b>{o.key}</b><span>{o.text}</span></button>
          })}
        </div>
        {reveal && <Explain q={q} chosen={chosen} />}
      </article>
      <div className="mt-3 flex flex-wrap justify-between gap-2">
        <button type="button" className="btn" disabled={st.index === 0} onClick={() => go(st.index - 1)}>← Sebelumnya</button>
        {cat && !done && <button type="button" className="btn" aria-pressed={flagged} onClick={() => setSt((s) => ({ ...s, flags: flagged ? s.flags.filter((f) => f !== q.id) : [...s.flags, q.id] }))}>{flagged ? '★ Ragu' : '☆ Ragu-ragu'}</button>}
        <button type="button" className="btn" disabled={st.index === n - 1} onClick={() => go(st.index + 1)}>Berikutnya →</button>
      </div>
      <nav aria-label="Nomor soal" className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-2">
        {pack.questions.map((x, i) => (
          <button key={x.id} type="button" aria-current={i === st.index} aria-label={`Soal ${i + 1}${st.answers[x.id] ? ', terjawab' : ''}${st.flags.includes(x.id) ? ', ragu' : ''}`} onClick={() => go(i)}
            className={`btn !px-0 ${st.flags.includes(x.id) ? '!border-amber-500 !bg-amber-200 !text-slate-900' : st.answers[x.id] ? 'btn-primary' : ''} ${i === st.index ? 'ring-2 ring-indigo-500' : ''}`}>{i + 1}</button>
        ))}
      </nav>
      {!done && <button type="button" className="btn btn-primary mt-4 w-full" onClick={() => { if (window.confirm(`Selesai? Terjawab ${Object.keys(st.answers).length} dari ${n}.`)) finish() }}>Selesai & nilai</button>}
    </>
  )
}
