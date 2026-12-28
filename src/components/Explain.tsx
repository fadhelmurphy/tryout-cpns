import type { Key, Question } from '../lib/types'

export default function Explain({ q, chosen }: { q: Question; chosen?: Key }) {
  const e = q.explanation
  const report = `https://github.com/fadhelmurphy/tryout-cpns/issues/new?title=${encodeURIComponent(`Koreksi soal ${q.id}`)}`
  return (
    <section aria-label="Pembahasan" className="mt-4 space-y-3 border-t border-line pt-4">
      <p className="font-semibold">Jawabanmu: {chosen ?? 'kosong'} · Kunci: {q.answer}</p>
      <div><h3 className="font-semibold">Konsep</h3><p>{e.concept}</p></div>
      <div><h3 className="font-semibold">Langkah</h3><ol className="list-decimal pl-5">{e.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>
      <div><h3 className="font-semibold">Tiap opsi</h3><ul className="space-y-1">{q.options.map((o) => <li key={o.key}><b>{o.key} ({o.score} poin).</b> {e.perOption[o.key]}</li>)}</ul></div>
      <div><h3 className="font-semibold">Cara cepat</h3><p>{e.shortcut}</p></div>
      <div><h3 className="font-semibold">Jebakan</h3><p>{e.trap}</p></div>
      {q.ref && <div><h3 className="font-semibold">Dasar</h3><p>{q.ref}</p></div>}
      {q.sumber && <div><h3 className="font-semibold">Sumber pola</h3><p>{q.sumber}</p></div>}
      <a href={report} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline">Laporkan soal ini</a>
    </section>
  )
}
