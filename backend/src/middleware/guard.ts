import type { FastifyInstance } from 'fastify'
import { isIP } from 'node:net'

/*
  There is no login by design (single personal workspace). The API must therefore live on a
  private network (Tailscale/WireGuard/firewall). These guards are defence in depth, not auth:
  - ALLOWED_IPS: optional allow-list of client IPs/CIDRs.
  - Mutations must carry `X-Atha-Client: web`. Browsers cannot add a custom header cross-site
    without a CORS preflight, which is refused for unknown origins, so a random web page the
    user visits cannot write to the API.
*/

function ipv4ToInt(ip: string) { return ip.split('.').reduce((a, p) => (a << 8) + Number(p), 0) >>> 0 }

export function ipAllowed(ip: string, rules: string[]): boolean {
  const clean = ip.startsWith('::ffff:') ? ip.slice(7) : ip
  for (const rule of rules) {
    const [base, bitsRaw] = rule.split('/')
    if (!bitsRaw) { if (base === clean || (base === 'localhost' && (clean === '127.0.0.1' || clean === '::1'))) return true; continue }
    if (isIP(base) !== 4 || isIP(clean) !== 4) continue
    const bits = Number(bitsRaw)
    const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0
    if ((ipv4ToInt(base) & mask) === (ipv4ToInt(clean) & mask)) return true
  }
  return false
}

export function registerGuards(app: FastifyInstance, allowedIps?: string) {
  const rules = allowedIps?.split(',').map((s) => s.trim()).filter(Boolean) ?? []
  app.addHook('onRequest', async (req, reply) => {
    if (!req.url.startsWith('/api/')) return
    if (rules.length && !ipAllowed(req.ip, rules)) return reply.status(403).send({ error: 'Alamat ini tidak diizinkan' })
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers['x-atha-client'] !== 'web') {
      return reply.status(403).send({ error: 'Header X-Atha-Client wajib untuk perubahan data' })
    }
  })
}
