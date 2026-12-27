import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { history, isResult, save, type Result } from '../lib/store'

export const Route = createFileRoute('/progres')({ component: Progress })

const pct = (r: Result) => {
  const v = Object.values(r.s)
  const max = v.reduce((a, b) => a + b.max, 0)
  return max ? Math.round((v.reduce((a, b) => a + b.got, 0) / max) * 100) : 0
}

function Progress() {
  const [items, setItems] = useState<Result[]>([])
  const [msg, setMsg] = useState('')
  useEffect(() => setItems(history()), [])
  const topics: Record<string, [number, number]> = {}
  for (const r of items) for (const [k, [g, m]] of Object.entries(r.topics)) { const t = (topics[k] ??= [0, 0]); t[0] += g; t[1] += m }
  const weak = Object.entries(topics).filter(([, [, m]]) => m).map(([k, [g, m]]) => [k, Math.round((g / m) * 100)] as const).sort((a, b) => a[1] - b[1]).slice(0, 6)
  const recent = items.filter((r) => r.mode !== 'ulang').slice(-30)

  function exportData() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(items)], { type: 'application/json' }))
    a.download = 'progres-skd.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }
  async function importData(file?: File) {
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (file.size > 2e6 || !Array.isArray(data) || !data.every(isResult)) throw new Error()
      const merged = [...new Map([...items, ...data].map((r) => [r.at, r])).values()].sort((a, b) => a.at - b.at).slice(-500)
      save('history', merged); setItems(merged); setMsg('Progres diimpor.')
    } catch { setMsg('File tidak valid.') }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Progres</h1>
      <p className="text-soft">Tersimpan di browser ini saja.</p>
      <section className="card mt-4">
        <h2 className="font-semibold">Skor 30 sesi terakhir (%)</h2>
        {recent.length ? (
          <div className="mt-3 flex h-32 items-end gap-1" role="img" aria-label={`Skor: ${recent.map((r) => `${r.date} ${pct(r)} persen`).join(', ')}`}>
            {recent.map((r) => <div key={r.at} title={`${r.date}: ${pct(r)}%`} className="max-w-6 flex-1 rounded-t bg-brand" style={{ height: `${pct(r)}%` }} />)}
          </div>
        ) : <p>Belum ada sesi.</p>}
      </section>
      <section className="card mt-3">
        <h2 className="font-semibold">Topik terlemah</h2>
        {weak.length ? <ul>{weak.map(([k, v]) => <li key={k}>{k}: {v}%</li>)}</ul> : <p>Belum ada data.</p>}
      </section>
      <section className="card mt-3">
        <h2 className="font-semibold">Riwayat</h2>
        <ul className="space-y-2">{items.slice(-15).reverse().map((r) => (
          <li key={r.at} className="flex flex-wrap items-center justify-between gap-2">
            <span>{r.date} · {r.mode} · {pct(r)}%</span>
            {r.mode !== 'ulang' && r.wrong.length > 0 && <Link to="/paket" search={{ mode: 'ulang', r: r.at }} className="btn">Ulang soal salah</Link>}
          </li>
        ))}</ul>
      </section>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={exportData}>Ekspor</button>
        <label className="btn focus-within:outline-2">Impor<input type="file" accept="application/json" className="sr-only" onChange={(e) => importData(e.target.files?.[0])} /></label>
      </div>
      <p role="status" className="mt-2">{msg}</p>
    </div>
  )
}
