import { Link, createFileRoute } from '@tanstack/react-router'
import index from '../../public/data/index.json'

export const Route = createFileRoute('/')({ component: Home })

const fmt = (d: string) => new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(d))

function Home() {
  return (
    <>
      <h1 className="text-2xl font-bold">Bank soal SKD harian</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">Soal latihan buatan AI, bukan soal resmi BKN. Periksa ulang fakta yang meragukan.</p>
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
