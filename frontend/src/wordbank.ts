import { z } from 'zod'
import { addDays, setNote, setState, todayISO, uid } from './store'

// Each word or phrase is its own synced record inside `notes`, like notebook pages.
const prefix = 'wordbank:'
const entryPrefix = prefix + 'entry:'

export const WORD_KINDS = ['kata', 'frasa'] as const
export type WordKind = typeof WORD_KINDS[number]

const entrySchema = z.object({
  text: z.string().min(1).max(200),
  kind: z.enum(WORD_KINDS),
  meaning: z.string().max(1000),
  example: z.string().max(2000),
  source: z.string().max(200),
  date: z.iso.date(),
  learned: z.boolean(),
})

export type WordEntry = z.infer<typeof entrySchema> & { id: string }
export type WordDraft = Omit<WordEntry, 'id' | 'date' | 'learned'>

export function isWordbankKey(key: string) { return key.startsWith(prefix) }

/** A multi-word entry counts as a phrase unless the user chooses otherwise. */
export function guessKind(text: string): WordKind { return /\s/.test(text.trim()) ? 'frasa' : 'kata' }

const normal = (text: string) => text.trim().replace(/\s+/g, ' ').toLocaleLowerCase()

export function wordEntries(notes: Record<string, string>): WordEntry[] {
  return Object.entries(notes).flatMap(([key, value]) => {
    if (!key.startsWith(entryPrefix)) return []
    try {
      const parsed = entrySchema.safeParse(JSON.parse(value))
      return parsed.success ? [{ id: key.slice(entryPrefix.length), ...parsed.data }] : []
    } catch { return [] }
  }).sort((a, b) => b.date.localeCompare(a.date) || a.text.localeCompare(b.text, 'id'))
}

export function findDuplicate(entries: WordEntry[], text: string, exceptId?: string) {
  const t = normal(text)
  return entries.find((entry) => entry.id !== exceptId && normal(entry.text) === t)
}

export function saveWord({ id, ...entry }: WordEntry) {
  setNote(entryPrefix + id, JSON.stringify({ ...entry, text: entry.text.trim().replace(/\s+/g, ' ') }))
}

export function addWord(draft: WordDraft, date = todayISO()) {
  const entry: WordEntry = { ...draft, id: uid(), date, learned: false }
  saveWord(entry)
  return entry.id
}

export function deleteWord(id: string) {
  setState((state) => {
    const notes = { ...state.notes }
    delete notes[entryPrefix + id]
    return { ...state, notes }
  })
}

/** Monday of the ISO week that contains `date` (YYYY-MM-DD). */
function weekStart(date: string) {
  const day = new Date(date + 'T00:00:00Z').getUTCDay()
  return addDays(date, -((day + 6) % 7))
}

export function wordStats(entries: WordEntry[], today = todayISO()) {
  const thisWeek = weekStart(today)
  const weeks = Array.from({ length: 8 }, (_, i) => addDays(thisWeek, (i - 7) * 7))
  const perWeek = weeks.map((start) => {
    const end = addDays(start, 7)
    const inWeek = entries.filter((e) => e.date >= start && e.date < end)
    return { start, kata: inWeek.filter((e) => e.kind === 'kata').length, frasa: inWeek.filter((e) => e.kind === 'frasa').length }
  })
  // Consecutive days, ending today or yesterday, on which at least one entry was added.
  const days = new Set(entries.map((e) => e.date))
  let streak = 0
  let cursor = days.has(today) ? today : addDays(today, -1)
  while (days.has(cursor)) { streak++; cursor = addDays(cursor, -1) }
  const sources = new Map<string, number>()
  for (const e of entries) {
    const s = e.source.trim()
    if (s) sources.set(s, (sources.get(s) ?? 0) + 1)
  }
  return {
    total: entries.length,
    kata: entries.filter((e) => e.kind === 'kata').length,
    frasa: entries.filter((e) => e.kind === 'frasa').length,
    learned: entries.filter((e) => e.learned).length,
    today: entries.filter((e) => e.date === today).length,
    thisWeek: entries.filter((e) => e.date >= thisWeek).length,
    streak,
    perWeek,
    topSources: [...sources].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'id')).slice(0, 5),
  }
}
