import { useSyncExternalStore } from 'react'
import { ARRAY_NS, MAP_NS, META_KEYS, type SyncOp, type SyncRow } from './syncSchema'
import { applyRemoteState, defaultState, getState, migrate, onCommit, type AppState } from './store'

/*
  Offline-first sync with the Fastify/Prisma/PostgreSQL backend.
  - Every local change is diffed into per-key ops and kept in a persisted outbox.
  - The outbox is flushed to POST /api/v1/sync when online; failures just stay queued.
  - Other devices' changes are pulled from GET /api/v1/changes?since=<rev>.
  - Conflict rule: last write to reach the server wins, per key (one task, one checklist item, ...).
*/

export type SyncMode = 'checking' | 'synced' | 'syncing' | 'offline' | 'local' | 'auth'
export interface SyncStatus { mode: SyncMode; pending: number; lastSync?: string; error?: string }

const OUTBOX = 'atha-sync-outbox'
const REV = 'atha-sync-rev'
const LINKED = 'atha-sync-linked'
const LOCAL_ONLY = 'atha-sync-local-only'

type Slices = Record<string, unknown>
const k = (ns: string, key: string) => `${ns}\u0000${key}`

/* ---------------- state <-> ops ---------------- */

export function toOps(s: AppState): SyncOp[] {
  const st = s as unknown as Slices
  const ops: SyncOp[] = []
  for (const ns of ARRAY_NS) for (const item of st[ns] as { id: string }[]) ops.push({ ns, key: item.id, value: item, deleted: false })
  for (const ns of MAP_NS) for (const [key, value] of Object.entries(st[ns] as Record<string, unknown>)) ops.push({ ns, key, value, deleted: false })
  for (const key of META_KEYS) ops.push({ ns: 'meta', key, value: st[key], deleted: false })
  return ops
}

export function diff(prev: AppState, next: AppState): SyncOp[] {
  const p = prev as unknown as Slices, n = next as unknown as Slices
  const ops: SyncOp[] = []
  for (const ns of ARRAY_NS) {
    if (p[ns] === n[ns]) continue
    const before = new Map((p[ns] as { id: string }[]).map((x) => [x.id, x]))
    for (const item of n[ns] as { id: string }[]) {
      if (before.get(item.id) !== item) ops.push({ ns, key: item.id, value: item, deleted: false })
      before.delete(item.id)
    }
    for (const id of before.keys()) ops.push({ ns, key: id, value: null, deleted: true })
  }
  for (const ns of MAP_NS) {
    if (p[ns] === n[ns]) continue
    const a = p[ns] as Record<string, unknown>, b = n[ns] as Record<string, unknown>
    for (const [key, v] of Object.entries(b)) if (a[key] !== v) ops.push({ ns, key, value: v, deleted: false })
    for (const key of Object.keys(a)) if (!(key in b)) ops.push({ ns, key, value: null, deleted: true })
  }
  for (const key of META_KEYS) if (p[key] !== n[key]) ops.push({ ns: 'meta', key, value: n[key], deleted: false })
  return ops
}

/** Patch a state with server rows (upserts and deletions). */
export function applyRows(s: AppState, rows: SyncOp[]): AppState {
  const out = { ...(s as unknown as Slices) }
  const touched = new Set<string>()
  const clone = (ns: string) => {
    if (touched.has(ns)) return
    touched.add(ns)
    out[ns] = Array.isArray(out[ns]) ? [...(out[ns] as unknown[])] : { ...(out[ns] as object) }
  }
  for (const r of rows) {
    if (r.ns === 'meta') { if (!r.deleted) out[r.key] = r.value; continue }
    if ((ARRAY_NS as readonly string[]).includes(r.ns)) {
      clone(r.ns)
      const list = out[r.ns] as { id: string }[]
      const i = list.findIndex((x) => x.id === r.key)
      if (r.deleted) { if (i >= 0) list.splice(i, 1) }
      else if (i >= 0) list[i] = r.value as { id: string }
      else list.push(r.value as { id: string })
    } else if ((MAP_NS as readonly string[]).includes(r.ns)) {
      clone(r.ns)
      const map = out[r.ns] as Record<string, unknown>
      if (r.deleted) delete map[r.key]
      else map[r.key] = r.value
    }
  }
  return migrate(out)
}

