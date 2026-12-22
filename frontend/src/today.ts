import { ALTERNATIVE_SCHOLARSHIPS } from './data/scholarships'
import { ALLOC, DAY_TEMPLATES, WEEKS } from './data/roadmap'
import { addDays, daysBetween, parseISO, todayISO, TRACKS, uid, type AppState, type Task, type Track } from './store'
import { weakTopics } from './progress'
import { SOURCE_GROUPS } from './data/pathways'
import { BACKUP_KEY } from './store'
import { S } from './data/profile'

export const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
export const trackLabel = (t: string) => TRACKS.find((x) => x.id === t)?.label ?? t

export function currentWeek(start: string): number {
  return Math.floor(daysBetween(start, todayISO()) / 7) + 1
}

/** Monday..Sunday of the calendar week containing `d`. */
export function weekRange(d = todayISO()): [string, string] {
  const dow = parseISO(d).getDay()
  const mon = addDays(d, dow === 0 ? -6 : 1 - dow)
  return [mon, addDays(mon, 6)]
}

export const weeklyGoalHours = (mode: 2 | 4 | 6) => ALLOC[mode].reduce((a, b) => a + b.hours, 0)

export function minutesIn(s: AppState, from: string, to: string, track?: Track) {
  return s.sessions.filter((x) => x.date >= from && x.date <= to && (!track || x.track === track)).reduce((a, b) => a + b.minutes, 0)
}

const toMin = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return (h || 0) * 60 + (m || 0) }
export const fmtHM = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

export interface Block { key: string; start: string; end: string; track: Track; min: number; what: string; route: string }

const TRACK_ROUTE: Record<Track, string> = { bi: '/bi?tab=tryout', ojk: '/ojk?tab=tryout', ielts: '/ielts', leetcode: '/leetcode', math: '/math', ta: '/planner', s2: '/scholarships', career: '/industry' }

/** Template blocks for a date, laid out from settings.dayStart with a 10-minute break between blocks. */
export function dayBlocks(s: AppState, date = todayISO(), mode = s.settings.hoursMode): Block[] {
  const dow = parseISO(date).getDay()
  if (dow === 0) return []
  const tpl = DAY_TEMPLATES[mode].find((d) => d.day === DAYS[dow])
  if (!tpl) return []
  let t = toMin(s.settings.dayStart || '08:00')
  return tpl.blocks.map((b, i) => {
    const start = t
    t += b.min
    const block = { key: `day:${date}:${i}`, start: fmtHM(start), end: fmtHM(t), track: b.track, min: b.min, what: b.what, route: TRACK_ROUTE[b.track] }
    t += 10
    return block
  })
}

export interface Rec { text: string; route: string; why: string }

/** Rule-based next actions. Every rule names its reason so the user can judge it. */
export function recommendations(s: AppState, today = todayISO()): Rec[] {
  const out: Rec[] = []
  const week = currentWeek(s.settings.roadmapStart)
  s.settings.targets.filter((t) => { const d = daysBetween(today, t.date); return d >= 0 && d <= 14 })
    .forEach((t) => out.push({ text: `Fokus: ${t.label}`, route: '/calendar', why: `${daysBetween(today, t.date)} hari lagi` }))
  s.applications.filter((a) => a.deadline && !['terkirim', 'proses', 'diterima', 'ditolak', 'mundur'].includes(a.status) && daysBetween(today, a.deadline) >= 0 && daysBetween(today, a.deadline) <= 21)
    .forEach((a) => out.push({ text: `Selesaikan lamaran: ${a.name}`, route: '/applications', why: `tenggat ${daysBetween(today, a.deadline!)} hari lagi` }))
  const due = Object.values(s.srs).filter((x) => x.due <= today).length
  if (due > 0) out.push({ text: `Ulang ${due} kartu/soal jatuh tempo (10–20 menit)`, route: Object.entries(s.srs).some(([k, v]) => k.startsWith('lc:') && v.due <= today) ? '/leetcode?tab=review' : '/flashcards', why: 'Spaced repetition paling efektif jika tepat waktu' })
  const openMistakes = mistakeIds(s).filter((id) => s.mistakes[id]?.status !== 'resolved').length
  if (openMistakes >= 5) out.push({ text: `Ulangi soal di Mistake Notebook (${openMistakes} terbuka)`, route: '/mistakes', why: 'Soal yang pernah salah adalah sumber skor tercepat' })
  const overdue = s.tasks.filter((t) => !t.done && t.date < today).length
  if (overdue) out.push({ text: `Selesaikan atau jadwalkan ulang ${overdue} tugas terlambat`, route: '/planner', why: 'Backlog menumpuk mengganggu fokus' })
  if (!s.ieltsScores.length) out.push({ text: 'Lakukan diagnostik IELTS dan catat skor awal', route: '/ielts?tab=diagnostic', why: 'Semua rencana IELTS bergantung pada baseline' })
  const w = WEEKS[Math.min(Math.max(week, 1), 12) - 1]
  const pending = w.targets.filter((t) => !s.checks[`rm-w${w.n}:${t.id}`])
  if (pending.length) out.push({ text: `Target minggu ini: ${pending[0].label}`, route: pending[0].route ?? '/roadmap', why: `${pending.length} target minggu ${w.n} belum selesai` })
  const weak = weakTopics(s, 1)[0]
  if (weak) out.push({ text: `Latih topik lemah: ${weak.label}`, route: '/tryout', why: `akurasi ${Math.round(weak.value)}%` })
  return out
}

