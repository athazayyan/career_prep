import type { AppState, PathwayId } from './store'
import { MATH_TOPICS } from './data/math'
import { COURSES } from './data/courses'
import { ECON_MODULES } from './data/econ'
import { BI_DOCS, BI_INTERVIEW, ETH_CHECK, INDUSTRY_INTERVIEW, OJK_DOCS, OJK_INTERVIEW, UM_CHECK } from './data/pathwayData'
import { LC_ALL, latestIelts } from './progress'

/*
  Readiness = weighted average of shared competencies (0..1). It is an activity-based indicator
  computed only from what the user recorded here (mastery self-ratings, tryout accuracy, checklists,
  IELTS scores). It is NOT an admission probability. Missing data counts as 0.
*/

export type CompetencyId =
  | 'linalg' | 'calculus' | 'probstat' | 'optim' | 'discrete' | 'algo' | 'ml'
  | 'english' | 'reasoning' | 'macro' | 'finreg' | 'interview' | 'portfolio' | 'docs'

export interface Competency { id: CompetencyId; label: string; route: string; how: string }

export const COMPETENCIES: Competency[] = [
  { id: 'linalg', label: 'Aljabar linier', route: '/math', how: 'Naikkan level mastery topik aljabar linier' },
  { id: 'calculus', label: 'Kalkulus', route: '/math', how: 'Naikkan level mastery topik kalkulus' },
  { id: 'probstat', label: 'Probabilitas & statistika', route: '/math', how: 'Naikkan level mastery topik probabilitas & statistika' },
  { id: 'optim', label: 'Optimisasi', route: '/math', how: 'Naikkan level mastery topik optimisasi' },
  { id: 'discrete', label: 'Matematika diskrit', route: '/math', how: 'Naikkan level mastery topik diskrit' },
  { id: 'algo', label: 'Algoritma & struktur data', route: '/leetcode', how: 'Selesaikan soal roadmap LeetCode dan kuis konsep' },
  { id: 'ml', label: 'Machine learning lanjut', route: '/courses', how: 'Kerjakan tracker graduate courses dan set mastery-nya' },
  { id: 'english', label: 'Bahasa Inggris', route: '/ielts', how: 'Catat skor mock IELTS lengkap 4 komponen' },
  { id: 'reasoning', label: 'Penalaran (TPD)', route: '/tryout', how: 'Kerjakan tryout potensi dasar (verbal, numerik, logika)' },
  { id: 'macro', label: 'Ekonomi makro & kebanksentralan', route: '/econ', how: 'Naikkan mastery modul BI dan kerjakan tryout pengetahuan BI' },
  { id: 'finreg', label: 'Regulasi sektor jasa keuangan', route: '/econ', how: 'Naikkan mastery modul OJK dan kerjakan tryout pengetahuan OJK' },
  { id: 'interview', label: 'Wawancara', route: '/interview', how: 'Tulis draf jawaban STAR untuk pertanyaan wawancara' },
  { id: 'portfolio', label: 'Portofolio & CV', route: '/industry?tab=portofolio', how: 'Selesaikan checklist proyek portofolio dan CV' },
  { id: 'docs', label: 'Dokumen aplikasi', route: '/documents', how: 'Lengkapi checklist dokumen jalur ini' },
]
export const competencyById = (id: CompetencyId) => COMPETENCIES.find((c) => c.id === id)!

export const WEIGHTS: Record<PathwayId, Partial<Record<CompetencyId, number>>> = {
  bi: { reasoning: 0.25, macro: 0.25, english: 0.15, interview: 0.15, docs: 0.1, finreg: 0.1 },
  ojk: { reasoning: 0.25, finreg: 0.25, macro: 0.1, english: 0.15, interview: 0.15, docs: 0.1 },
  eth: { linalg: 0.14, calculus: 0.1, probstat: 0.14, optim: 0.1, discrete: 0.08, ml: 0.14, algo: 0.05, english: 0.15, docs: 0.1 },
  um: { ml: 0.25, probstat: 0.1, algo: 0.1, english: 0.2, docs: 0.2, linalg: 0.05, portfolio: 0.1 },
  industry: { algo: 0.25, ml: 0.2, probstat: 0.1, portfolio: 0.25, interview: 0.1, english: 0.1 },
}

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
const countPrefix = (c: AppState['checks'], p: string) => Object.keys(c).filter((k) => c[k] && k.startsWith(p)).length

