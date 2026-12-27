import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import index from '../../public/data/index.json'
import { THRESHOLD } from '../lib/score'
import { history, type Result } from '../lib/store'

export const Route = createFileRoute('/')({ component: Home })

const START = Date.parse('2027-02-02T00:00:00+07:00')
const date = (d: string) => new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(d))
const SUBTESTS = [
  { k: 'TWK', name: 'Wawasan kebangsaan', color: 'from-rose-600 to-orange-700' },
  { k: 'TIU', name: 'Intelegensia umum', color: 'from-blue-700 to-cyan-700' },
  { k: 'TKP', name: 'Karakteristik pribadi', color: 'from-emerald-700 to-teal-700' },
] as const
const bank = (s: 'TWK' | 'TIU' | 'TKP') => index.reduce((a, p) => a + p.by[s], 0)

function useStats() {
  const [s, setS] = useState<{ days?: number; items: Result[] }>({ items: [] })
  useEffect(() => setS({ days: Math.max(0, Math.ceil((START - Date.now()) / 864e5)), items: history() }), [])
  const pct = (k?: 'TWK' | 'TIU' | 'TKP') => {
    let g = 0, m = 0
    for (const r of s.items) for (const [n, v] of Object.entries(r.s)) if (!k || n === k) { g += v.got; m += v.max }
    return m ? Math.round((g / m) * 100) : 0
  }
  return { days: s.days, sessions: s.items.length, pct }
}

