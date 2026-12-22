import { z } from 'zod'
import { setNote, setState, todayISO, uid } from './store'

// Keep each part of a note in its own synced record so edits to text and ink are independent.
const prefix = 'notebook:'
const pagePrefix = prefix + 'page:'
const categoryPrefix = prefix + 'category:'
const inkPrefix = (id: string) => prefix + 'ink:' + id + ':'
const textKey = (id: string) => prefix + 'text:' + id

const pageSchema = z.object({ title: z.string(), date: z.iso.date(), category: z.string() })
const colors = ['graphite', 'blue', 'red'] as const
export const PEN_COLORS = colors
export type PenColor = typeof colors[number]
export const PAPER_WIDTH = 800
export const PAPER_HEIGHT = 600
export const MAX_POINTS = 1600
const pointSchema = z.tuple([z.int().min(0).max(PAPER_WIDTH), z.int().min(0).max(PAPER_HEIGHT), z.int().min(1).max(10)])
const strokeSchema = z.object({ tool: z.enum([...colors, 'eraser']), points: z.array(pointSchema).min(1).max(MAX_POINTS) })

export type InkPoint = z.infer<typeof pointSchema>
export type Stroke = z.infer<typeof strokeSchema>
export type NotePage = z.infer<typeof pageSchema> & { id: string }

export function isNotebookKey(key: string) { return key.startsWith(prefix) }

function records<T>(notes: Record<string, string>, start: string, schema: z.ZodType<T>) {
  return Object.entries(notes).flatMap(([key, value]) => {
    if (!key.startsWith(start)) return []
    try {
      const parsed = schema.safeParse(JSON.parse(value))
      return parsed.success ? [{ id: key.slice(start.length), value: parsed.data }] : []
    } catch { return [] }
  })
}

export function notebookPages(notes: Record<string, string>): NotePage[] {
  return records(notes, pagePrefix, pageSchema)
    .map(({ id, value }) => ({ id, ...value }))
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function notebookCategories(notes: Record<string, string>) {
  return records(notes, categoryPrefix, z.string()).sort((a, b) => a.value.localeCompare(b.value, 'id'))
}

export function notebookStrokes(notes: Record<string, string>, id: string) {
  return records(notes, inkPrefix(id), strokeSchema).sort((a, b) => a.id.localeCompare(b.id))
}

export function noteRoute(id: string) { return '/notes?id=' + encodeURIComponent(id) }
export function noteText(notes: Record<string, string>, id: string) { return notes[textKey(id)] ?? '' }
export function saveNoteText(id: string, body: string) { setNote(textKey(id), body) }

export function createNote(category: string) {
  const page: NotePage = { id: uid(), title: '', date: todayISO(), category }
  saveNotePage(page)
  return page.id
}

export function saveNotePage({ id, ...page }: NotePage) { setNote(pagePrefix + id, JSON.stringify(page)) }

export function createCategory(name: string) {
  const id = uid()
  setNote(categoryPrefix + id, JSON.stringify(name))
  return id
}

export function saveStroke(noteId: string, stroke: Stroke) {
  const strokeId = Date.now().toString(36).padStart(10, '0') + '-' + uid()
  setNote(inkPrefix(noteId) + strokeId, JSON.stringify(stroke))
}

function removeNoteRecords(matches: (key: string) => boolean) {
  setState((state) => ({ ...state, notes: Object.fromEntries(Object.entries(state.notes).filter(([key]) => !matches(key))) }))
}

export function undoStroke(noteId: string, strokeId: string) {
  removeNoteRecords((key) => key === inkPrefix(noteId) + strokeId)
}

export function deleteNote(id: string) {
  removeNoteRecords((key) => key === pagePrefix + id || key === textKey(id) || key.startsWith(inkPrefix(id)))
}
