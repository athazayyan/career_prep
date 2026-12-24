import type { Question } from './types'

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const FIXED_ORDER = /^(TRUE|FALSE|NOT GIVEN|YES|NO)$/i

/** Shuffle answer options so the key position cannot be memorised.
    Remaps the answer index and any "opsi X" letter references in the explanation. */
export function shuffleOptions(q: Question): Question {
  if (q.fixedOrder || q.options.some((o) => FIXED_ORDER.test(o.trim()))) return q
  const perm = shuffle(q.options.map((_, i) => i)) // perm[newIdx] = oldIdx
  const L = 'ABCDE'
  const explanation = q.explanation.replace(/\b([Oo]psi) ([A-E])\b/g, (_, w: string, l: string) => {
    const n = perm.indexOf(L.indexOf(l))
    return n >= 0 ? `${w} ${L[n]}` : `${w} ${l}`
  })
  return { ...q, options: perm.map((i) => q.options[i]), answer: perm.indexOf(q.answer), explanation }
}
