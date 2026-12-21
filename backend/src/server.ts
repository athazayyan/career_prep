import { loadEnv } from './config/env.js'
import { createPrisma } from './database/prisma.js'
import { buildApp } from './app.js'

const env = loadEnv()
const db = createPrisma(env.DATABASE_URL)
const app = await buildApp(env, db)

let closing = false
async function shutdown(signal: string) {
  if (closing) return
  closing = true
  app.log.info({ signal }, 'shutting down')
  const force = setTimeout(() => process.exit(1), 10_000)
  force.unref()
  try {
    await app.close()
    await db.$disconnect()
    process.exit(0)
  } catch (err) {
    app.log.error({ err }, 'shutdown failed')
    process.exit(1)
  }
}
process.on('SIGTERM', () => void shutdown('SIGTERM'))
process.on('SIGINT', () => void shutdown('SIGINT'))

await app.listen({ port: env.PORT, host: env.HOST })