/** Accuracy on matching topics across all attempts, shrunk towards 0 until `full` questions are answered. */
export function topicAccuracy(s: AppState, match: (bank: string, topic: string) => boolean, full = 40) {
  let c = 0, n = 0
  for (const a of s.attempts) for (const [t, [ci, ni]] of Object.entries(a.perTopic)) if (match(a.bank, t)) { c += ci; n += ni }
  return { acc: n ? c / n : 0, n, value: n ? (c / n) * Math.min(1, n / full) : 0 }
}

const mathArea = (s: AppState, prefix: string) => avg(MATH_TOPICS.filter((t) => t.id.startsWith(prefix)).map((t) => (s.mastery[`math:${t.id}`] ?? 0) / 4))
const econ = (s: AppState, prefix: string) => avg(ECON_MODULES.filter((m) => m.id.startsWith(prefix) || (prefix === 'bi' && m.id === 'macro')).map((m) => (s.mastery[`econ:${m.id}`] ?? 0) / 4))
const isTpd = (t: string) => /^(Logika|Numerik|Verbal)/.test(t)
const BI_TOPICS = /^(Kebijakan moneter|Ekonomi|Kebanksentralan|Sistem pembayaran|Stabilitas|Stabilisasi|Pengelolaan uang|Digitalisasi)/
const OJK_TOPICS = /^(Kelembagaan OJK|Perbankan|Pasar modal|IKNB|Literasi|Perlindungan|Data & teknologi)/

const drafted = (s: AppState, prefix: string, ids: { id: string }[]) => ids.filter((i) => (s.texts[`${prefix}:${i.id}`] ?? '').trim().length > 40).length

function courseProgress(s: AppState) {
  return avg(COURSES.map((c) => {
    const items = c.relearn.length + c.exercises.length + 2
    return Math.max((s.mastery[`course:${c.id}`] ?? 0) / 4, countPrefix(s.checks, `course-${c.id}:`) / items)
  }))
}

export function docsScore(s: AppState, p: PathwayId) {
  const c = s.checks
  if (p === 'bi') return countPrefix(c, 'bi-doc:') / BI_DOCS.length
  if (p === 'ojk') return countPrefix(c, 'ojk-doc:') / OJK_DOCS.length
  if (p === 'eth') return countPrefix(c, 'eth-doc:') / ETH_CHECK.length
  if (p === 'um') return countPrefix(c, 'um-doc:') / UM_CHECK.length
  return (countPrefix(c, 'cv:') / 7 + countPrefix(c, 'job:') / 6) / 2
}

export interface CompScore { value: number; evidence: string }

