import { useEffect, useState } from 'react'

const START = Date.parse('2027-02-02T00:00:00+07:00')

// Sisa hari ditulis seperti mengisi nomor peserta di LJK
export default function Countdown() {
  const [days, setDays] = useState<number>()
  useEffect(() => setDays(Math.max(0, Math.ceil((START - Date.now()) / 864e5))), [])
  const digits = days === undefined ? [undefined, undefined] : [...String(days).padStart(2, '0')].map(Number)
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="font-display text-7xl leading-none font-extrabold tabular-nums">{days ?? '··'}</p>
        <h1 className="mt-2 max-w-48 text-2xl leading-tight font-bold">{days === 0 ? 'Masa SKD sudah mulai' : 'hari lagi menuju SKD'}</h1>
        <p className="mt-1 text-sm text-soft">2–21 Februari 2027</p>
      </div>
      <div className="flex gap-1.5" aria-hidden="true">
        {digits.map((d, i) => (
          <div key={i} className="flex flex-col gap-0.5">
            {Array.from({ length: 10 }, (_, v) => (
              <span key={v} className={`grid size-4.5 place-items-center rounded-full border text-[10px] ${v === d ? 'border-ink bg-ink text-paper' : 'border-ljk text-ljk'}`}>{v}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
