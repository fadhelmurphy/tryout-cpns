import type { Answers, Subtest } from './types'
export type Result = {
  date: string; at: number; mode: 'latihan' | 'cat' | 'ulang'
  s: Record<Exclude<Subtest, 'SKB'>, { got: number; max: number }> & { SKB?: { got: number; max: number } }; topics: Record<string, [number, number]>; wrong: string[]
}
export type Session = { answers: Answers; flags: string[]; index: number; deadline: number; ids?: string[] }
export function load<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? '') as T } catch { return fallback }
}
export function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* penyimpanan penuh/diblokir */ }
}
export function drop(key: string) {
  try { localStorage.removeItem(key) } catch { /* abaikan */ }
}
const isNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
export function isResult(r: any): r is Result {
  return !!r && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && isNum(r.at) && ['latihan', 'cat', 'ulang'].includes(r.mode) &&
    ['TWK', 'TIU', 'TKP'].every((k) => isNum(r.s?.[k]?.got) && isNum(r.s?.[k]?.max)) &&
    (r.s.SKB === undefined || (isNum(r.s.SKB.got) && isNum(r.s.SKB.max))) &&
    !!r.topics && Object.values(r.topics).every((t) => Array.isArray(t) && isNum(t[0]) && isNum(t[1])) &&
    Array.isArray(r.wrong) && r.wrong.every((w: unknown) => typeof w === 'string')
}
export const history = () => { const h = load<unknown>('history', []); return Array.isArray(h) ? h.filter(isResult) : [] }
