import type { ArtName } from './components/Art'
import { PROGRAMS } from './data/programs'

/* Program is the one hub: a card per selection target. Study material, tryout and
   practice live inside each program page. */

export type HubId = 'program'
export type Tone = 'lavender' | 'yellow' | 'gray' | 'orange'

export interface HubItem { path: string; title: string; desc: string; art: ArtName; tone: Tone; filter: string }
export interface Hub {
  id: HubId
  path: string
  label: string
  /** Heading split around the one highlighted word. */
  heading: [string, string, string]
  intro: string
  filters: { id: string; label: string }[]
  items: HubItem[]
}

const PROGRAM_TONE: Record<string, Tone> = { bi: 'lavender', ojk: 'yellow', lps: 'gray', telkom: 'orange', s2: 'yellow', industry: 'lavender' }

export const HUBS: Hub[] = [
  {
    id: 'program', path: '/program', label: 'Program',
    heading: ['Siapkan ', 'seleksi', ' impianmu'],
    intro: 'Satu halaman per tujuan. Syarat, materi belajar, tryout, dan latihan soal ada di dalamnya.',
    filters: [{ id: 'kerja', label: 'Kerja & BUMN' }, { id: 'studi', label: 'Studi S2' }],
    items: PROGRAMS.map((p) => ({ path: p.route, title: p.name, desc: p.tagline, art: p.id, tone: PROGRAM_TONE[p.id], filter: p.category })),
  },
]

export const hubById = (id: HubId) => HUBS.find((h) => h.id === id)!
export const hubItem = (path: string) => HUBS.flatMap((h) => h.items).find((i) => i.path === path)
