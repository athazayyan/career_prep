import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { defaultState, getState, replaceState } from '../src/store'
import { addWord, deleteWord, examplesOf, findDuplicate, guessKind, isWordbankKey, saveWord, wordEntries, wordsByDay, wordStats } from '../src/wordbank'

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-24T05:00:00Z')); replaceState(defaultState()) })
afterEach(() => vi.useRealTimers())

const draft = (text: string, source = '') => ({ text, kind: guessKind(text), meaning: '', example: '', source })

describe('word bank', () => {
  it('guesses phrases from spaces and stores entries as synced note records', () => {
    expect(guessKind('mitigate')).toBe('kata')
    expect(guessKind(' take into account ')).toBe('frasa')
    const id = addWord({ ...draft('  take   into account '), meaning: 'mempertimbangkan' })
    const keys = Object.keys(getState().notes)
    expect(keys).toHaveLength(1)
    expect(isWordbankKey(keys[0])).toBe(true)
    const [entry] = wordEntries(getState().notes)
    expect(entry).toMatchObject({ id, text: 'take into account', kind: 'frasa', date: '2026-12-24', learned: false })
  })

  it('finds duplicates regardless of case and spacing, except the entry being edited', () => {
    const id = addWord(draft('Mitigate'))
    const entries = wordEntries(getState().notes)
    expect(findDuplicate(entries, ' mitigate ')?.id).toBe(id)
    expect(findDuplicate(entries, 'mitigate', id)).toBeUndefined()
  })

  it('updates, deletes and ignores malformed records', () => {
    const id = addWord(draft('robust'))
    replaceState({ ...getState(), notes: { ...getState().notes, 'wordbank:entry:bad': '{"text":""}', other: 'x' } })
    const [entry] = wordEntries(getState().notes)
    saveWord({ ...entry, learned: true })
    expect(wordEntries(getState().notes)).toEqual([{ ...entry, learned: true }])
    deleteWord(id)
    expect(wordEntries(getState().notes)).toEqual([])
    expect(getState().notes.other).toBe('x')
  })

  it('counts totals, this week, streak, weekly buckets and sources', () => {
    addWord(draft('albeit', 'IELTS Reading'), '2026-12-24')
    addWord(draft('in light of', 'IELTS Reading'), '2026-12-23')
    addWord(draft('ubiquitous', 'The Economist'), '2026-12-22')
    addWord(draft('hinder'), '2026-12-20')
    const entries = wordEntries(getState().notes)
    saveWord({ ...entries.find((e) => e.text === 'hinder')!, learned: true })
    const stats = wordStats(wordEntries(getState().notes), '2026-12-24')
    expect(stats).toMatchObject({ total: 4, kata: 3, frasa: 1, learned: 1, today: 1, thisWeek: 3, streak: 3 })
    expect(stats.perWeek).toHaveLength(8)
    expect(stats.perWeek.at(-1)).toEqual({ start: '2026-12-21', kata: 2, frasa: 1 })
    expect(stats.perWeek.at(-2)).toEqual({ start: '2026-12-14', kata: 1, frasa: 0 })
    expect(stats.topSources).toEqual([['IELTS Reading', 2], ['The Economist', 1]])
    expect(wordStats(wordEntries(getState().notes), '2026-12-25').streak).toBe(3)
    expect(wordStats(wordEntries(getState().notes), '2026-12-26').streak).toBe(0)
  })

  it('keeps many example sentences, reads older single-example records, and groups by day', () => {
    addWord({ ...draft('appalling'), examples: ['  The waste was appalling. ', '', 'An appalling result.'], synonyms: ['dreadful', 'shocking'] }, '2026-12-24')
    replaceState({ ...getState(), notes: { ...getState().notes, 'wordbank:entry:old': JSON.stringify({ text: 'boast', kind: 'kata', meaning: '', example: 'Who could boast of that?', source: '', date: '2026-12-23', learned: false }) } })
    const entries = wordEntries(getState().notes)
    const appalling = entries.find((e) => e.text === 'appalling')!
    expect(examplesOf(appalling)).toEqual(['The waste was appalling.', 'An appalling result.'])
    expect(appalling.example).toBe('The waste was appalling.')
    expect(appalling.synonyms).toEqual(['dreadful', 'shocking'])
    const boast = entries.find((e) => e.text === 'boast')!
    expect(examplesOf(boast)).toEqual(['Who could boast of that?'])
    expect(boast.synonyms).toBeUndefined()
    saveWord({ ...boast, examples: [...examplesOf(boast), 'He boasted about it.'] })
    expect(examplesOf(wordEntries(getState().notes).find((e) => e.text === 'boast')!)).toHaveLength(2)
    expect(wordsByDay(wordEntries(getState().notes)).map(([d, l]) => [d, l.length])).toEqual([['2026-12-24', 1], ['2026-12-23', 1]])
  })
})
