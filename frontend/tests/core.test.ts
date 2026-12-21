import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { addDays, defaultState, getState, migrate, replaceState, reviewSrs, todayISO } from '../src/store'
import { elapsedMs, timer } from '../src/timer'
import { applyRows, diff } from '../src/sync'
import { ieltsOverall } from '../src/data/ielts'
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-21T18:00:00Z')); replaceState(defaultState()); timer.reset() })
afterEach(() => vi.useRealTimers())
describe('learning state and persistence', () => {
  it('uses the Jakarta calendar and handles year boundaries', () => {
    expect(todayISO()).toBe('2026-12-22')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31')
  })
  it('keeps timer elapsed time accurate through pauses and large clock jumps', () => {
    timer.start(); vi.advanceTimersByTime(30_000); timer.pause()
    vi.advanceTimersByTime(60_000); expect(elapsedMs()).toBe(30_000)
    timer.start(); vi.advanceTimersByTime(90_000)
    expect(timer.finish()).toBe(2)
    expect(getState().sessions).toHaveLength(1)
    expect(getState().sessions[0].minutes).toBe(2)
    expect(elapsedMs()).toBe(0)
  })
  it('schedules repeated SRS reviews and resets after a lapse', () => {
    reviewSrs('vocab:1', 2); expect(getState().srs['vocab:1']).toMatchObject({ interval: 2, reps: 1 })
    reviewSrs('vocab:1', 2); expect(getState().srs['vocab:1']).toMatchObject({ interval: 6, reps: 2 })
    reviewSrs('vocab:1', 0); expect(getState().srs['vocab:1']).toMatchObject({ interval: 1, reps: 0, lapses: 1 })
  })
  it('applies remote deletion without modifying unrelated notes', () => {
    const previous = { ...defaultState(), notes: { a: 'Keep', b: 'Remove' } }
    const next = applyRows(previous, [{ ns: 'notes', key: 'b', value: null, deleted: true }])
    expect(next.notes).toEqual({ a: 'Keep' }); expect(previous.notes.b).toBe('Remove')
    expect(diff(previous, next).filter((op) => op.ns === 'notes')).toEqual([{ ns: 'notes', key: 'b', value: null, deleted: true }])
  })
  it('migrates old snapshots while retaining notes, drafts and incorrect question ids', () => {
    const s = migrate({ version: 1, notes: { quick: 'Original note' }, texts: { essay: 'Original draft' }, attempts: [{ id: 'a', wrongIds: ['q1'] }] })
    expect(s.notes.quick).toBe('Original note'); expect(s.texts.essay).toBe('Original draft'); expect(s.attempts[0].wrongIds).toEqual(['q1'])
  })
  it('rounds the IELTS overall band to the nearest half band', () => {
    expect(ieltsOverall(6, 6, 6.5, 6.5)).toBe(6.5)
    expect(ieltsOverall(6.5, 6.5, 7, 7)).toBe(7)
  })
})
