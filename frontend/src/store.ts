import { useSyncExternalStore } from 'react'

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type Track = 'bi' | 'ojk' | 'ielts' | 'leetcode' | 'math' | 'ta' | 's2' | 'career'

/* Order = categorical chart slot (--s1..--s8). Fixed so a track keeps its chart colour everywhere. */
export const TRACKS: { id: Track; label: string }[] = [
  { id: 'bi', label: 'PCPM BI' },
  { id: 'ta', label: 'TA & Kuliah' },
  { id: 'ielts', label: 'IELTS' },
  { id: 'leetcode', label: 'LeetCode' },
  { id: 's2', label: 'S2 & Beasiswa' },
  { id: 'career', label: 'Karier swasta' },
  { id: 'math', label: 'Matematika' },
  { id: 'ojk', label: 'OJK' },
]

/** UI accent for a study track (badges/dots only, never chart fills). */
export const TRACK_ACCENT: Record<Track, string> = {
  bi: 'var(--t-bi)', ojk: 'var(--t-ojk)', ielts: 'var(--t-ielts)', leetcode: 'var(--t-leetcode)',
  math: 'var(--t-math)', ta: 'var(--t-ta)', s2: 'var(--t-s2)', career: 'var(--t-career)',
}

export type Priority = 'tinggi' | 'sedang' | 'rendah'

export interface Attempt {
  id: string
  bank: string
  title: string
  date: string // ISO
  score: number
  total: number
  durationSec: number
  perTopic: Record<string, [number, number]> // topic -> [correct, total]
  wrongIds: string[]
}

export interface IeltsScore {
  id: string
  date: string
  source: string // e.g. "Mock Cambridge 18 Test 1" / "Diagnostic"
  listening?: number
  reading?: number
  writing?: number
  speaking?: number
  official?: boolean
}

export interface SrsItem {
  due: string // YYYY-MM-DD
  interval: number // days
  ease: number
  reps: number
  lapses: number
  last?: string
}

export interface Bookmark {
  id: string
  title: string
  route: string
  created: string
}

export interface Task {
  id: string
  title: string
  date: string // YYYY-MM-DD
  minutes: number
  track: Track
  priority: Priority
  done: boolean
  note?: string
  order?: number
}

export interface Session {
  id: string
  date: string // YYYY-MM-DD
  minutes: number
  track: Track
  label?: string
}

export type DocState = 'belum' | 'proses' | 'siap' | 'perlu-update'

export interface DocStatus {
  state: DocState
  expiry?: string
  note?: string
}

export interface WeekEval {
  hours?: number
  energy?: number // 1-5
  wins?: string
  blockers?: string
  adjust?: string
  savedAt?: string
}

export interface Target {
  id: string
  label: string
  date: string
  kind: 'resmi' | 'perkiraan' | 'pribadi'
}

export type PathwayId = 'bi' | 'ojk' | 'eth' | 'um' | 'industry'
export type PriorityLetter = 'A' | 'B' | 'C' | 'D' | 'E'
export type Mastery = 0 | 1 | 2 | 3 | 4
export const MASTERY_LABELS = ['Belum mulai', 'Kenal', 'Paham', 'Bisa mengerjakan', 'Menguasai'] as const

export interface Profile {
  name: string
  shortName: string
  program: string
  gpa: number
  graduation: string // YYYY-MM-DD (perkiraan)
  thesis: string
  skills: string
  highlights: string // satu baris per poin
}

export type AppStatus = 'rencana' | 'menyiapkan' | 'terkirim' | 'proses' | 'diterima' | 'ditolak' | 'mundur'
export interface Application {
  id: string
  name: string
  pathway: PathwayId | 'scholarship' | 'other'
  status: AppStatus
  deadline?: string
  nextAction?: string
  nextDate?: string
  url?: string
  note?: string
  history: { date: string; status: AppStatus; note?: string }[]
  created: string
}

export interface Decision {
  id: string
  date: string
  title: string
  context: string
  options: string
  decision: string
  reasoning: string
  revisitOn?: string
  outcome?: string
}

export interface MistakeState {
  status: 'open' | 'resolved'
  note?: string
  resolvedAt?: string
  retries?: number
}

