import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import index from '../../public/data/index.json'

export const Route = createFileRoute('/')({ component: Home })

const fmt = (d: string) => new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(d))

const SUBTESTS = ['TWK', 'TIU', 'TKP'] as const

function Practice() {
  const [picked, setPicked] = useState<string[]>([...SUBTESTS])
  const [n, setN] = useState(20)
  const k = SUBTESTS.filter((s) => picked.includes(s)).join('-')
  const total = index.reduce((a, p) => a + SUBTESTS.reduce((b, s) => b + (picked.includes(s) ? p.by[s] : 0), 0), 0)
  return (
    <section className="card mt-4" aria-labelledby="bebas">
      <h2 id="bebas" className="font-semibold">Latihan per kategori</h2>
      <fieldset className="mt-2">
        <legend className="text-sm text-slate-600 dark:text-slate-400">Pilih satu atau campur</legend>
        <div className="mt-1 flex flex-wrap gap-2">
          {SUBTESTS.map((s) => (
            <label key={s} className={`btn cursor-pointer gap-2 ${picked.includes(s) ? '!border-indigo-600' : ''}`}>
              <input type="checkbox" checked={picked.includes(s)} onChange={() => setPicked((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]))} />
              {s} ({index.reduce((a, p) => a + p.by[s], 0)})
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-3 flex items-center gap-2">Jumlah soal
        <select className="btn" value={n} onChange={(e) => setN(Number(e.target.value))}>
          {[10, 20, 30, 50, 110].map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </label>
      <p role="status" className="mt-2 text-sm">{!k ? 'Pilih minimal satu kategori.' : total < n ? `Bank baru punya ${total} soal untuk pilihan ini.` : ''}</p>
      {k && (
        <div className="mt-3 flex gap-2">
          <Link to="/paket" search={{ k, n, mode: 'latihan' }} className="btn">Latihan</Link>
          <Link to="/paket" search={{ k, n, mode: 'cat' }} className="btn btn-primary">Mode CAT</Link>
        </div>
      )}
    </section>
  )
}

function Home() {
  return (
    <>
      <h1 className="text-2xl font-bold">Bank soal SKD harian</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">Soal latihan buatan AI, bukan soal resmi BKN. Periksa ulang fakta yang meragukan.</p>
      <Practice />
      <ul className="mt-4 space-y-3">
        {index.map((p, i) => (
          <li key={p.date} className={`card ${i === 0 ? 'border-indigo-500 dark:border-indigo-500' : ''}`}>
            <h2 className="font-semibold">{fmt(p.date)}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">{p.type === 'simulasi' ? 'Simulasi penuh' : 'Latihan harian'} · {p.count} soal</p>
            <div className="mt-3 flex gap-2">
              <Link to="/paket" search={{ d: p.date, mode: 'latihan' }} className="btn">Latihan</Link>
              <Link to="/paket" search={{ d: p.date, mode: 'cat' }} className="btn btn-primary">Mode CAT</Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
