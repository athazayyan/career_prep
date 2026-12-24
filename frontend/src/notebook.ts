import { z } from 'zod'
import { setNote, setState, todayISO, uid } from './store'

// Keep each part of a note in its own synced record so edits to text and ink are independent.
const prefix = 'notebook:'
const pagePrefix = prefix + 'page:'
const categoryPrefix = prefix + 'category:'
const inkPrefix = (id: string) => prefix + 'ink:' + id + ':'
const textKey = (id: string) => prefix + 'text:' + id
// Canvas notes (Excalidraw): one record per element, so each record stays under the sync limit
// and two devices editing different parts of a page merge cleanly.
const elPrefix = (id: string) => prefix + 'el:' + id + ':'
const canvasKey = (id: string) => prefix + 'canvas:' + id
/** The sync server accepts note records up to 20 000 characters. */
export const MAX_RECORD = 19_000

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
  removeNoteRecords((key) => key === pagePrefix + id || key === textKey(id) || key.startsWith(inkPrefix(id)) || key.startsWith(elPrefix(id)) || key === canvasKey(id))
}

/* ------------------------------------------------------------------ */
/* Canvas                                                               */
/* ------------------------------------------------------------------ */

/** The parts of an Excalidraw element this module reads; the rest is stored as-is. */
export interface CanvasElement { id: string; type: string; version: number; isDeleted?: boolean; index?: string | null; text?: string; points?: number[][]; pressures?: number[]; [k: string]: unknown }

export const hasCanvas = (notes: Record<string, string>, id: string) => canvasKey(id) in notes

export function canvasElements(notes: Record<string, string>, id: string): CanvasElement[] {
  const start = elPrefix(id)
  const out: CanvasElement[] = []
  for (const [key, value] of Object.entries(notes)) {
    if (!key.startsWith(start)) continue
    try {
      const el = JSON.parse(value) as CanvasElement
      if (el && typeof el.id === 'string' && typeof el.type === 'string') out.push(el)
    } catch { /* skip a broken record */ }
  }
  return out.sort((a, b) => String(a.index ?? '').localeCompare(String(b.index ?? '')) || a.id.localeCompare(b.id))
}

const round = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d

/** JSON for one element, rounded and, for very long pen strokes, thinned until it fits one sync record. */
export function compactElement(el: CanvasElement): string {
  let points = el.points?.map(([x, y]) => [round(x, 1), round(y, 1)])
  let pressures = el.pressures?.map((p) => round(p, 2))
  let json = JSON.stringify({ ...el, ...(points ? { points } : {}), ...(pressures ? { pressures } : {}) })
  while (json.length > MAX_RECORD && points && points.length > 4) {
    const keep = (_: unknown, i: number, a: unknown[]) => i % 2 === 0 || i === a.length - 1
    points = points.filter(keep)
    pressures = pressures?.filter(keep)
    json = JSON.stringify({ ...el, points, ...(pressures ? { pressures } : {}) })
  }
  if (json.length > MAX_RECORD && typeof el.text === 'string') {
    const cut = el.text.slice(0, MAX_RECORD - (json.length - el.text.length) - 100)
    json = JSON.stringify({ ...el, text: cut, originalText: cut })
  }
  return json
}

/** Write changed elements and remove deleted ones in one state update. */
export function saveCanvas(id: string, upserts: CanvasElement[], removed: string[]) {
  if (!upserts.length && !removed.length) return
  setState((state) => {
    const notes = { ...state.notes, [canvasKey(id)]: '1' }
    for (const el of upserts) notes[elPrefix(id) + el.id] = compactElement(el)
    for (const r of removed) delete notes[elPrefix(id) + r]
    return { ...state, notes }
  })
}

/** Text written on the canvas, for search. Older notes still have their plain text. */
export function noteSearchText(notes: Record<string, string>, id: string) {
  return [noteText(notes, id), ...canvasElements(notes, id).filter((e) => e.type === 'text' && !e.isDeleted).map((e) => String(e.text ?? ''))].join(' ')
}
