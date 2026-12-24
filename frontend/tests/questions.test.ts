import { describe, expect, it } from 'vitest'
import { ALL_PRACTICE, BANKS } from '../src/data/banks'
import { PROGRAMS, programQuestionCount } from '../src/data/programs'

describe('practice question banks', () => {
  it('has unique ids and a valid, unambiguous answer for every question', () => {
    const all = BANKS.flatMap((b) => b.pool)
    const byId = new Map<string, string>()
    for (const q of all) {
      const seen = byId.get(q.id)
      if (seen) expect(seen, `duplicate id ${q.id}`).toBe(q.prompt)
      byId.set(q.id, q.prompt)
      expect(q.options.length, q.id).toBeGreaterThanOrEqual(3)
      expect(q.options.length, q.id).toBeLessThanOrEqual(5)
      expect(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, q.id).toBe(true)
      expect(new Set(q.options.map((o) => o.trim().toLowerCase())).size, `duplicate options in ${q.id}`).toBe(q.options.length)
      expect(q.explanation.trim().length, q.id).toBeGreaterThan(10)
    }
  })

  it('gives every program packages that exist and enough questions to practise', () => {
    const ids = new Set(BANKS.map((b) => b.id))
    for (const p of PROGRAMS) {
      for (const pkg of p.packages) expect(ids.has(pkg), `${p.id} → ${pkg}`).toBe(true)
      expect(programQuestionCount(p), p.id).toBeGreaterThanOrEqual(50)
    }
    for (const b of BANKS) expect(b.count, b.id).toBeLessThanOrEqual(b.pool.length)
    expect(ALL_PRACTICE.length).toBeGreaterThan(300)
  })
})
