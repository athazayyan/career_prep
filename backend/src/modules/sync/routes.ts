import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { OpSchema, applyOps, changesSince, opsToSlices } from './service.js'

const SyncBody = z.object({ ops: z.array(OpSchema).max(5000) })

export async function syncRoutes(app: FastifyInstance) {
  app.get('/workspace', { schema: { tags: ['sync'], summary: 'Seluruh data pribadi sebagai satu snapshot (bentuk state aplikasi) + rev terakhir' } }, async () => {
    const { rev, ops } = await changesSince(app.db, 0n)
    return { rev, state: opsToSlices(ops) }
  })

  app.get('/changes', {
    schema: { tags: ['sync'], summary: 'Perubahan sejak revisi tertentu (termasuk penghapusan)', querystring: { type: 'object', properties: { since: { type: 'string' } } } },
  }, async (req) => {
    const { since } = z.object({ since: z.string().regex(/^\d+$/).default('0') }).parse(req.query)
    return changesSince(app.db, BigInt(since))
  })

  app.post('/sync', {
    schema: {
      tags: ['sync'], summary: 'Terapkan antrean perubahan dari klien dalam satu transaksi (idempoten: upsert per key)',
      body: { type: 'object', properties: { ops: { type: 'array', items: { type: 'object', properties: { ns: { type: 'string' }, key: { type: 'string' }, value: {}, deleted: { type: 'boolean' } } } } } },
    },
  }, async (req) => {
    const { ops } = SyncBody.parse(req.body)
    await applyOps(app.db, ops, app.env.APP_TIMEZONE)
    return { ok: true, applied: ops.length }
  })
}
