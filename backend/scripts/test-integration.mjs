// Run real database tests in a disposable database, never the personal workspace.
import 'dotenv/config'
import pg from 'pg'
import { spawnSync } from 'node:child_process'
const source = new URL(process.env.DATABASE_URL)
const name = `atha_test_${Date.now()}_${process.pid}`
const adminUrl = new URL(source); adminUrl.pathname = '/postgres'
const admin = new pg.Client({ connectionString: adminUrl.href })
await admin.connect()
let code = 1
try {
  await admin.query(`CREATE DATABASE "${name}"`)
  source.pathname = `/${name}`
  const env = { ...process.env, DATABASE_URL: source.href, TEST_DATABASE_URL: source.href, NODE_ENV: 'test' }
  const migrated = spawnSync('npx', ['prisma', 'migrate', 'deploy'], { env, stdio: 'inherit' })
  if (migrated.status !== 0) throw new Error('Test database migration failed')
  const result = spawnSync('npx', ['vitest', 'run', 'tests'], { env, stdio: 'inherit' })
  code = result.status ?? 1
} finally {
  await admin.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`)
  await admin.end()
}
process.exitCode = code
