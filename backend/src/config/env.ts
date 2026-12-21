import 'dotenv/config'
import { z } from 'zod'

const Env = z.object({
  PORT: z.coerce.number().int().default(3000),
  HOST: z.string().default('127.0.0.1'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL wajib diisi'),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  APP_TIMEZONE: z.string().default('Asia/Jakarta'),
  BODY_LIMIT: z.coerce.number().int().default(15 * 1024 * 1024),
  LOG_LEVEL: z.string().default('info'),
  /** Optional comma-separated IPs/CIDRs allowed to reach /api (defence in depth behind the private network). */
  ALLOWED_IPS: z.string().optional(),
  RATE_LIMIT_PER_MIN: z.coerce.number().int().default(600),
})

export type AppEnv = z.infer<typeof Env>

export function loadEnv(overrides: Partial<Record<keyof AppEnv, string>> = {}): AppEnv {
  const parsed = Env.safeParse({ ...process.env, ...overrides })
  if (!parsed.success) {
    console.error('Konfigurasi environment tidak valid:', z.prettifyError(parsed.error))
    process.exit(1)
  }
  return parsed.data
}
