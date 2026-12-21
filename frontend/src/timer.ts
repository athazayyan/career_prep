import { useEffect, useState, useSyncExternalStore } from 'react'
import { logSession, type Track } from './store'

/* A single global study timer so it keeps running while the user moves between pages. */
export interface TimerState {
  running: boolean
  startedAt: number | null // ms epoch of current run segment
  accMs: number // accumulated ms from previous segments
  track: Track
  label: string
  pomodoroMin: number // 0 = stopwatch
}

const KEY = 'atha-career-hub-timer'
let t: TimerState = (() => {
  try {
    const raw = localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as TimerState
  } catch { /* ignore */ }
  return { running: false, startedAt: null, accMs: 0, track: 'ielts', label: '', pomodoroMin: 25 }
})()
const ls = new Set<() => void>()
function emit() {
  try { localStorage.setItem(KEY, JSON.stringify(t)) } catch { /* ignore */ }
  ls.forEach((l) => l())
}
function set(p: Partial<TimerState>) { t = { ...t, ...p }; emit() }

export function useTimer() {
  return useSyncExternalStore((l) => { ls.add(l); return () => ls.delete(l) }, () => t)
}

export function elapsedMs(s: TimerState = t) {
  return s.accMs + (s.running && s.startedAt ? Date.now() - s.startedAt : 0)
}

export const timer = {
  start() { if (!t.running) set({ running: true, startedAt: Date.now() }) },
  pause() { if (t.running) set({ running: false, accMs: elapsedMs(), startedAt: null }) },
  reset() { set({ running: false, accMs: 0, startedAt: null }) },
  setTrack(track: Track) { set({ track }) },
  setLabel(label: string) { set({ label }) },
  setPomodoro(min: number) { set({ pomodoroMin: min }) },
  /** Stop and save the session. Returns minutes logged. */
  finish(): number {
    const min = Math.round(elapsedMs() / 60000)
    if (min >= 1) logSession(min, t.track, t.label || undefined)
    set({ running: false, accMs: 0, startedAt: null })
    return min
  },
}

/** Re-render every second while running. */
export function useTick(active: boolean) {
  const [, setN] = useState(0)
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setN((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [active])
}

let pomodoroNotified = false
export function checkPomodoro(onDone: () => void) {
  if (!t.pomodoroMin) return
  const done = elapsedMs() >= t.pomodoroMin * 60000
  if (done && t.running && !pomodoroNotified) { pomodoroNotified = true; onDone() }
  if (!done) pomodoroNotified = false
}
