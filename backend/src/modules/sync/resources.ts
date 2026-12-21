import { z } from 'zod'
import { fromDay, toDay } from '../../utils/dates.js'

/*
  One registry describes every piece of personal data:
  - `ns`    the slice name in the client's state / backup file (e.g. "tasks")
  - `path`  the REST collection under /api/v1 (e.g. "tasks")
  - `model` the Prisma delegate
  - `kind`  array (items carry their own `id`) or map (record key -> value)
  - `fields` typed columns; the same spec drives validation, row <-> JSON mapping and OpenAPI.
  Sync, CRUD routes, workspace snapshots and backup import/export are all built from this table,
  so a new field is added in one place (plus the Prisma schema).
*/

export type FieldType = 'str' | 'int' | 'float' | 'bool' | 'day' | 'ts' | 'json' | 'strArr'
export interface FieldSpec { t: FieldType; req?: boolean; col?: string; max?: number }

export interface ChildSpec {
  field: string // property on the value, e.g. "history"
  model: string // Prisma delegate, e.g. "applicationEvent"
  fk: string // foreign key column
  relation: string // relation name on the parent model
  fields: Record<string, FieldSpec>
  orderBy: string
}

export interface Resource {
  ns: string
  path: string
  model: string
  label: string
  kind: 'array' | 'map'
  pk: string // primary key column
  scalar?: { col: string; t: FieldType } // map whose value is a single column
  fields: Record<string, FieldSpec>
  children?: ChildSpec
  updateOnly?: boolean // rows are created by the seed (CareerPath priority)
}

const S = (max = 20_000, req = false): FieldSpec => ({ t: 'str', max, req })
const R = (t: FieldType): FieldSpec => ({ t, req: true })
const O = (t: FieldType): FieldSpec => ({ t })

