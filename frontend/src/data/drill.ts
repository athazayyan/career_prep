import type { Question } from './types'
import type { ProgramId } from './programs'
import { ALL_PRACTICE } from './banks'

/* Latihan soal is organised as Materi → Pembahasan → Paket of 20 questions.
   Packs are deterministic: the same pack always holds the same questions, so scores per pack mean something. */

export const PACK_SIZE = 20

const MATERI_ALIAS: Record<string, string> = {
  Numerik: 'Numerik', Logika: 'Logika', Verbal: 'Verbal', Figural: 'Figural',
  'Bahasa Inggris': 'Bahasa Inggris', Kebanksentralan: 'Kebanksentralan', 'Sektor jasa keuangan': 'Sektor jasa keuangan', Perbankan: 'Sektor jasa keuangan',
  Penjaminan: 'Penjaminan simpanan', 'Telkom & TI': 'Telkom & TI', BUMN: 'BUMN & kebangsaan',
  'GRE Quant': 'GRE Quant', 'GRE Verbal': 'GRE Verbal', 'SAT Math': 'SAT Math', 'SAT R&W': 'SAT Reading & Writing',
  Reading: 'IELTS', Grammar: 'IELTS', Cohesion: 'IELTS', Vocabulary: 'IELTS',
}
const BANK_MATERI: Record<string, [string, string]> = {
  bi: ['Kebanksentralan', 'Konsep & kebijakan'], 'bi-know': ['Kebanksentralan', 'Konsep & kebijakan'],
  ojk: ['Sektor jasa keuangan', 'Konsep & regulasi'], 'ojk-know': ['Sektor jasa keuangan', 'Konsep & regulasi'],
  lps: ['Penjaminan simpanan', 'Konsep & kelembagaan'], 'lps-know': ['Penjaminan simpanan', 'Konsep & kelembagaan'],
  bumn: ['BUMN & kebangsaan', 'Konsep'], telkom: ['Telkom & TI', 'Konsep'], 'telkom-know': ['Telkom & TI', 'Konsep'],
  math: ['Matematika', ''], lc: ['Coding & algoritma', ''], sql: ['Coding & algoritma', 'SQL'], course: ['Mata kuliah S2', ''],
  gre: ['GRE', ''], sat: ['SAT', ''], ielts: ['IELTS', ''], 'ielts-reading': ['IELTS', 'Reading'], 'ielts-grammar': ['IELTS', 'Grammar'],
  eng: ['Bahasa Inggris', 'Campuran'], tpd: ['Potensi dasar', 'Campuran'],
}
const cap = (t: string) => t ? t[0].toUpperCase() + t.slice(1) : t

/** Which materi and pembahasan a question belongs to. */
export function classify(q: Question): { materi: string; pembahasan: string } {
  const i = q.topic.indexOf(':')
  if (i > 0) {
    const pre = q.topic.slice(0, i).trim(), post = q.topic.slice(i + 1).trim()
    const materi = MATERI_ALIAS[pre]
    if (materi) return { materi, pembahasan: materi === 'IELTS' ? cap(pre === 'Reading' ? 'Reading' : pre === 'Vocabulary' ? 'Vocabulary' : 'Grammar') : cap(post) }
  }
  if (MATERI_ALIAS[q.topic] && ['Numerik', 'Logika', 'Verbal'].includes(q.topic)) return { materi: q.topic, pembahasan: 'Campuran' }
  const [materi, pembahasan] = BANK_MATERI[q.bank] ?? ['Lainnya', '']
  return { materi, pembahasan: pembahasan || cap(q.topic) }
}

/** Stable pseudo-random order so packs mix difficulties but never change between visits. */
export function hashOrder(key: string) {
  let h = 2166136261
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export interface DrillPack { id: string; title: string; materi: string; pembahasan: string; n: number; questions: Question[] }
export interface DrillGroup { pembahasan: string; total: number; packs: DrillPack[] }

let cache: Map<string, DrillGroup[]> | null = null
/** Materi → its pembahasan groups. Pembahasan with fewer than 20 questions are pooled as "Campuran". */
export function drillIndex(): Map<string, DrillGroup[]> {
  if (cache) return cache
  const byMateri = new Map<string, Map<string, Question[]>>()
  for (const q of ALL_PRACTICE) {
    const { materi, pembahasan } = classify(q)
    const m = byMateri.get(materi) ?? new Map<string, Question[]>()
    m.set(pembahasan, [...(m.get(pembahasan) ?? []), q])
    byMateri.set(materi, m)
  }
  cache = new Map()
  for (const [materi, groups] of byMateri) {
    const merged = new Map<string, Question[]>()
    for (const [p, qs] of groups) {
      const key = qs.length >= PACK_SIZE ? p : 'Campuran'
      merged.set(key, [...(merged.get(key) ?? []), ...qs])
    }
    const list: DrillGroup[] = []
    for (const [pembahasan, qs] of merged) {
      // A handful of leftovers is not worth a pack of its own; they stay available in tryouts.
      if (pembahasan === 'Campuran' && qs.length < 10 && merged.size > 1) continue
      const sorted = [...qs].sort((a, b) => hashOrder(a.id) - hashOrder(b.id))
      const count = Math.max(1, Math.ceil(sorted.length / PACK_SIZE))
      const packs = Array.from({ length: count }, (_, k) => {
        let chunk = sorted.slice(k * PACK_SIZE, (k + 1) * PACK_SIZE)
        // The last pack is topped up from the start of the same pembahasan so every pack has 20 questions.
        if (chunk.length < PACK_SIZE && sorted.length >= PACK_SIZE) chunk = [...chunk, ...sorted.slice(0, PACK_SIZE - chunk.length)]
        return { id: `drill:${slug(materi)}:${slug(pembahasan)}:${k + 1}`, title: `${pembahasan} · Paket ${k + 1}`, materi, pembahasan, n: k + 1, questions: chunk }
      })
      list.push({ pembahasan, total: qs.length, packs })
    }
    list.sort((a, b) => (a.pembahasan === 'Campuran' ? 1 : 0) - (b.pembahasan === 'Campuran' ? 1 : 0) || b.total - a.total)
    cache.set(materi, list)
  }
  return cache
}

/** The materi each program drills, in the order they appear. */
export const PROGRAM_MATERI: Record<ProgramId, string[]> = {
  bi: ['Verbal', 'Numerik', 'Logika', 'Kebanksentralan', 'Bahasa Inggris'],
  ojk: ['Verbal', 'Numerik', 'Logika', 'Sektor jasa keuangan', 'Kebanksentralan', 'Bahasa Inggris'],
  lps: ['Verbal', 'Numerik', 'Logika', 'Penjaminan simpanan', 'Sektor jasa keuangan', 'Bahasa Inggris'],
  telkom: ['Verbal', 'Numerik', 'Logika', 'BUMN & kebangsaan', 'Telkom & TI', 'Bahasa Inggris'],
  s2: ['GRE Quant', 'GRE Verbal', 'Matematika', 'Coding & algoritma', 'IELTS', 'SAT Math', 'SAT Reading & Writing', 'Mata kuliah S2'],
  industry: ['Coding & algoritma', 'Telkom & TI', 'Matematika'],
}
