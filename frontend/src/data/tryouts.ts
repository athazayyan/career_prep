import type { Question } from './types'
import type { ProgramId } from './programs'
import { ALL_PRACTICE } from './banks'
import { classify, hashOrder } from './drill'

/* Three fixed tryouts per program, built to the reported format of the real test:
   same sections, same number of questions, same time per section, in the same order.
   Tryout 1, 2 and 3 draw different questions wherever the bank is large enough. */

type Pick = (q: Question) => boolean
export interface Part { pick: Pick; count: number }
export interface Section { name: string; minutes: number; parts: Part[] }
export interface Stage { name: string; sections: Section[] }
export interface TryoutFormat { program: ProgramId; title: string; status: 'resmi' | 'perkiraan'; note: string; stages: Stage[] }

const materi = (...names: string[]): Pick => (q) => names.includes(classify(q).materi)
const bahasan = (m: string, ...p: string[]): Pick => (q) => { const c = classify(q); return c.materi === m && p.includes(c.pembahasan) }
const any = (...picks: Pick[]): Pick => (q) => picks.some((p) => p(q))
const one = (name: string, minutes: number, pick: Pick, count: number): Section => ({ name, minutes, parts: [{ pick, count }] })

const TPD = (v: number, nm: number, l: number, mv: number, mn: number, ml: number): Stage => ({
  name: 'Tahap 1 · Tes Potensi Dasar',
  sections: [one('Verbal', mv, materi('Verbal'), v), one('Numerik', mn, materi('Numerik'), nm), one('Logika & penalaran', ml, materi('Logika'), l)],
})

const greVerbal = any(materi('GRE Verbal'), bahasan('Bahasa Inggris', 'Vocabulary'))
const greQuant = materi('GRE Quant')

export const TRYOUT_FORMATS: TryoutFormat[] = [
  {
    program: 'bi', title: 'PCPM Bank Indonesia', status: 'perkiraan',
    note: 'BI tidak mempublikasikan jumlah soal dan waktu. Tahap 1 mengikuti laporan peserta (±60–80 soal potensi dasar dalam ±90 menit). Tahap 2 bahasa Inggris mengikuti rincian yang dilaporkan untuk angkatan 41: Structure 20 soal 12,5 menit, Written Expression 20 soal 12,5 menit, Reading 20 soal 20,5 menit. Subtes diagram dan digit symbol belum tersedia di bank soal.',
    stages: [
      TPD(25, 25, 25, 25, 30, 30),
      { name: 'Tahap 2 · Pengetahuan Teknis', sections: [
        one('Pengetahuan umum & kebanksentralan', 45, materi('Kebanksentralan'), 40),
        one('Bahasa Inggris: Structure', 12.5, bahasan('Bahasa Inggris', 'Structure', 'Grammar'), 20),
        one('Bahasa Inggris: Written Expression', 12.5, bahasan('Bahasa Inggris', 'Written expression'), 20),
        one('Bahasa Inggris: Reading', 20.5, bahasan('Bahasa Inggris', 'Reading'), 20),
      ] },
    ],
  },
  {
    program: 'ojk', title: 'PCAM OJK', status: 'perkiraan',
    note: 'OJK tidak mempublikasikan jumlah soal. Urutan mengikuti tahapan PCAM: Tes Potensi Dasar, lalu Tes Kemampuan Umum. Bagian bahasa Inggris 25 menit mengikuti laporan PCAM 9; jumlah soalnya perkiraan.',
    stages: [
      TPD(20, 20, 20, 20, 25, 25),
      { name: 'Tahap 2 · Tes Kemampuan Umum', sections: [
        one('Pengetahuan sektor jasa keuangan', 45, materi('Sektor jasa keuangan', 'Kebanksentralan'), 40),
        { name: 'Bahasa Inggris', minutes: 25, parts: [{ pick: bahasan('Bahasa Inggris', 'Reading'), count: 12 }, { pick: bahasan('Bahasa Inggris', 'Vocabulary'), count: 8 }] },
      ] },
    ],
  },
  {
    program: 'lps', title: 'PCP LPS', status: 'perkiraan',
    note: 'LPS tidak mempublikasikan format tes. Struktur ini mengikuti pola seleksi lembaga keuangan sejenis (potensi dasar, pengetahuan bidang, bahasa Inggris). Pakai sebagai latihan stamina dan kecepatan.',
    stages: [
      TPD(20, 20, 20, 20, 25, 25),
      { name: 'Tahap 2 · Pengetahuan & Bahasa Inggris', sections: [
        { name: 'Penjaminan, resolusi & perbankan', minutes: 45, parts: [{ pick: materi('Penjaminan simpanan'), count: 25 }, { pick: materi('Sektor jasa keuangan'), count: 15 }] },
        { name: 'Bahasa Inggris', minutes: 25, parts: [{ pick: bahasan('Bahasa Inggris', 'Structure'), count: 8 }, { pick: bahasan('Bahasa Inggris', 'Reading'), count: 12 }] },
      ] },
    ],
  },
  {
    program: 'telkom', title: 'GPTP Telkom (Rekrutmen Bersama BUMN)', status: 'perkiraan',
    note: 'Tahap 1 Rekrutmen Bersama BUMN 2025 dilaporkan berisi ±200 butir dalam 108 menit: TKD 100 soal 73 menit, AKHLAK 90 butir 30 menit, dan Wawasan Kebangsaan 10 soal 5 menit. Tes AKHLAK asli berupa pernyataan perilaku tanpa jawaban benar/salah; di sini diganti 30 soal situasional agar bisa dinilai. Tahap 2 (bahasa Inggris dan tes bidang) jumlah soalnya perkiraan; Learning Agility tidak disimulasikan.',
    stages: [
      { name: 'Tahap 1 · TKD, AKHLAK, Wawasan Kebangsaan', sections: [
        { name: 'Tes Kemampuan Dasar', minutes: 73, parts: [{ pick: materi('Verbal'), count: 30 }, { pick: materi('Numerik'), count: 35 }, { pick: materi('Logika'), count: 35 }] },
        one('Core values AKHLAK (situasional)', 30, bahasan('BUMN & kebangsaan', 'Core values AKHLAK'), 30),
        one('Wawasan Kebangsaan', 5, bahasan('BUMN & kebangsaan', 'Wawasan kebangsaan'), 10),
      ] },
      { name: 'Tahap 2 · Bahasa Inggris & tes bidang TI', sections: [
        { name: 'Bahasa Inggris', minutes: 40, parts: [{ pick: bahasan('Bahasa Inggris', 'Structure'), count: 15 }, { pick: bahasan('Bahasa Inggris', 'Written expression'), count: 10 }, { pick: bahasan('Bahasa Inggris', 'Reading'), count: 15 }] },
        one('Pengetahuan Telkom & TI', 30, materi('Telkom & TI'), 30),
      ] },
    ],
  },
  {
    program: 's2', title: 'GRE General Test', status: 'resmi',
    note: 'Format resmi GRE sejak September 2023: Verbal dan Quantitative masing-masing dua bagian (12 soal lalu 15 soal). Di tes asli bagian kedua bersifat adaptif dan Analytical Writing (satu esai, 30 menit) dikerjakan lebih dulu; keduanya tidak disimulasikan di sini.',
    stages: [
      { name: 'Verbal & Quantitative Reasoning', sections: [
        one('Verbal Reasoning 1', 18, greVerbal, 12),
        one('Quantitative Reasoning 1', 21, greQuant, 12),
        one('Verbal Reasoning 2', 23, greVerbal, 15),
        one('Quantitative Reasoning 2', 26, greQuant, 15),
      ] },
    ],
  },
]