function assemble(rows: SyncOp[]): AppState {
  const empty = defaultState() as unknown as Slices
  for (const ns of ARRAY_NS) empty[ns] = []
  for (const ns of MAP_NS) empty[ns] = {}
  return applyRows(migrate(empty), rows)
}

/* ---------------- status store ---------------- */

let status: SyncStatus = { mode: 'checking', pending: 0 }
const ls = new Set<() => void>()
function setStatus(p: Partial<SyncStatus>) { status = { ...status, ...p }; ls.forEach((l) => l()) }
export const useSync = () => useSyncExternalStore((l) => { ls.add(l); return () => ls.delete(l) }, () => status)

/* ---------------- outbox ---------------- */

interface Queued { op: SyncOp; seq: number }
let seq = 0
let outbox: Map<string, Queued> = (() => {
  try {
    const raw = JSON.parse(localStorage.getItem(OUTBOX) ?? '[]') as SyncOp[]
    return new Map(raw.map((op) => [k(op.ns, op.key), { op, seq: ++seq }]))
  } catch { return new Map() }
})()
const saveOutbox = () => {
  try { localStorage.setItem(OUTBOX, JSON.stringify([...outbox.values()].map((q) => q.op))) } catch { /* quota */ }
  setStatus({ pending: outbox.size })
}
function enqueue(ops: SyncOp[]) {
  if (!ops.length) return
  for (const op of ops) outbox.set(k(op.ns, op.key), { op, seq: ++seq })
  saveOutbox()
}

const lastRev = () => Number(localStorage.getItem(REV) ?? 0)
const setRev = (r: number) => localStorage.setItem(REV, String(r))
const linked = () => localStorage.getItem(LINKED) === '1'

function toWire(op: SyncOp): SyncOp {
  if (op.deleted) return { ...op, ns: op.ns === 'texts' ? 'drafts' : op.ns }
  const v = op.value as Record<string, unknown>
  if (op.ns === 'texts') return { ...op, ns: 'drafts' }
  if (op.ns === 'bookmarks') return { ...op, value: { ...v, createdAt: v.created } }
  if (op.ns === 'docs') return { ...op, value: { ...v, status: v.state } }
  if (op.ns === 'ieltsScores') return { ...op, value: { ...v, sourceType: v.official ? 'official' : 'practice' } }
  if (op.ns === 'attempts') return { ...op, value: { ...v, answers: ((v.wrongIds ?? []) as string[]).map((id) => ({ questionId: id, correct: false })) } }
  return op
}
function fromWire(op: SyncOp): SyncOp {
  if (op.deleted) return { ...op, ns: op.ns === 'drafts' ? 'texts' : op.ns }
  const v = op.value as Record<string, unknown>
  if (op.ns === 'drafts') return { ...op, ns: 'texts' }
  if (op.ns === 'bookmarks') return { ...op, value: { ...v, created: v.createdAt } }
  if (op.ns === 'docs') return { ...op, value: { ...v, state: v.status } }
  if (op.ns === 'ieltsScores') return { ...op, value: { ...v, official: v.sourceType === 'official' } }
  if (op.ns === 'attempts') return { ...op, value: { ...v, wrongIds: ((v.answers ?? []) as { questionId: string; correct: boolean }[]).filter((a) => !a.correct).map((a) => a.questionId) } }
  return op
}

/* ---------------- http ---------------- */

class HttpError extends Error { status: number; constructor(s: number, m: string) { super(m); this.status = s } }
async function api<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'same-origin',
    headers: { 'x-atha-client': 'web', ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const ct = res.headers.get('content-type') ?? ''
  const data = ct.includes('application/json') ? await res.json() : null
  if (!res.ok || !data) throw new HttpError(res.status, (data as { error?: string } | null)?.error ?? `HTTP ${res.status}`)
  return data as T
}

/* ---------------- flush / pull ---------------- */

let flushing: Promise<void> | null = null
let flushTimer: ReturnType<typeof setTimeout> | undefined
let retryMs = 5000

function scheduleFlush(ms = 800) {
  clearTimeout(flushTimer)
  flushTimer = setTimeout(() => { void flush() }, ms)
}