/** Every question id ever answered wrongly, most recent first. */
export function mistakeIds(s: AppState): string[] {
  const seen = new Set<string>()
  for (const a of [...s.attempts].reverse()) for (const id of a.wrongIds) seen.add(id)
  return [...seen]
}

export interface Attention { text: string; route: string; level: 'warn' | 'bad' | 'info' }

export function attention(s: AppState, today = todayISO()): Attention[] {
  const out: Attention[] = []
  const overdue = s.tasks.filter((t) => !t.done && t.date < today).length
  if (overdue) out.push({ text: `${overdue} tugas terlambat`, route: '/planner', level: 'bad' })
  const expiring = Object.entries(s.docs).filter(([, d]) => d.expiry && daysBetween(today, d.expiry) <= 180).length
  if (expiring) out.push({ text: `${expiring} dokumen kedaluwarsa dalam 6 bulan`, route: '/documents', level: 'warn' })
  const stale = SOURCE_GROUPS.flatMap((g) => g.keys).filter((k) => {
    const user = s.sourceChecks[k]
    const last = user && user > S[k].checked ? user : S[k].checked
    return daysBetween(last, today) > s.settings.freshnessDays
  }).length
  if (stale) out.push({ text: `${stale} sumber belum dicek ulang > ${s.settings.freshnessDays} hari`, route: '/settings/sources', level: 'warn' })
  const [mon] = weekRange(today)
  const dow = parseISO(today).getDay()
  const wkKey = `cal:${mon}`
  if ((dow === 0 || dow === 6) && !s.weekly[wkKey]?.savedAt) out.push({ text: 'Weekly Review minggu ini belum diisi', route: '/review', level: 'info' })
  s.journal.filter((d) => d.revisitOn && d.revisitOn <= today && !d.outcome).forEach((d) => out.push({ text: `Tinjau ulang keputusan: ${d.title}`, route: '/journal', level: 'info' }))
  return out
}

/** Days since the last JSON export, or null if never exported on this device. */
export function daysSinceExport(): number | null {
  try {
    const v = localStorage.getItem(BACKUP_KEY)
    return v ? daysBetween(v.slice(0, 10), todayISO()) : null
  } catch { return null }
}

export function calendarDate(value: string | null) {
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(value + 'T00:00:00Z')
    if (!Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value) return value
  }
}

export function newTask(date: string, title = '', track: Track = 'ielts', minutes = 30): Task {
  return { id: uid(), title, date, minutes, track, priority: 'sedang', done: false }
}

export interface AgendaItem {
  id: string
  date: string
  label: string
  kind: 'target' | 'application' | 'task' | 'roadmap' | 'next'
  color: string
  route: string
  sub?: string
}

/** Unified agenda: targets, application deadlines and next actions, planner tasks, and roadmap week starts. */
export function agenda(s: AppState, from: string, to: string): AgendaItem[] {
  const out: AgendaItem[] = []
  const inRange = (d?: string) => !!d && d >= from && d <= to
  for (const t of s.settings.targets) {
    if (inRange(t.date)) out.push({ id: t.id, date: t.date, label: t.label, kind: 'target', color: t.kind === 'resmi' ? 'var(--good)' : t.kind === 'perkiraan' ? 'var(--warn)' : 'var(--accent)', route: '/settings/goals', sub: t.kind })
  }
  for (const scholarship of ALTERNATIVE_SCHOLARSHIPS) {
    const deadline = scholarship.deadline
    if (deadline && inRange(deadline.date)) out.push({
      id: `scholarship:${scholarship.id}`, date: deadline.date, label: `Pendaftaran ${scholarship.name}`,
      kind: 'target', color: 'var(--good)', route: `/scholarships?tab=tidak&program=${scholarship.id}`, sub: `resmi · ${deadline.time}`,
    })
  }
  for (const a of s.applications) {
    if (inRange(a.deadline)) out.push({ id: a.id, date: a.deadline!, label: `Tenggat: ${a.name}`, kind: 'application', color: 'var(--bad)', route: '/applications' })
    if (inRange(a.nextDate) && a.nextAction) out.push({ id: a.id, date: a.nextDate!, label: `${a.nextAction} (${a.name})`, kind: 'next', color: 'var(--t-ojk)', route: '/applications' })
  }
  for (const t of s.tasks) {
    if (inRange(t.date)) out.push({ id: t.id, date: t.date, label: t.title, kind: 'task', color: `var(--t-${t.track})`, route: '/planner', sub: t.done ? 'selesai' : `${t.minutes} mnt` })
  }
  for (const w of WEEKS) {
    const d = addDays(s.settings.roadmapStart, (w.n - 1) * 7)
    const done = w.targets.filter((target) => s.checks[`rm-w${w.n}:${target.id}`]).length
    if (inRange(d)) out.push({ id: String(w.n), date: d, label: `Minggu ${w.n}: ${w.theme}`, kind: 'roadmap', color: 'var(--info)', route: `/roadmap?tab=kalender&date=${d}`, sub: `${done}/${w.targets.length} target` })
  }
  return out.sort((a, b) => a.date.localeCompare(b.date))
}
