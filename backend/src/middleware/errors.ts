import type { FastifyError, FastifyInstance } from 'fastify'
import { ZodError, z } from 'zod'
import { HttpError } from '../modules/sync/service.js'

/** One error shape for every route: { error, details? }. */
export function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((err: FastifyError | Error, req, reply) => {
    if (err instanceof ZodError) {
      return reply.status(400).send({ error: 'Data tidak valid', details: z.flattenError(err) })
    }
    if (err instanceof HttpError) return reply.status(err.status).send({ error: err.message, details: err.details })
    const code = (err as { code?: string }).code
    if (code === 'P2025') return reply.status(404).send({ error: 'Data tidak ditemukan' })
    if (code === 'P2002') return reply.status(409).send({ error: 'Data dengan id ini sudah ada' })
    const status = (err as FastifyError).statusCode ?? 500
    if (status >= 500) req.log.error({ err }, 'request failed')
    return reply.status(status).send({ error: status >= 500 ? 'Terjadi kesalahan di server' : err.message })
  })
  app.setNotFoundHandler((req, reply) => reply.status(404).send({ error: `Tidak ada endpoint ${req.method} ${req.url}` }))
}
