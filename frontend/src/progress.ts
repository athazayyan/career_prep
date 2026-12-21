import type { AppState } from './store'
import { LC_TOPICS } from './data/leetcode'
import { ieltsOverall } from './data/ielts'

export const LC_ALL = LC_TOPICS.flatMap((t) => t.problems)

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length)

export function lastAccuracy(s: AppState, bank: string): number | null {
  const as = s.attempts.filter((a) => a.bank === bank)
  if (!as.length) return null
  const last3 = as.slice(-3)
  return avg(last3.map((a) => a.score / a.total))
}

export function latestIelts(s: AppState): number | null {
  const full = s.ieltsScores.filter((x) => x.listening != null && x.reading != null && x.writing != null && x.speaking != null)
  if (!full.length) return null
  const l = [...full].sort((a, b) => a.date.localeCompare(b.date))[full.length - 1]
  return ieltsOverall(l.listening!, l.reading!, l.writing!, l.speaking!)
}

/** Weak topics across every bank: accuracy < 70% with at least 3 answered questions. */
export function weakTopics(s: AppState, limit = 8) {
  const m: Record<string, [number, number]> = {}
  for (const a of s.attempts) for (const [t, [c, n]] of Object.entries(a.perTopic)) {
    const k = `${a.bank} · ${t}`
    const cur = m[k] ?? [0, 0]
    m[k] = [cur[0] + c, cur[1] + n]
  }
  return Object.entries(m)
    .filter(([, [, n]]) => n >= 3)
    .map(([k, [c, n]]) => ({ label: k, value: (c / n) * 100, sub: `${c}/${n}` }))
    .filter((x) => x.value < 70)
    .sort((a, b) => a.value - b.value)
    .slice(0, limit)
}
