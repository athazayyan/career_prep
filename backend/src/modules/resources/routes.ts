import type { FastifyInstance } from 'fastify'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { writeLock } from '../../database/prisma.js'
import { RESOURCES, rowToValue, valueSchema, type Resource } from '../sync/resources.js'
import { HttpError, delegate, deleteValue, upsertValue } from '../sync/service.js'

/*
  Generic REST collections for every personal resource, e.g.
    GET    /api/v1/tasks?date=2026-12-21&done=false&sort=date&order=asc&limit=50&offset=0
    GET    /api/v1/tasks/:id
    POST   /api/v1/tasks            (id optional; generated when missing)
    PATCH  /api/v1/tasks/:id        (partial update, merged with the stored value)
    PUT    /api/v1/tasks/:id        (full replace / create)
    DELETE /api/v1/tasks/:id
  Map-shaped resources (checks, notes, mastery …) use the record key as :id.
*/

const ListQuery = z.object({
  limit: z.coerce.number().int().min(1).max(1000).default(100),
  offset: z.coerce.number().int().min(0).default(0),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).default('desc'),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
}).loose()

function columnsOf(r: Resource) {
  const cols: Record<string, string> = { [r.pk]: 'str' }
  if (r.scalar) cols[r.scalar.col] = r.scalar.t
  for (const [k, f] of Object.entries(r.fields)) cols[f.col ?? k] = f.t
  return cols
}

function buildWhere(r: Resource, q: Record<string, unknown>) {
  const cols = columnsOf(r)
  const where: Record<string, unknown> = {}
  for (const [k, raw] of Object.entries(q)) {
    const t = cols[k]
    if (!t || typeof raw !== 'string' || ['limit', 'offset', 'sort', 'order', 'from', 'to'].includes(k)) continue
    if (t === 'bool') where[k] = raw === 'true'
    else if (t === 'int') where[k] = z.coerce.number().int().parse(raw)
    else if (t === 'day') { const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).parse(raw); where[k] = new Date(`${day}T00:00:00Z`) }
    else if (t === 'str') where[k] = raw
  }
  const dateCol = ['date', 'due', 'at', 'createdAt', 'created'].find((c) => cols[c] === 'day' || cols[c] === 'ts')
  if (dateCol && (q.from || q.to)) {
    where[dateCol] = {
      ...(q.from ? { gte: new Date(`${q.from}T00:00:00Z`) } : {}),
      ...(q.to ? { lte: new Date(`${q.to}T23:59:59Z`) } : {}),
    }
  }
  return { where, cols, dateCol }
}

const include = (r: Resource) => (r.children ? { include: { [r.children.relation]: { orderBy: { [r.children.orderBy]: 'asc' } } } } : {})

export async function resourceRoutes(app: FastifyInstance) {
  for (const r of RESOURCES) {
    const base = `/${r.path}`
    const tags = ['resources']
    const vs = valueSchema(r)
    let bodyDoc: unknown = {}
    try { bodyDoc = z.toJSONSchema(vs, { unrepresentable: 'any' }) } catch { bodyDoc = {} }
    const idParam = { type: 'object', properties: { id: { type: 'string' } } }

    app.get(base, { schema: { tags, summary: `Daftar ${r.label}` } }, async (req) => {
      const q = ListQuery.parse(req.query)
      const { where, cols, dateCol } = buildWhere(r, q as Record<string, unknown>)
      const sortCol = q.sort && cols[q.sort] ? q.sort : dateCol ?? r.pk
      const d = delegate(app.db, r.model)
      const [rows, total] = await Promise.all([
        d.findMany({ where, orderBy: { [sortCol]: q.order }, take: q.limit, skip: q.offset, ...include(r) }),
        d.count({ where }),
      ])
      return { items: rows.map((row: Record<string, unknown>) => (r.kind === 'array' ? rowToValue(r, row).value : { key: rowToValue(r, row).key, value: rowToValue(r, row).value })), total, limit: q.limit, offset: q.offset }
    })

    app.get(`${base}/:id`, { schema: { tags, summary: `Satu ${r.label}`, params: idParam } }, async (req) => {
      const { id } = req.params as { id: string }
      const row = await delegate(app.db, r.model).findUnique({ where: { [r.pk]: id }, ...include(r) })
      if (!row) throw new HttpError(404, `${r.label} tidak ditemukan`)
      const v = rowToValue(r, row)
      return r.kind === 'array' ? v.value : v
    })

    const write = async (id: string, value: unknown) => {
      const parsed = vs.parse(value)
      await app.db.$transaction(async (tx) => { await writeLock(tx); await upsertValue(tx, r, id, parsed) })
      const row = await delegate(app.db, r.model).findUnique({ where: { [r.pk]: id }, ...include(r) })
      const v = rowToValue(r, row)
      return r.kind === 'array' ? v.value : v
    }

    if (!r.updateOnly) {
      app.post(base, { schema: { tags, summary: `Tambah ${r.label}`, body: bodyDoc as object } }, async (req, reply) => {
        const body = req.body as Record<string, unknown>
        let id: string
        let value: unknown
        if (r.kind === 'array') { id = String(body?.id ?? randomUUID()); value = { ...body, id } }
        else { id = z.string().min(1).parse(body?.key); value = body.value }
        const exists = await delegate(app.db, r.model).findUnique({ where: { [r.pk]: id } })
        if (exists) throw new HttpError(409, `${r.label} dengan id ${id} sudah ada — pakai PUT/PATCH`)
        reply.status(201)
        return write(id, value)
      })
    }

    app.put(`${base}/:id`, { schema: { tags, summary: `Simpan (buat/ganti) ${r.label}`, params: idParam } }, async (req) => {
      const { id } = req.params as { id: string }
      const body = req.body as Record<string, unknown>
      return write(id, r.kind === 'array' ? { ...body, id } : r.scalar ? body?.value : body)
    })

    app.patch(`${base}/:id`, { schema: { tags, summary: `Ubah sebagian ${r.label}`, params: idParam } }, async (req) => {
      const { id } = req.params as { id: string }
      const row = await delegate(app.db, r.model).findUnique({ where: { [r.pk]: id }, ...include(r) })
      if (!row) throw new HttpError(404, `${r.label} tidak ditemukan`)
      const cur = rowToValue(r, row).value
      const body = req.body as Record<string, unknown>
      const next = r.scalar ? body?.value : { ...(cur as object), ...body, ...(r.kind === 'array' ? { id } : {}) }
      return write(id, next)
    })

    if (!r.updateOnly) {
      app.delete(`${base}/:id`, { schema: { tags, summary: `Hapus ${r.label}`, params: idParam } }, async (req, reply) => {
        const { id } = req.params as { id: string }
        await app.db.$transaction(async (tx) => { await writeLock(tx); await deleteValue(tx, r, id) })
        return reply.status(204).send()
      })
    }
  }
}