export const tryoutFormat = (p: ProgramId) => TRYOUT_FORMATS.find((f) => f.program === p)
export const TRYOUT_COUNT = 3
export const stageSize = (s: Stage) => ({ questions: s.sections.reduce((a, x) => a + x.parts.reduce((b, p) => b + p.count, 0), 0), minutes: s.sections.reduce((a, x) => a + x.minutes, 0) })
export const tryoutId = (p: ProgramId, t: number, s: number) => `to:${p}:${t + 1}:${s + 1}`

/** The fixed questions of one stage of one tryout. Sections never share a question;
    tryouts 1–3 take consecutive slices of each pool, so they differ when the pool allows. */
export function tryoutPaper(f: TryoutFormat, t: number, s: number): { name: string; minutes: number; questions: Question[] }[] {
  const used = new Set<string>()
  const offsets = new Map<Pick, number>()
  return f.stages[s].sections.map((sec) => {
    const questions: Question[] = []
    for (const part of sec.parts) {
      const pool = ALL_PRACTICE.filter(part.pick).sort((a, b) => hashOrder(`${f.program}:${a.id}`) - hashOrder(`${f.program}:${b.id}`))
      // Sections that reuse a pool (Verbal 1 and 2) continue where the previous one stopped.
      const before = offsets.get(part.pick) ?? 0
      const start = (t * f.stages[s].sections.filter((x) => x.parts.some((p) => p.pick === part.pick)).reduce((a, x) => a + x.parts.filter((p) => p.pick === part.pick).reduce((b, p) => b + p.count, 0), 0)) + before
      let k = 0
      while (questions.length < sec.parts.slice(0, sec.parts.indexOf(part) + 1).reduce((a, p) => a + p.count, 0) && k < pool.length) {
        const cand = pool[(start + k) % pool.length]
        k++
        if (!used.has(cand.id)) { used.add(cand.id); questions.push(cand) }
      }
      offsets.set(part.pick, before + part.count)
    }
    return { name: sec.name, minutes: sec.minutes, questions }
  })
}