export interface AppState {
  version: 2
  theme: 'light' | 'dark'
  settings: {
    roadmapStart: string
    hoursMode: 2 | 4 | 6
    ieltsTarget: number
    targets: Target[]
    dayStart: string // HH:MM, first block of My Day
    priorities: Record<PathwayId, PriorityLetter>
    profile: Profile
    freshnessDays: number
  }
  checks: Record<string, boolean>
  attempts: Attempt[]
  ieltsScores: IeltsScore[]
  srs: Record<string, SrsItem>
  notes: Record<string, string>
  texts: Record<string, string> // drafts: interview answers, essays, writing
  bookmarks: Bookmark[]
  tasks: Task[]
  sessions: Session[]
  docs: Record<string, DocStatus>
  weekly: Record<string, WeekEval>
  lcLog: Record<string, { solved: boolean; attempts: number; lastRating?: string }>
  mastery: Record<string, Mastery> // e.g. "math:la-vec", "course:eth-aml", "econ:bi-policy"
  sourceChecks: Record<string, string> // source key -> date re-checked by the user
  mistakes: Record<string, MistakeState> // question id -> notebook state
  applications: Application[]
  journal: Decision[]
}

/* ------------------------------------------------------------------ */
/* Date helpers                                                        */
/* ------------------------------------------------------------------ */

export function todayISO(d = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
}

