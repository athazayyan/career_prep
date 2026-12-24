import { createHash } from 'node:crypto'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Static files from public/ that the service worker should precache. */
const PUBLIC_PRECACHE = ['/', '/index.html', '/manifest.webmanifest', '/icons/favicon-32.png', '/icons/favicon-48.png', '/icons/logo-96.png', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable-512.png', '/icons/apple-touch-icon.png']

/**
 * Emits dist/sw.js with a precache list of every built asset (hashed file names),
 * so the app shell works offline. Non-latin font subsets are left to runtime caching.
 */
function serviceWorker(): Plugin {
  return {
    name: 'career-hub-sw',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const assets = Object.keys(bundle)
        .filter((f) => !f.endsWith('.map'))
        .filter((f) => !f.endsWith('.woff2') || /latin-(wght|400|500)/.test(f) && !/latin-ext/.test(f))
        .map((f) => `/${f}`)
      const precache = [...PUBLIC_PRECACHE, ...assets]
      const version = createHash('sha256').update(precache.join('|')).digest('hex').slice(0, 12)
      const template = `/* Career Hub service worker (generated at build) */
const VERSION = ${JSON.stringify(version)}
const PRECACHE = ${JSON.stringify(precache)}
const SHELL = 'shell-' + VERSION
const RUNTIME = 'runtime-' + VERSION

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE)))
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== SHELL && key !== RUNTIME) await caches.delete(key)
    await self.clients.claim()
  })())
})

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting()
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/')) return // API is never cached: data sync handles offline

  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(async () => (await caches.match('/index.html', { ignoreSearch: true })) || Response.error()))
    return
  }
  event.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: url.pathname === '/' })
    if (hit) return hit
    const res = await fetch(req)
    if (res.ok && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/') || url.pathname.startsWith('/excalidraw/'))) {
      const c = await caches.open(RUNTIME)
      c.put(req, res.clone())
    }
    return res
  })())
})
`
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: template })
    },
  }
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
  server: {
    proxy: { '/api': { target: 'http://127.0.0.1:3000', changeOrigin: false } },
  },
  preview: {
    proxy: { '/api': { target: 'http://127.0.0.1:3000', changeOrigin: false } },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react'
          if (id.includes('lucide-react')) return 'icons'
        },
      },
    },
  },
})