/** Score of every shared competency. `docs` is pathway-specific and filled in by readiness(). */
export function competencyScores(s: AppState): Record<Exclude<CompetencyId, 'docs'>, CompScore> {
  const ielts = latestIelts(s)
  const eng = topicAccuracy(s, (b, t) => b === 'eng' || t.startsWith('Bahasa Inggris'), 20)
  const tpd = topicAccuracy(s, (_, t) => isTpd(t))
  const biAcc = topicAccuracy(s, (_, t) => BI_TOPICS.test(t))
  const ojkAcc = topicAccuracy(s, (_, t) => OJK_TOPICS.test(t))
  const lcAcc = topicAccuracy(s, (b) => b === 'lc', 24)
  const solved = LC_ALL.filter((p) => s.lcLog[p.slug]?.solved).length
  const biKnow = countPrefix(s.checks, 'bi-know:') / 6
  const ojkKnow = countPrefix(s.checks, 'ojk-know:') / 6
  const allInt = BI_INTERVIEW.length + OJK_INTERVIEW.length + INDUSTRY_INTERVIEW.length
  const nInt = drafted(s, 'bi-int', BI_INTERVIEW) + drafted(s, 'ojk-int', OJK_INTERVIEW) + drafted(s, 'priv', INDUSTRY_INTERVIEW)
  const proj = countPrefix(s.checks, 'proj-') / 20
  const cv = countPrefix(s.checks, 'cv:') / 7
  const pct = (v: number) => `${Math.round(v * 100)}%`
  const m = (prefix: string, label: string) => {
    const v = mathArea(s, prefix)
    return { value: v, evidence: `rata-rata mastery ${label}: ${pct(v)}` }
  }
  const englishVal = Math.max(ielts ? ielts / s.settings.ieltsTarget : 0, eng.value * 0.8)
  return {
    linalg: m('la-', 'aljabar linier'),
    calculus: m('ca-', 'kalkulus'),
    probstat: m('pr-', 'probabilitas & statistika'),
    optim: m('op-', 'optimisasi'),
    discrete: m('di-', 'diskrit'),
    algo: { value: 0.7 * (solved / LC_ALL.length) + 0.3 * lcAcc.value, evidence: `${solved}/${LC_ALL.length} soal roadmap selesai · kuis ${lcAcc.n ? pct(lcAcc.acc) : 'belum ada'}` },
    ml: { value: courseProgress(s), evidence: `progres tracker graduate courses ${pct(courseProgress(s))}` },
    english: { value: englishVal, evidence: ielts ? `IELTS terakhir ${ielts} vs target ${s.settings.ieltsTarget}` : eng.n ? `belum ada skor IELTS · akurasi soal bahasa Inggris ${pct(eng.acc)} (${eng.n} soal)` : 'belum ada skor IELTS' },
    reasoning: { value: tpd.value, evidence: tpd.n ? `akurasi TPD ${pct(tpd.acc)} dari ${tpd.n} soal (penuh setelah 40 soal)` : 'belum ada tryout potensi dasar' },
    macro: { value: 0.5 * econ(s, 'bi') + 0.3 * biAcc.value + 0.2 * biKnow, evidence: `mastery modul BI ${pct(econ(s, 'bi'))} · akurasi ${biAcc.n ? pct(biAcc.acc) : '-'} · checklist ${pct(biKnow)}` },
    finreg: { value: 0.5 * econ(s, 'ojk') + 0.3 * ojkAcc.value + 0.2 * ojkKnow, evidence: `mastery modul OJK ${pct(econ(s, 'ojk'))} · akurasi ${ojkAcc.n ? pct(ojkAcc.acc) : '-'} · checklist ${pct(ojkKnow)}` },
    interview: { value: nInt / allInt, evidence: `${nInt}/${allInt} draf jawaban ditulis` },
    portfolio: { value: 0.6 * proj + 0.4 * cv, evidence: `proyek ${pct(proj)} · CV ${pct(cv)}` },
  }
}

export interface ReadinessPart { id: CompetencyId; label: string; weight: number; value: number; gain: number; evidence: string; route: string; how: string }
export interface Readiness { id: PathwayId; value: number; parts: ReadinessPart[] }

export function readiness(s: AppState, p: PathwayId, scores = competencyScores(s)): Readiness {
  const parts = Object.entries(WEIGHTS[p]).map(([id, w]) => {
    const c = competencyById(id as CompetencyId)
    const sc = id === 'docs' ? { value: docsScore(s, p), evidence: `checklist dokumen ${Math.round(docsScore(s, p) * 100)}%` } : scores[id as Exclude<CompetencyId, 'docs'>]
    const value = clamp(sc.value)
    return { id: c.id, label: c.label, weight: w!, value, gain: w! * (1 - value), evidence: sc.evidence, route: id === 'docs' ? docsRoute(p) : c.route, how: c.how }
  })
  return { id: p, value: parts.reduce((a, x) => a + x.weight * x.value, 0), parts }
}

export const docsRoute = (p: PathwayId) => ({ bi: '/bi?tab=berkas', ojk: '/ojk?tab=berkas', eth: '/eth?tab=aplikasi', um: '/um?tab=checklist', industry: '/industry?tab=cv' })[p]

export function allReadiness(s: AppState) {
  const scores = competencyScores(s)
  return (['bi', 'ojk', 'eth', 'um', 'industry'] as PathwayId[]).map((p) => readiness(s, p, scores))
}

/** Parts that would raise readiness the most if completed, largest weighted gap first. */
export const topGains = (r: Readiness, n = 3) => [...r.parts].sort((a, b) => b.gain - a.gain).filter((x) => x.gain > 0.005).slice(0, n)