function onNetError(e: unknown) {
  if (e instanceof HttpError && e.status === 401) { setStatus({ mode: 'local' }); return }
  setStatus({ mode: 'offline', error: e instanceof Error ? e.message : String(e) })
  clearTimeout(flushTimer)
  flushTimer = setTimeout(() => { void connect() }, retryMs)
  retryMs = Math.min(retryMs * 2, 120_000)
}

async function doFlush() {
  try {
    while (outbox.size) {
      const batch = [...outbox.values()].slice(0, 2000)
      setStatus({ mode: 'syncing' })
      await api<{ ok: boolean }>('/sync', { ops: batch.map((q) => toWire(q.op)) })
      for (const q of batch) {
        const key = k(q.op.ns, q.op.key)
        if (outbox.get(key)?.seq === q.seq) outbox.delete(key) // keep newer edits made during the request
      }
      saveOutbox()

    }
    retryMs = 5000
    setStatus({ mode: 'synced', lastSync: new Date().toISOString(), error: undefined })
  } catch (e) {
    onNetError(e)
  }
}

export function flush(): Promise<void> {
  if (flushing) return flushing
  const mode = status.mode
  if (mode !== 'synced' && mode !== 'syncing') return Promise.resolve()
  // .finally runs asynchronously, so the reset can never happen before the assignment below
  // (doFlush may complete synchronously when the outbox is empty).
  const p: Promise<void> = doFlush().finally(() => { if (flushing === p) flushing = null })
  flushing = p
  return p
}

export async function pull() {
  if (status.mode !== 'synced') return
  try {
    const r = await api<{ ops: SyncRow[]; rev: string }>(`/changes?since=${lastRev()}`)
    const rows = r.ops.map(fromWire).filter((row) => !outbox.has(k(row.ns, row.key)))
    if (rows.length) applyRemoteState(applyRows(getState(), rows))
    setRev(Number(r.rev))
    setStatus({ lastSync: new Date().toISOString() })
  } catch (e) {
    onNetError(e)
  }
}

/** First connection of this device: merge server data with whatever exists locally (server wins on the same key). */
async function firstSync() {
  const r = await api<{ ops: SyncOp[]; rev: string }>('/changes?since=0')
  const serverKeys = new Set(r.ops.map(fromWire).map((x) => k(x.ns, x.key)))
  const localOnly = toOps(getState()).filter((op) => !serverKeys.has(k(op.ns, op.key)))
  const merged = applyRows(assemble(r.ops.map(fromWire)), localOnly)
  applyRemoteState(merged)
  outbox = new Map()
  enqueue(localOnly)
  setRev(Number(r.rev))
  localStorage.setItem(LINKED, '1')
}

export async function connect() {
  if (localStorage.getItem(LOCAL_ONLY) === '1') { setStatus({ mode: 'local' }); return }
  setStatus({ mode: 'checking' })
  try {
    setStatus({ mode: 'syncing' })
    await api('/health')
    if (!linked() || lastRev() === 0) await firstSync()
    setStatus({ mode: 'synced' })
    await flush()
    await pull()
  } catch (e) {
    onNetError(e)
  }
}

/* ---------------- public actions ---------------- */

export function chooseLocalOnly() {
  localStorage.setItem(LOCAL_ONLY, '1')
  setStatus({ mode: 'local' })
}

export function enableServer() {
  localStorage.removeItem(LOCAL_ONLY)
  void connect()
}

let started = false
export function startSync() {
  if (started) return
  started = true
  setStatus({ pending: outbox.size })
  onCommit((prev, next) => {
    if (status.mode === 'local' && !linked()) return
    enqueue(diff(prev, next))
    scheduleFlush()
  })
  window.addEventListener('online', () => { void connect() })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void (status.mode === 'synced' ? pull() : connect()) })
  setInterval(() => { void pull() }, 60_000)
  void connect()
}

/** Full copy of what the server holds, as an AppState (for the Backup page). */
export async function fetchServerState() {
  const r = await api<{ ops: SyncOp[]; rev: string }>('/changes?since=0')
  return { state: assemble(r.ops.map(fromWire)), rows: r.ops.length, rev: r.rev }
}
