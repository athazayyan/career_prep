import type { PathwayId } from '../store'
import { BANKS } from './banks'

/* The program catalog: one card per selection target, each with its own page and tryout packages. */

export type ProgramId = 'bi' | 'ojk' | 'lps' | 'telkom' | 's2' | 'industry'
export type ProgramTile = 'purple' | 'yellow' | 'mist' | 'ink'

export interface Program {
  id: ProgramId
  name: string
  org: string
  category: 'kerja' | 'studi'
  tag: string
  route: string
  tile: ProgramTile
  tagline: string
  /** Pathways whose readiness and priority this program reuses. */
  pathways: PathwayId[]
  /** Bank ids from BANKS, first one is the full simulation. */
  packages: string[]
}

export const PROGRAMS: Program[] = [
  { id: 'bi', name: 'PCPM Bank Indonesia', org: 'Bank Indonesia', category: 'kerja', tag: 'Bank sentral', route: '/bi', tile: 'purple',
    tagline: 'Potensi dasar, kebanksentralan, bahasa Inggris, wawancara.', pathways: ['bi'], packages: ['bi', 'tpd', 'bi-know', 'eng'] },
  { id: 'ojk', name: 'PCAM OJK', org: 'Otoritas Jasa Keuangan', category: 'kerja', tag: 'Regulator', route: '/ojk', tile: 'yellow',
    tagline: 'Potensi dasar, perbankan, pasar modal, IKNB, perlindungan konsumen.', pathways: ['ojk'], packages: ['ojk', 'tpd', 'ojk-know', 'eng'] },
  { id: 'lps', name: 'PCP LPS', org: 'Lembaga Penjamin Simpanan', category: 'kerja', tag: 'Penjaminan', route: '/lps', tile: 'mist',
    tagline: 'Penjaminan simpanan, resolusi bank, potensi dasar, bahasa Inggris.', pathways: [], packages: ['lps', 'tpd', 'lps-know', 'eng'] },
  { id: 'telkom', name: 'GPTP Telkom Indonesia', org: 'Telkom Indonesia', category: 'kerja', tag: 'BUMN', route: '/telkom', tile: 'ink',
    tagline: 'TKD BUMN, AKHLAK, wawasan kebangsaan, pengetahuan Telkom & TI.', pathways: [], packages: ['telkom', 'tkd', 'bumn', 'telkom-know', 'eng'] },
  { id: 's2', name: 'Studi S2: ETH & UM', org: 'ETH Zürich · Universiti Malaya', category: 'studi', tag: 'S2', route: '/s2', tile: 'purple',
    tagline: 'Matematika, coding, GRE, SAT, IELTS, berkas aplikasi.', pathways: ['eth', 'um'], packages: ['math', 'lc', 'gre', 'sat', 'ielts-reading', 'course'] },
  { id: 'industry', name: 'Industri: Data, ML, SWE', org: 'Perusahaan teknologi', category: 'kerja', tag: 'Industri', route: '/industry', tile: 'yellow',
    tagline: 'CV, SQL, coding interview, portofolio.', pathways: ['industry'], packages: ['lc', 'math', 'telkom-know'] },
]

export const programById = (id: ProgramId) => PROGRAMS.find((p) => p.id === id)!

export function programQuestionCount(p: Program) {
  return new Set(p.packages.flatMap((id) => BANKS.find((b) => b.id === id)?.pool.map((q) => q.id) ?? [])).size
}

export const bankById = (id: string) => BANKS.find((b) => b.id === id)