export function parseISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function addDays(s: string, n: number): string {
  const d = new Date(`${s}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export function daysBetween(a: string, b: string): number {
  return Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / 86400000)
}

export function fmtDate(s: string): string {
  if (!s) return '-'
  return parseISO(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
}

/* ------------------------------------------------------------------ */
/* Defaults                                                            */
/* ------------------------------------------------------------------ */

const KEY = 'atha-career-hub-v1'
export const BACKUP_KEY = 'atha-career-hub-last-export'

export const DEFAULT_TARGETS: Target[] = [
  { id: 't-ielts', label: 'Tes IELTS Academic (isi tanggal booking Anda)', date: '2027-03-20', kind: 'pribadi' },
  { id: 't-sidang', label: 'Target sidang TA (rekomendasi: sebelum PCPM 42 dibuka)', date: '2027-06-15', kind: 'pribadi' },
  { id: 't-lulus', label: 'Perkiraan lulus S1', date: '2027-08-31', kind: 'pribadi' },
  { id: 't-pcpm42', label: 'Perkiraan pembukaan PCPM BI 42 (pola Agt/Sep, belum diumumkan)', date: '2027-08-09', kind: 'perkiraan' },
  { id: 't-eth', label: 'Perkiraan jendela aplikasi ETH + ESOP intake HS28 (pola 1 to 30 Nov)', date: '2027-11-01', kind: 'perkiraan' },
]

export const DEFAULT_PROFILE: Profile = {
  name: 'Achmad Atha Zayyan',
  shortName: 'Atha',
  program: 'S1 Informatika, Universitas Syiah Kuala',
  gpa: 3.86,
  graduation: '2027-08-31',
  thesis: 'Perbandingan GLiNER dan Qwen untuk ekstraksi entitas DBD dari berita berbahasa Indonesia, menghubungkan wilayah dan waktu, disajikan melalui platform web.',
  skills: 'Python, SQL, Machine learning, NLP, Computer vision, Data visualization, Power BI, React, Next.js, Nuxt',
  highlights: 'Penerima Beasiswa Unggulan\nGoogle Student Ambassador 2026\nMagang Bank Indonesia KPw Aceh\nAsisten laboratorium\nDataCamp Data Analyst Associate',
}

export const DEFAULT_PRIORITIES: Record<PathwayId, PriorityLetter> = { bi: 'A', ojk: 'B', eth: 'C', um: 'D', industry: 'E' }

export function defaultState(): AppState {
  return {
    version: 2,
    theme: 'light',
    settings: {
      roadmapStart: '2026-12-21',
      hoursMode: 4,
      ieltsTarget: 6.5,
      targets: DEFAULT_TARGETS,
      dayStart: '08:00',
      priorities: DEFAULT_PRIORITIES,
      profile: DEFAULT_PROFILE,
      freshnessDays: 60,
    },
    checks: {},
    attempts: [],
    ieltsScores: [],
    srs: {},
    notes: {},
    texts: {},
    bookmarks: [],
    tasks: [],
    sessions: [],
    docs: {},
    weekly: {},
    lcLog: {},
    mastery: {},
    sourceChecks: {},
    mistakes: {},
    applications: [],
    journal: [],
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultState()
    return migrate(JSON.parse(raw))
  } catch {
    return defaultState()
  }
}

const obj = <T,>(v: unknown, d: T): T => (v && typeof v === 'object' && !Array.isArray(v) ? (v as T) : d)
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : [])

/** Accepts v1 and v2 exports. v1 math checklists (4 items per topic) become mastery levels 0–4. */
export function migrate(input: unknown): AppState {
  const base = defaultState()
  if (!input || typeof input !== 'object') return base
  const o = input as Partial<AppState> & { version?: number }
  const settingsIn = obj<Partial<AppState['settings']>>(o.settings, {})
  const checks = obj<Record<string, boolean>>(o.checks, {})
  const mastery = { ...obj<Record<string, Mastery>>(o.mastery, {}) }
  if ((o.version ?? 1) < 2) {
    const counts: Record<string, number> = {}
    for (const [k, v] of Object.entries(checks)) {
      const m = /^math-([a-z]+-[a-z]+):(read|manual|numpy|quiz)$/.exec(k)
      if (m && v) counts[m[1]] = (counts[m[1]] ?? 0) + 1
    }
    for (const [id, n] of Object.entries(counts)) if (!mastery[`math:${id}`]) mastery[`math:${id}`] = Math.min(4, n) as Mastery
  }
  return {
    ...base,
    version: 2,
    theme: o.theme === 'dark' || o.theme === 'light' ? o.theme : base.theme,
    settings: {
      ...base.settings,
      ...settingsIn,
      priorities: { ...base.settings.priorities, ...obj(settingsIn.priorities, {}) },
      profile: { ...base.settings.profile, ...obj(settingsIn.profile, {}) },
      targets: Array.isArray(settingsIn.targets) ? settingsIn.targets : base.settings.targets,
    },
    checks,
    attempts: arr(o.attempts),
    ieltsScores: arr(o.ieltsScores),
    srs: obj(o.srs, {}),
    notes: obj(o.notes, {}),
    texts: obj(o.texts, {}),
    bookmarks: arr(o.bookmarks),
    tasks: arr(o.tasks),
    sessions: arr(o.sessions),
    docs: obj(o.docs, {}),
    weekly: obj(o.weekly, {}),
    lcLog: obj(o.lcLog, {}),
    mastery,
    sourceChecks: obj(o.sourceChecks, {}),
    mistakes: obj(o.mistakes, {}),
    applications: arr(o.applications),
    journal: arr(o.journal),
  }
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

let state: AppState = load()
const listeners = new Set<() => void>()
let savedInBrowser = true

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    savedInBrowser = true
  } catch {
    savedInBrowser = false
  }
}

export function useBrowserSaveStatus() {
  return useSyncExternalStore(subscribe, () => savedInBrowser)
}

export function getState(): AppState {
  return state
}

/** Called with (prev, next) after every local change; the sync module turns the diff into server ops. */
type CommitHook = (prev: AppState, next: AppState) => void
const commitHooks = new Set<CommitHook>()
export function onCommit(h: CommitHook) {
  commitHooks.add(h)
  return () => commitHooks.delete(h)
}

function commit(next: AppState, fromRemote: boolean) {
  const prev = state
  if (next === prev) return
  state = next
  persist()
  if (!fromRemote) commitHooks.forEach((h) => h(prev, next))
  listeners.forEach((l) => l())
}

export function setState(update: (s: AppState) => AppState) {
  commit(update(state), false)
}

export function replaceState(next: unknown) {
  commit(migrate(next), false)
}

/** Apply data that came from the server: persisted locally but not echoed back as ops. */
export function applyRemoteState(next: AppState) {
  commit(next, true)
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useStore<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state))
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

export function toggleCheck(key: string, value?: boolean) {
  setState((s) => {
    const on = value ?? !s.checks[key]
    const checks = { ...s.checks }
    if (on) checks[key] = true
    else delete checks[key]
    return { ...s, checks }
  })
}

export function setMastery(key: string, level: Mastery) {
  setState((s) => {
    const mastery = { ...s.mastery }
    if (level > 0) mastery[key] = level
    else delete mastery[key]
    return { ...s, mastery }
  })
}

export function setText(key: string, value: string) {
  setState((s) => ({ ...s, texts: { ...s.texts, [key]: value } }))
}

export function setNote(key: string, value: string) {
  setState((s) => ({ ...s, notes: { ...s.notes, [key]: value } }))
}

export function addAttempt(a: Attempt) {
  setState((s) => ({ ...s, attempts: [...s.attempts, a] }))
}

export function toggleBookmark(b: Omit<Bookmark, 'created'>) {
  setState((s) => {
    const exists = s.bookmarks.some((x) => x.id === b.id)
    return {
      ...s,
      bookmarks: exists
        ? s.bookmarks.filter((x) => x.id !== b.id)
        : [...s.bookmarks, { ...b, created: new Date().toISOString() }],
    }
  })
}

export function logSession(minutes: number, track: Track, label?: string) {
  if (minutes <= 0) return
  setState((s) => ({
    ...s,
    sessions: [...s.sessions, { id: uid(), date: todayISO(), minutes: Math.round(minutes), track, label }],
  }))
}

/** Spaced repetition: simplified SM-2. rating: 0 again, 1 hard, 2 good, 3 easy */
export function reviewSrs(key: string, rating: 0 | 1 | 2 | 3) {
  setState((s) => {
    const cur: SrsItem = s.srs[key] ?? { due: todayISO(), interval: 0, ease: 2.5, reps: 0, lapses: 0 }
    let { interval, ease, reps, lapses } = cur
    if (rating === 0) {
      reps = 0
      lapses += 1
      interval = 1
      ease = Math.max(1.3, ease - 0.2)
    } else {
      reps += 1
      if (reps === 1) interval = rating === 1 ? 1 : rating === 2 ? 2 : 4
      else if (reps === 2) interval = rating === 1 ? 3 : rating === 2 ? 6 : 9
      else interval = Math.round(interval * (rating === 1 ? 1.2 : rating === 2 ? ease : ease * 1.3))
      ease = Math.max(1.3, ease + (rating === 1 ? -0.15 : rating === 3 ? 0.15 : 0))
    }
    interval = Math.min(interval, 120)
    const next: SrsItem = { due: addDays(todayISO(), interval), interval, ease, reps, lapses, last: todayISO() }
    return { ...s, srs: { ...s.srs, [key]: next } }
  })
}

export function srsDue(s: AppState, prefix?: string): string[] {
  const t = todayISO()
  return Object.entries(s.srs)
    .filter(([k, v]) => (!prefix || k.startsWith(prefix)) && v.due <= t)
    .map(([k]) => k)
}

/* ------------------------------------------------------------------ */
/* Export / import                                                     */
/* ------------------------------------------------------------------ */

export function exportJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `atha-career-hub-${todayISO()}.json`
  a.click()
  try { localStorage.setItem(BACKUP_KEY, new Date().toISOString()) } catch { /* ignore */ }
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

export async function importJSON(file: File): Promise<string> {
  const text = await file.text()
  const parsed = JSON.parse(text)
  if (!parsed || typeof parsed !== 'object' || (parsed.version !== 1 && parsed.version !== 2)) {
    throw new Error('File bukan ekspor yang valid dari aplikasi ini (version 1 atau 2).')
  }
  replaceState(parsed)
  return 'Progres berhasil diimpor.'
}

/* ------------------------------------------------------------------ */
/* Router (hash based)                                                 */
/* ------------------------------------------------------------------ */

function getHash() {
  return window.location.hash.replace(/^#/, '') || '/'
}

function subscribeHash(l: () => void) {
  window.addEventListener('hashchange', l)
  return () => window.removeEventListener('hashchange', l)
}

export function useRoute(): string {
  return useSyncExternalStore(subscribeHash, getHash)
}

export function navigate(to: string) {
  window.location.hash = to
}