export const RESOURCES: Resource[] = [
  { ns: 'deadlines', path: 'deadlines', model: 'deadline', label: 'Tenggat', kind: 'array', pk: 'id',
    fields: { label: S(300, true), date: R('day'), kind: S(20, true), pathwayId: S(40), note: S(2000) } },
  { ns: 'tasks', path: 'tasks', model: 'task', label: 'Tugas', kind: 'array', pk: 'id',
    fields: { title: S(500, true), date: R('day'), minutes: R('int'), track: S(40, true), priority: S(20, true), done: R('bool'), note: S(5000), order: O('int'), pathway: S(40) } },
  { ns: 'sessions', path: 'sessions', model: 'studySession', label: 'Sesi belajar', kind: 'array', pk: 'id',
    fields: { date: R('day'), minutes: R('int'), track: S(40, true), label: S(300) } },
  { ns: 'attempts', path: 'attempts', model: 'practiceAttempt', label: 'Percobaan latihan', kind: 'array', pk: 'id',
    fields: { bank: S(60, true), title: S(300, true), mode: S(20), status: S(20), startedAt: O('ts'), questionIds: O('strArr'), date: R('ts'), score: R('int'), total: R('int'), durationSec: R('int'), perTopic: R('json') },
    children: { field: 'answers', model: 'attemptAnswer', fk: 'attemptId', relation: 'answers', orderBy: 'position',
      fields: { questionId: S(120, true), optionId: S(140), correct: R('bool'), flagged: O('bool') } } },
  { ns: 'ieltsScores', path: 'ielts/scores', model: 'iELTSScore', label: 'Skor IELTS', kind: 'array', pk: 'id',
    fields: { date: R('day'), source: S(300, true), sourceType: S(20, true), listening: O('float'), reading: O('float'), writing: O('float'), speaking: O('float'), note: S(2000) } },
  { ns: 'bookmarks', path: 'bookmarks', model: 'learningBookmark', label: 'Bookmark', kind: 'array', pk: 'id',
    fields: { title: S(300, true), route: S(500, true), createdAt: R('ts') } },
  { ns: 'applications', path: 'applications', model: 'application', label: 'Lamaran', kind: 'array', pk: 'id',
    fields: { name: S(300, true), pathway: S(40, true), status: S(30, true), deadline: O('day'), nextAction: S(1000), nextDate: O('day'), url: S(1000), note: S(10_000), created: R('ts') },
    children: { field: 'history', model: 'applicationEvent', fk: 'applicationId', relation: 'history', orderBy: 'position',
      fields: { date: R('day'), status: S(30, true), note: S(2000) } } },
  { ns: 'journal', path: 'decisions', model: 'decision', label: 'Jurnal keputusan', kind: 'array', pk: 'id',
    fields: { date: R('day'), title: S(300, true), context: S(10_000, true), options: S(10_000, true), decision: S(10_000, true), reasoning: S(10_000, true), revisitOn: O('day'), outcome: S(10_000) } },
  { ns: 'quickNotes', path: 'quick-notes', model: 'quickNote', label: 'Catatan cepat', kind: 'array', pk: 'id',
    fields: { body: S(50_000, true), pinned: R('bool'), createdAt: R('ts') } },
  { ns: 'academicCourses', path: 'academic-courses', model: 'academicCourse', label: 'Mata kuliah', kind: 'array', pk: 'id',
    fields: { name: S(300, true), credits: R('float'), grade: S(10), category: S(40, true), semester: S(20), syllabus: S(10_000), evidence: S(2000) } },
  { ns: 'personalCards', path: 'flashcards/personal', model: 'flashcard', label: 'Kartu pribadi', kind: 'array', pk: 'id',
    fields: { deck: S(60, true), front: S(2000, true), back: S(5000, true), example: S(2000), tag: S(60), createdAt: R('ts') } },
  { ns: 'reviewLog', path: 'flashcard-reviews', model: 'flashcardReview', label: 'Riwayat review kartu', kind: 'array', pk: 'id',
    fields: { cardId: S(160, true), rating: S(10, true), at: R('ts'), interval: R('int') } },
  { ns: 'draftVersions', path: 'draft-versions', model: 'writingDraftVersion', label: 'Versi draf', kind: 'array', pk: 'id',
    fields: { draftKey: S(200, true), body: S(60_000, true), words: R('int'), at: R('ts') } },

  { ns: 'checks', path: 'checks', model: 'progressCheck', label: 'Checklist', kind: 'map', pk: 'key', scalar: { col: 'done', t: 'bool' }, fields: {} },
  { ns: 'srs', path: 'flashcard-states', model: 'flashcardState', label: 'Jadwal kartu', kind: 'map', pk: 'cardId',
    fields: { due: R('day'), interval: R('int'), ease: R('float'), reps: R('int'), lapses: R('int'), last: O('day') } },
  { ns: 'notes', path: 'notes', model: 'note', label: 'Catatan', kind: 'map', pk: 'key', scalar: { col: 'body', t: 'str' }, fields: {} },
  { ns: 'drafts', path: 'drafts', model: 'writingDraft', label: 'Draf tulisan', kind: 'map', pk: 'key', scalar: { col: 'body', t: 'str' }, fields: {} },
  { ns: 'interviewAnswers', path: 'interview-answers', model: 'interviewAnswer', label: 'Jawaban wawancara', kind: 'map', pk: 'key', scalar: { col: 'body', t: 'str' }, fields: {} },
  { ns: 'docs', path: 'documents', model: 'document', label: 'Dokumen', kind: 'map', pk: 'key',
    fields: { name: S(300), custom: O('bool'), pathways: O('strArr'), status: S(30, true), issueDate: O('day'), expiry: O('day'), note: S(5000), reference: S(1000) } },
  { ns: 'weekly', path: 'weekly-reviews', model: 'weeklyReview', label: 'Weekly review', kind: 'map', pk: 'key',
    fields: { hours: O('float'), energy: O('int'), wins: S(), missed: S(), difficult: S(), blockers: S(), carryOver: S(), adjust: S(), savedAt: O('ts') } },
  { ns: 'lcLog', path: 'coding-progress', model: 'codingProgress', label: 'Progres LeetCode', kind: 'map', pk: 'problemId',
    fields: { solved: O('bool'), attempts: O('int'), minutes: O('int'), solvedAt: O('day'), lastRating: S(20), notes: S(), timeComplexity: S(100), spaceComplexity: S(100), solution: S(60_000) } },
  { ns: 'mastery', path: 'lesson-progress', model: 'lessonProgress', label: 'Penguasaan', kind: 'map', pk: 'key', scalar: { col: 'mastery', t: 'int' }, fields: {} },
  { ns: 'studied', path: 'lesson-visits', model: 'lessonVisit', label: 'Terakhir dipelajari', kind: 'map', pk: 'key', scalar: { col: 'at', t: 'ts' }, fields: {} },
  { ns: 'sourceChecks', path: 'source-checks', model: 'sourceCheck', label: 'Cek sumber', kind: 'map', pk: 'key', scalar: { col: 'checkedOn', t: 'day' }, fields: {} },
  { ns: 'mistakes', path: 'mistakes', model: 'mistake', label: 'Mistake notebook', kind: 'map', pk: 'questionId',
    fields: { status: S(20, true), note: S(), category: S(30), resolvedAt: O('ts'), retries: O('int'), nextReview: O('day') } },
  { ns: 'academicGaps', path: 'academic-gaps', model: 'academicGap', label: 'Analisis gap', kind: 'map', pk: 'key',
    fields: { status: S(20, true), plan: S(5000), note: S(5000) } },
  { ns: 'scholarshipTracking', path: 'scholarship-tracking', model: 'scholarshipTracking', label: 'Status beasiswa', kind: 'map', pk: 'key',
    fields: { status: S(30, true), note: S(5000) } },
  { ns: 'recState', path: 'recommendation-states', model: 'recommendationState', label: 'Rekomendasi', kind: 'map', pk: 'key',
    fields: { status: S(20, true), until: O('day') } },
  { ns: 'priorities', path: 'path-priorities', model: 'careerPath', label: 'Prioritas jalur', kind: 'map', pk: 'id', scalar: { col: 'priority', t: 'str' }, fields: {}, updateOnly: true },
]

