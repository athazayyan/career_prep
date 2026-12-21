import Fastify, { type FastifyInstance } from 'fastify'
import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import type { AppEnv } from './config/env.js'
import type { Db } from './database/prisma.js'
import { registerErrorHandler } from './middleware/errors.js'
import { registerGuards } from './middleware/guard.js'
import { syncRoutes } from './modules/sync/routes.js'
import { resourceRoutes } from './modules/resources/routes.js'
import { workspaceRoutes } from './modules/workspace/routes.js'

declare module 'fastify' {
  interface FastifyInstance { db: Db; env: AppEnv }
}

export async function buildApp(env: AppEnv, db: Db): Promise<FastifyInstance> {
  const app = Fastify({
    logger: env.NODE_ENV === 'test' ? false : { level: env.LOG_LEVEL, redact: ['req.headers.cookie'] },
    bodyLimit: env.BODY_LIMIT,
    trustProxy: env.NODE_ENV === 'production' ? ['127.0.0.1', '::1', '172.16.0.0/12', '10.0.0.0/8'] : false,
  })
  app.decorate('db', db)
  app.decorate('env', env)
  // Validation is done with Zod inside handlers (one source of truth); JSON schemas are for docs only.
  app.setValidatorCompiler(() => () => true)

  registerErrorHandler(app)
  const origins = env.FRONTEND_URL.split(',').map((s) => s.trim()).filter(Boolean)
  await app.register(cors, { origin: origins, credentials: false, allowedHeaders: ['content-type', 'x-atha-client'], methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'] })
  await app.register(rateLimit, { max: env.RATE_LIMIT_PER_MIN, timeWindow: '1 minute', allowList: (req) => !req.url.startsWith('/api/') })
  registerGuards(app, env.ALLOWED_IPS)

  await app.register(swagger, {
    openapi: {
      info: { title: 'ATHA Career Hub API', version: '2.0.0', description: 'REST API pribadi (single workspace, tanpa login). Jalankan hanya di jaringan privat. Semua perubahan data wajib mengirim header `X-Atha-Client: web`.' },
      servers: [{ url: '/' }],
      tags: [
        { name: 'system' }, { name: 'sync' }, { name: 'resources', description: 'CRUD generik untuk data pribadi' }, { name: 'paths' }, { name: 'learning' },
        { name: 'practice' }, { name: 'flashcards' }, { name: 'analytics' }, { name: 'settings' }, { name: 'backup' },
      ],
    },
  })
  await app.register(swaggerUi, { routePrefix: '/api/v1/docs' })

  app.get('/health', { schema: { tags: ['system'], summary: 'Status server dan database' } }, async (_req, reply) => {
    try {
      await db.$queryRawUnsafe('SELECT 1')
      const content = await db.contentVersion.findUnique({ where: { id: 'content' } })
      return { ok: true, db: 'up', content: content ? { hash: content.hash, seededAt: content.seededAt } : null, time: new Date().toISOString(), timezone: env.APP_TIMEZONE }
    } catch {
      return reply.status(503).send({ ok: false, db: 'down' })
    }
  })

  await app.register(async (api) => {
    api.get('/health', async () => ({ ok: true }))
    await api.register(syncRoutes)
    await api.register(resourceRoutes)
    await api.register(workspaceRoutes)
  }, { prefix: '/api/v1' })

  return app
}
