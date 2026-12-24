import type { Difficulty, Question } from '../types'

/*
  Shared helpers for generated practice questions. Every generator uses a fixed seed,
  so questions and their ids are identical on every load (wrong-answer history stays valid).
  Answers are computed, not typed by hand.
*/

export type R = () => number
export function seeded(seed: number): R {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const int = (r: R, a: number, b: number) => a + Math.floor(r() * (b - a + 1))
export const pick = <T,>(r: R, xs: readonly T[]) => xs[Math.floor(r() * xs.length)]
export const shuffled = <T,>(r: R, xs: readonly T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
export const n = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 2 })
export const rp = (v: number) => `Rp${n(v)}`
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
export const pad = (i: number) => String(i + 1).padStart(2, '0')
export const cap = (t: string) => t[0].toUpperCase() + t.slice(1)
export const hours = (h: number) => `${n(h)} jam${h % 1 ? ` = ${jamMenitOf(h)}` : ''}`
export function jamMenitOf(h: number) { const j = Math.floor(h), m = Math.round((h - j) * 60); return m ? `${j} jam ${m} menit` : `${j} jam` }

/** Four options: the answer and three distinct distractors, the answer at a seeded position. */
export function opts(r: R, answer: string, pool: string[]): { options: string[]; answer: number } {
  const ds = [...new Set(pool.filter((d) => d !== answer))].slice(0, 3)
  if (ds.length < 3) throw new Error(`Not enough distractors for ${answer}`)
  const at = int(r, 0, 3)
  const options = [...ds]
  options.splice(at, 0, answer)
  return { options, answer: at }
}
/** Numeric distractors close to the answer, the kind a hurried mistake produces. */
export function near(r: R, ans: number, step: number, extra: number[] = []) {
  const c = [...extra, ans + step, ans - step, ans + 2 * step, ans - 2 * step, ans * 2, ans + 3 * step].filter((v) => v > 0 && v !== ans && Number.isFinite(v))
  return shuffled(r, [...new Set(c.map((v) => Math.round(v * 100) / 100))])
}
export const make = (id: string, topic: string, difficulty: Difficulty, prompt: string, o: { options: string[]; answer: number }, explanation: string): Question =>
  ({ id, bank: 'tpd', topic, difficulty, prompt, options: o.options, answer: o.answer, explanation })