export const byNs = new Map(RESOURCES.map((r) => [r.ns, r]))
export const byPath = new Map(RESOURCES.map((r) => [r.path, r]))

/* ---------------- single-row "meta" slices ---------------- */

export const SETTINGS_FIELDS: Record<string, FieldSpec> = {
  roadmapStart: R('day'), hoursMode: R('int'), ieltsTarget: R('float'), dayStart: S(5, true), freshnessDays: R('int'), weeklyGoalHours: O('float'), profile: R('json'),
}
export const TIMER_FIELDS: Record<string, FieldSpec> = {
  running: R('bool'), startedAt: O('int'), accMs: R('int'), track: S(40, true), label: S(300), pomodoroMin: R('int'),
}
export const META_KEYS = ['settings', 'theme', 'timer'] as const

/* ---------------- conversion ---------------- */

function zFor(f: FieldSpec): z.ZodType {
  let s: z.ZodType
  switch (f.t) {
    case 'str': s = z.string().max(f.max ?? 20_000); break
    case 'int': s = z.number().int().min(-1e15).max(1e15); break
    case 'float': s = z.number().finite(); break
    case 'bool': s = z.boolean(); break
    case 'day': s = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'format YYYY-MM-DD').refine((v) => { const d = new Date(`${v}T00:00:00Z`); return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v) }, 'tanggal kalender tidak valid'); break
    case 'ts': s = z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'tanggal-waktu ISO'); break
    case 'json': s = z.unknown(); break
    case 'strArr': s = z.array(z.string().max(200)).max(5000); break
  }
  return f.req ? s : s.nullish()
}

export function objectSchema(fields: Record<string, FieldSpec>) {
  return z.object(Object.fromEntries(Object.entries(fields).map(([k, f]) => {
    let schema = zFor(f)
    if (k === 'minutes') schema = z.number().int().min(1).max(10080)
    if (['listening', 'reading', 'writing', 'speaking'].includes(k)) schema = z.number().min(0).max(9).multipleOf(.5).nullish()
    return [k, schema]
  }))).loose()
}

const KEY = z.string().min(1).max(300)

/** Zod schema of one value of this resource as the client sends it. */
export function valueSchema(r: Resource): z.ZodType {
  if (r.ns === 'mastery') return z.number().int().min(0).max(4)
  if (r.scalar) return zFor({ t: r.scalar.t, req: true, max: 60_000 })
  let obj = objectSchema(r.fields)
  if (r.kind === 'array') obj = obj.extend({ id: KEY })
  if (r.children) obj = obj.extend({ [r.children.field]: z.array(objectSchema(r.children.fields)).max(5000).optional() })
  return obj
}

export function keySchema() { return KEY }

function toCol(t: FieldType, v: unknown): unknown {
  if (v === undefined || v === null) return null
  switch (t) {
    case 'day': return fromDay(v as string)
    case 'ts': return new Date(v as string)
    default: return v
  }
}
function fromCol(t: FieldType, v: unknown): unknown {
  if (v === null || v === undefined) return undefined
  switch (t) {
    case 'day': return toDay(v as Date)
    case 'ts': return (v as Date).toISOString()
    case 'int': return typeof v === 'bigint' ? Number(v) : v
    default: return v
  }
}

/** Value (JSON) -> Prisma data for the parent row (children handled separately). */
export function toData(fields: Record<string, FieldSpec>, value: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [name, f] of Object.entries(fields)) {
    const v = toCol(f.t, value[name])
    // Columns with DB defaults must not be sent as null.
    if (v === null && (f.t === 'bool' || f.t === 'strArr' || name === 'order' || name === 'retries' || name === 'mode' || name === 'status')) {
      if (f.t === 'strArr') out[f.col ?? name] = []
      continue
    }
    out[f.col ?? name] = v
  }
  return out
}

export function fromData(fields: Record<string, FieldSpec>, row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [name, f] of Object.entries(fields)) {
    const v = fromCol(f.t, row[f.col ?? name])
    if (v !== undefined) out[name] = v
  }
  return out
}

export function rowToValue(r: Resource, row: Record<string, unknown>): { key: string; value: unknown } {
  const key = String(row[r.pk])
  if (r.scalar) return { key, value: fromCol(r.scalar.t, row[r.scalar.col]) }
  const value: Record<string, unknown> = fromData(r.fields, row)
  if (r.kind === 'array') value.id = key
  if (r.children) {
    const kids = (row[r.children.relation] as Record<string, unknown>[] | undefined) ?? []
    value[r.children.field] = kids.map((k) => fromData(r.children!.fields, k))
  }
  return { key, value }
}
