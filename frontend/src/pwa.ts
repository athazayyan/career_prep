import { useSyncExternalStore } from 'react'

/* Service worker registration, update prompt and install prompt (production builds only). */

interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
interface PwaState { updateReady: boolean; canInstall: boolean; installed: boolean }

let state: PwaState = {
  updateReady: false,
  canInstall: false,
  installed: window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true,
}
let deferred: InstallEvent | null = null
let waiting: ServiceWorker | null = null
const ls = new Set<() => void>()
const set = (p: Partial<PwaState>) => { state = { ...state, ...p }; ls.forEach((l) => l()) }
export const usePwa = () => useSyncExternalStore((l) => { ls.add(l); return () => ls.delete(l) }, () => state)

export function registerPwa() {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as InstallEvent; set({ canInstall: true }) })
  window.addEventListener('appinstalled', () => { deferred = null; set({ canInstall: false, installed: true }) })
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  // Reload only when a NEW worker replaces an existing one (user accepted the update),
  // not when the very first worker takes control after install.
  const hadController = !!navigator.serviceWorker.controller
  let reloading = false
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloading) { reloading = true; location.reload() } })
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js')
      const track = (w: ServiceWorker | null) => {
        if (!w) return
        w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) { waiting = w; set({ updateReady: true }) } })
      }
      if (reg.waiting && navigator.serviceWorker.controller) { waiting = reg.waiting; set({ updateReady: true }) }
      reg.addEventListener('updatefound', () => track(reg.installing))
      setInterval(() => { void reg.update() }, 60 * 60 * 1000)
    } catch { /* SW unsupported or blocked: the app still works online */ }
  })
}

export function applyUpdate() { waiting?.postMessage('SKIP_WAITING') }

export async function installApp() {
  if (!deferred) return
  await deferred.prompt()
  await deferred.userChoice
  deferred = null
  set({ canInstall: false })
}