function Practice() {
  const [picked, setPicked] = useState<string[]>(SUBTESTS.map((s) => s.k))
  const [n, setN] = useState(20)
  const k = SUBTESTS.map((s) => s.k).filter((s) => picked.includes(s)).join('-')
  const total = SUBTESTS.reduce((a, s) => a + (picked.includes(s.k) ? bank(s.k) : 0), 0)
  return (
    <section id="latihan" className="card scroll-mt-20" aria-labelledby="bebas">
      <h2 id="bebas" className="text-lg font-bold">Buat sesi latihan</h2>
      <p className="text-sm text-soft">Pilih satu kategori atau campur.</p>
      <fieldset className="mt-4 grid gap-3 sm:grid-cols-3">
        <legend className="sr-only">Kategori</legend>
        {SUBTESTS.map((s) => {
          const on = picked.includes(s.k)
          return (
            <label key={s.k} className={`opt has-focus-visible:outline-2 has-focus-visible:outline-brand sm:flex-col sm:items-start sm:p-4 ${on ? '!border-brand bg-tint' : ''}`}>
              <input type="checkbox" className="sr-only" checked={on} onChange={() => setPicked((p) => (on ? p.filter((x) => x !== s.k) : [...p, s.k]))} />
              <span className={`grid size-11 place-items-center rounded-xl bg-linear-to-br text-sm font-extrabold text-white ${s.color}`}>{s.k}</span>
              <span className="flex-1"><b className="block text-sm">{s.name}</b><span className="text-sm text-soft">{bank(s.k)} soal, ambang {THRESHOLD[s.k]}</span></span>
              <span aria-hidden="true" className={`grid size-6 place-items-center rounded-full border text-xs sm:absolute sm:hidden ${on ? 'border-brand bg-brand text-[#052e16]' : 'border-line'}`}>{on ? '✓' : ''}</span>
            </label>
          )
        })}
      </fieldset>
      <fieldset className="mt-4">
        <legend className="text-sm font-semibold">Jumlah soal</legend>
        <div className="mt-2 flex gap-1 rounded-2xl bg-bg p-1">
          {[10, 20, 30, 50, 110].map((x) => (
            <label key={x} className="flex-1 cursor-pointer">
              <input type="radio" name="n" className="peer sr-only" checked={n === x} onChange={() => setN(x)} />
              <span className="grid min-h-11 place-items-center rounded-xl text-sm font-bold text-soft peer-checked:bg-card peer-checked:text-brand-ink peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-brand">{x}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p role="status" className="mt-2 min-h-5 text-sm text-soft">{!k ? 'Pilih minimal satu kategori.' : total < n ? `Bank baru punya ${total} soal untuk pilihan ini.` : ''}</p>
      {k && (
        <div className="mt-2 grid grid-cols-2 gap-3">
          <Link to="/paket" search={{ k, n, mode: 'latihan' }} className="btn min-h-12">Latihan santai</Link>
          <Link to="/paket" search={{ k, n, mode: 'cat' }} className="btn btn-primary min-h-12">Mulai CAT</Link>
        </div>
      )}
    </section>
  )
}

function Home() {
  const st = useStats()
  const latest = index[0]!
  const stats = [
    ['Hari menuju SKD', st.days ?? '–'],
    ['Soal di bank', index.reduce((a, p) => a + p.count, 0)],
    ['Sesi selesai', st.sessions],
    ['Rata-rata skor', `${st.pct()}%`],
  ]
  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[2rem] p-6 text-[#052e16] sm:p-10" style={{ background: 'linear-gradient(120deg,#bbf7d0,#86efac 55%,#a7f3d0)' }}>
        <div aria-hidden="true" className="absolute -top-16 -right-10 size-64 rounded-full border-[36px] border-white/40" />
        <div aria-hidden="true" className="absolute right-32 -bottom-20 size-40 rounded-full bg-white/40" />
        <div className="relative max-w-xl">
          <h1 className="text-3xl leading-tight font-extrabold sm:text-5xl">Lolos SKD dimulai dari latihan hari ini</h1>
          <p className="mt-3 text-[#14532d]">Soal baru setiap hari, simulasi CAT, dan pembahasan rinci untuk tiap opsi.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/paket" search={{ d: latest.date, mode: 'cat' }} className="btn min-h-12 !border-[#052e16] !bg-[#052e16] !text-white">Kerjakan paket terbaru</Link>
            <a href="#latihan" className="btn min-h-12 !border-[#052e16]/30 !bg-white/60 text-[#052e16]">Pilih kategori</a>
          </div>
        </div>
      </section>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, v]) => (
          <li key={label} className="card !p-4"><p className="text-sm text-soft">{label}</p><p className="mt-1 text-3xl font-extrabold tabular-nums">{v}</p></li>
        ))}
      </ul>
      <div className="grid items-start gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Practice />
          <section className="card" aria-labelledby="harian">
            <h2 id="harian" className="text-lg font-bold">Paket harian</h2>
            <ul className="mt-2 divide-y divide-line">
              {index.map((p) => (
                <li key={p.date} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div><h3 className="font-semibold">{date(p.date)}</h3><p className="text-sm text-soft">{p.type === 'simulasi' ? 'Simulasi penuh, ' : ''}{p.count} soal</p></div>
                  <div className="flex gap-2">
                    <Link to="/paket" search={{ d: p.date, mode: 'latihan' }} className="btn">Latihan</Link>
                    <Link to="/paket" search={{ d: p.date, mode: 'cat' }} className="btn btn-primary">CAT</Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="card">
          <h2 className="text-lg font-bold">Penguasaan</h2>
          <ul className="mt-3 space-y-4">
            {SUBTESTS.map((s) => (
              <li key={s.k}>
                <p className="flex justify-between text-sm font-semibold"><span>{s.name}</span><span>{st.pct(s.k)}%</span></p>
                <div className="mt-1.5 h-2.5 rounded-full bg-tint" aria-hidden="true"><div className={`h-full rounded-full bg-linear-to-r ${s.color}`} style={{ width: `${st.pct(s.k)}%` }} /></div>
              </li>
            ))}
          </ul>
          <Link to="/progres" className="btn mt-5 w-full">Lihat progres lengkap</Link>
          <p className="mt-4 text-sm text-soft">Soal buatan AI, bukan soal resmi BKN. Periksa ulang fakta yang meragukan.</p>
        </aside>
      </div>
    </div>
  )
}
