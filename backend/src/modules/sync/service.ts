import { z } from 'zod'
import type { Db, Tx } from '../../database/prisma.js'
import { writeLock } from '../../database/prisma.js'
import { todayIn } from '../../utils/dates.js'
import {
  META_KEYS, RESOURCES, SETTINGS_FIELDS, TIMER_FIELDS, byNs, fromData, keySchema, objectSchema, rowToValue, toData, valueSchema,
  type Resource,
} from './resources.js'

export interface Op { ns: string; key: string; value: unknown; deleted: boolean }
export class HttpError extends Error {
  status: number
  details?: unknown
  constructor(status: number, message: string, details?: unknown) { super(message); this.status = status; this.details = details }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Delegate = any
export const delegate = (tx: Tx | Db, model: string): Delegate => (tx as unknown as Record<string, Delegate>)[model]

const DEFAULT_PROFILE = { name: '', shortName: '', program: '', gpa: 0, graduation: '', thesis: '', skills: '', highlights: '' }

/* ---------------- validation ---------------- */

export const OpSchema = z.object({
  ns: z.string().max(40),
  key: keySchema(),
  value: z.unknown(),
  deleted: z.boolean(),
})

export function validateOp(op: Op): Op {
  if (op.ns === 'meta') {
    if (!(META_KEYS as readonly string[]).includes(op.key)) throw new HttpError(400, `meta tidak dikenal: ${op.key}`)
    if (op.deleted) throw new HttpError(400, 'meta tidak bisa dihapus')
    if (op.key === 'theme') z.enum(['light', 'dark']).parse(op.value)
    if (op.key === 'settings') objectSchema(SETTINGS_FIELDS).parse(op.value)
    if (op.key === 'timer') objectSchema(TIMER_FIELDS).parse(op.value)
    return op
  }
  const r = byNs.get(op.ns)
  if (!r) throw new HttpError(400, `ns tidak dikenal: ${op.ns}`)
  if (!op.deleted) {
    const parsed = valueSchema(r).parse(op.value)
    if (r.kind === 'array' && (parsed as { id: string }).id !== op.key) throw new HttpError(400, `id item (${(parsed as { id: string }).id}) tidak sama dengan key (${op.key})`)
  }
  return op
}

/* ---------------- writes ---------------- */

async function ensureSettings(tx: Tx, tz: string) {
  await tx.workspaceSettings.upsert({
    where: { id: 'default' },
    create: { id: 'default', roadmapStart: new Date(`${todayIn(tz)}T00:00:00Z`), profile: DEFAULT_PROFILE },
    update: {},
  })
}

async function applyMeta(tx: Tx, op: Op, tz: string) {
  if (op.key === 'theme') {
    await ensureSettings(tx, tz)
    await tx.workspaceSettings.update({ where: { id: 'default' }, data: { theme: op.value as string } })
  } else if (op.key === 'settings') {
    const v = op.value as Record<string, unknown>
    const data = toData(SETTINGS_FIELDS, v)
    const extra = Object.fromEntries(Object.entries(v).filter(([k]) => !(k in SETTINGS_FIELDS)))
    await tx.workspaceSettings.upsert({
      where: { id: 'default' },
      create: { id: 'default', ...data, extra } as never,
      update: { ...data, extra } as never,
    })
  } else if (op.key === 'timer') {
    const data = toData(TIMER_FIELDS, op.value as Record<string, unknown>) as Record<string, unknown>
    if (data.startedAt != null) data.startedAt = BigInt(Math.round(data.startedAt as number))
    data.accMs = BigInt(Math.round((data.accMs as number) ?? 0))
    await tx.activeTimer.upsert({ where: { id: 'default' }, create: { id: 'default', ...data } as never, update: data as never })
  }
}

export async function upsertValue(tx: Tx, r: Resource, key: string, value: unknown) {
  const d = delegate(tx, r.model)
  let data: Record<string, unknown>
  if (r.scalar) data = toData({ [r.scalar.col]: { t: r.scalar.t, req: true } }, { [r.scalar.col]: value })
  else data = toData(r.fields, value as Record<string, unknown>)

  if (r.updateOnly) {
    const n = await d.updateMany({ where: { [r.pk]: key }, data })
    if (n.count === 0) throw new HttpError(404, `${r.label}: ${key} tidak ada (jalankan db:seed)`)
    return
  }
  await d.upsert({ where: { [r.pk]: key }, create: { [r.pk]: key, ...data }, update: data })
  if (r.children) {
    const c = r.children
    const kids = ((value as Record<string, unknown>)[c.field] as Record<string, unknown>[] | undefined) ?? []
    const cd = delegate(tx, c.model)
    await cd.deleteMany({ where: { [c.fk]: key } })
    if (kids.length) await cd.createMany({ data: kids.map((k, i) => ({ ...toData(c.fields, k), [c.fk]: key, position: i })) })
  }
  await tx.tombstone.deleteMany({ where: { resource: r.ns, key } })
}

export async function deleteValue(tx: Tx, r: Resource, key: string) {
  if (r.updateOnly) throw new HttpError(400, `${r.label} tidak bisa dihapus`)
  await delegate(tx, r.model).deleteMany({ where: { [r.pk]: key } })
  await tx.tombstone.upsert({
    where: { resource_key: { resource: r.ns, key } },
    create: { resource: r.ns, key },
    update: { deletedAt: new Date() },
  })
}

export async function applyOps(db: Db, ops: Op[], tz: string) {
  for (const op of ops) validateOp(op)
  await db.$transaction(async (tx) => {
    await writeLock(tx)
    for (const op of ops) {
      if (op.ns === 'meta') await applyMeta(tx, op, tz)
      else if (op.deleted) await deleteValue(tx, byNs.get(op.ns)!, op.key)
      else await upsertValue(tx, byNs.get(op.ns)!, op.key, op.value)
    }
  }, { timeout: 60_000, maxWait: 15_000 })
}

/* ---------------- reads ---------------- */

const include = (r: Resource) => (r.children ? { include: { [r.children.relation]: { orderBy: { [r.children.orderBy]: 'asc' } } } } : {})
const maxRev = (a: bigint, b: unknown) => (typeof b === 'bigint' && b > a ? b : a)

export function settingsValue(row: Record<string, unknown>) {
  return { ...(row.extra as object), ...fromData(SETTINGS_FIELDS, row) }
}
export function timerValue(row: Record<string, unknown>) {
  const v = fromData(TIMER_FIELDS, row)
  return { ...v, startedAt: row.startedAt == null ? null : Number(row.startedAt), accMs: Number(row.accMs) }
}

/** Every row changed after `since` (or everything when since = 0), as ops. */
export async function changesSince(db: Db, since: bigint): Promise<{ rev: string; ops: Op[] }> {
  return db.$transaction(async (tx) => {
    await writeLock(tx) // read a consistent cut: no writer is mid-commit
    const ops: Op[] = []
    let top = since
    for (const r of RESOURCES) {
      const rows: Record<string, unknown>[] = await delegate(tx, r.model).findMany({ where: { rev: { gt: since } }, ...include(r) })
      for (const row of rows) {
        const { key, value } = rowToValue(r, row)
        ops.push({ ns: r.ns, key, value, deleted: false })
        top = maxRev(top, row.rev)
      }
    }
    const s = await tx.workspaceSettings.findUnique({ where: { id: 'default' } })
    if (s && s.rev > since) {
      ops.push({ ns: 'meta', key: 'settings', value: settingsValue(s as never), deleted: false })
      ops.push({ ns: 'meta', key: 'theme', value: s.theme, deleted: false })
      top = maxRev(top, s.rev)
    }
    const t = await tx.activeTimer.findUnique({ where: { id: 'default' } })
    if (t && t.rev > since) {
      ops.push({ ns: 'meta', key: 'timer', value: timerValue(t as never), deleted: false })
      top = maxRev(top, t.rev)
    }
    if (since > 0n) {
      const tomb = await tx.tombstone.findMany({ where: { rev: { gt: since } } })
      for (const x of tomb) { ops.push({ ns: x.resource, key: x.key, value: null, deleted: true }); top = maxRev(top, x.rev) }
    } else {
      const cur = await tx.$queryRawUnsafe<{ last_value: bigint; is_called: boolean }[]>('SELECT last_value, is_called FROM atha_rev')
      if (cur[0]?.is_called) top = maxRev(top, cur[0].last_value)
    }
    return { rev: top.toString(), ops }
  }, { timeout: 60_000 })
}

/** Ops -> plain state slices (the backup/export format and the client's state shape). */
export function opsToSlices(ops: Op[]): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const r of RESOURCES) out[r.ns] = r.kind === 'array' ? [] : {}
  for (const op of ops) {
    if (op.deleted) continue
    if (op.ns === 'meta') { out[op.key] = op.value; continue }
    const r = byNs.get(op.ns)!
    if (r.kind === 'array') (out[r.ns] as unknown[]).push(op.value)
    else (out[r.ns] as Record<string, unknown>)[op.key] = op.value
  }
  return out
}

/** Slices -> ops (for imports). Unknown slices are reported, not silently dropped. */
export function slicesToOps(state: Record<string, unknown>): { ops: Op[]; ignored: string[] } {
  const ops: Op[] = []
  const ignored: string[] = []
  for (const [ns, v] of Object.entries(state)) {
    if ((META_KEYS as readonly string[]).includes(ns)) { if (v != null) ops.push({ ns: 'meta', key: ns, value: v, deleted: false }); continue }
    const r = byNs.get(ns)
    if (!r) { if (!['version', 'schemaVersion'].includes(ns)) ignored.push(ns); continue }
    if (r.kind === 'array') for (const item of (v as { id: string }[]) ?? []) ops.push({ ns, key: String(item.id), value: item, deleted: false })
    else for (const [key, val] of Object.entries((v as Record<string, unknown>) ?? {})) ops.push({ ns, key, value: val, deleted: false })
  }
  return { ops, ignored }
}

export async function wipeUserData(tx: Tx) {
  for (const r of RESOURCES) {
    if (r.updateOnly) continue
    await delegate(tx, r.model).deleteMany({})
  }
  await tx.tombstone.deleteMany({})
}
