import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import index from '../../public/data/index.json'
import Countdown from '../components/Countdown'
import { THRESHOLD } from '../lib/score'

export const Route = createFileRoute('/')({ component: Home })

const part = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('id-ID', { ...o, timeZone: 'UTC' }).format(new Date(d))
const SUBTESTS = [
  { k: 'TWK', name: 'Wawasan kebangsaan' },
  { k: 'TIU', name: 'Intelegensia umum' },
  { k: 'TKP', name: 'Karakteristik pribadi' },
] as const

function Practice() {
  const [picked, setPicked] = useState<string[]>(SUBTESTS.map((s) => s.k))
  const [n, setN] = useState(20)
  const k = SUBTESTS.map((s) => s.k).filter((s) => picked.includes(s)).join('-')
  const count = (s: 'TWK' | 'TIU' | 'TKP') => index.reduce((a, p) => a + p.by[s], 0)
  const total = SUBTESTS.reduce((a, s) => a + (picked.includes(s.k) ? count(s.k) : 0), 0)
  return (
    <section className="mt-10" aria-labelledby="bebas">
      <h2 id="bebas" className="text-xl font-bold">Mau latihan apa?</h2>
      <fieldset className="mt-3 space-y-2">
        <legend className="sr-only">Kategori, boleh lebih dari satu</legend>
        {SUBTESTS.map((s) => {
          const on = picked.includes(s.k)
          return (
            <label key={s.k} className={`opt has-focus-visible:outline-3 has-focus-visible:outline-ljk ${on ? '!border-ink' : ''}`}>
              <input type="checkbox" className="sr-only" checked={on} onChange={() => setPicked((p) => (on ? p.filter((x) => x !== s.k) : [...p, s.k]))} />
              <span aria-hidden="true" className={`bubble ${on ? 'bubble-filled' : ''}`}>{on ? '✓' : ''}</span>
              <span className="flex-1"><b className="font-display text-lg">{s.k}</b> <span className="text-sm text-soft">{s.name}</span>
                <span className="block text-sm text-soft">{count(s.k)} soal, ambang {THRESHOLD[s.k]}</span></span>
            </label>
          )
        })}
      </fieldset>
      <fieldset className="mt-4">
        <legend className="font-semibold">Jumlah soal</legend>
        <div className="mt-2 flex gap-2">
          {[10, 20, 30, 50, 110].map((x) => (
            <label key={x} className="cursor-pointer">
              <input type="radio" name="n" className="peer sr-only" checked={n === x} onChange={() => setN(x)} />
              <span className="grid size-12 place-items-center rounded-full border-2 border-ljk font-bold text-ljk peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-3 peer-focus-visible:outline-ljk">{x}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p role="status" className="mt-2 min-h-5 text-sm text-soft">{!k ? 'Pilih minimal satu kategori.' : total < n ? `Bank baru punya ${total} soal untuk pilihan ini.` : ''}</p>
      {k && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Link to="/paket" search={{ k, n, mode: 'latihan' }} className="btn min-h-13">Latihan santai</Link>
          <Link to="/paket" search={{ k, n, mode: 'cat' }} className="btn btn-primary min-h-13">Mode CAT</Link>
        </div>
      )}
    </section>
  )
}

function Home() {
  return (
    <>
      <Countdown />
      <Practice />
      <section className="mt-10" aria-labelledby="harian">
        <h2 id="harian" className="text-xl font-bold">Paket per tanggal</h2>
        <ul className="mt-2 divide-y-2 divide-line border-y-2 border-line">
          {index.map((p) => (
            <li key={p.date} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
              <p className="w-14 text-center leading-none"><span className="font-display block text-4xl font-extrabold">{part(p.date, { day: 'numeric' })}</span><span className="text-sm text-soft">{part(p.date, { month: 'short' })}</span></p>
              <div className="flex-1">
                <h3 className="font-semibold">{part(p.date, { weekday: 'long' })}</h3>
                <p className="text-sm text-soft">{p.type === 'simulasi' ? 'Simulasi penuh, ' : ''}{p.count} soal</p>
              </div>
              <div className="flex gap-2">
                <Link to="/paket" search={{ d: p.date, mode: 'latihan' }} className="btn">Latihan</Link>
                <Link to="/paket" search={{ d: p.date, mode: 'cat' }} className="btn btn-primary">CAT</Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-6 text-sm text-soft">Soal latihan buatan AI, bukan soal resmi BKN. Periksa ulang fakta yang meragukan.</p>
    </>
  )
}
