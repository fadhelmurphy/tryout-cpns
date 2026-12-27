import type { Answers, Pack, Question, Subtest } from './types'
export const THRESHOLD: Partial<Record<Subtest, number>> = { TWK: 65, TIU: 80, TKP: 166 }
export const points = (q: Question, a: Answers) => q.options.find((o) => o.key === a[q.id])?.score ?? 0
export function score(pack: Pack, a: Answers) {
  const s: Record<Subtest, { got: number; max: number }> = { TWK: { got: 0, max: 0 }, TIU: { got: 0, max: 0 }, TKP: { got: 0, max: 0 }, SKB: { got: 0, max: 0 } }
  const topics: Record<string, [number, number]> = {}
  for (const q of pack.questions) {
    const p = points(q, a)
    s[q.subtest].got += p
    s[q.subtest].max += 5
    const t = (topics[`${q.subtest} · ${q.topic}`] ??= [0, 0])
    t[0] += p
    t[1] += 5
  }
  const wrong = pack.questions.filter((q) => a[q.id] !== q.answer).map((q) => q.id)
  return { s, topics, wrong }
}
export const minutes = (count: number) => Math.max(1, Math.round((count * 100) / 110))
