import type { Kind } from '../components/ui'
import type { PathwayId } from '../store'
import { S } from './profile'

export type SourceKey = keyof typeof S

export interface PathwayDef {
  id: PathwayId
  name: string
  short: string
  subtitle: string
  color: string // CSS var for UI accents only
  route: string
  /** Next recruitment / application window, worded exactly as the sources allow. */
  next: { text: string; kind: Kind; targetId?: string }
  sources: SourceKey[]
}

export const PATHWAYS: PathwayDef[] = [
  {
    id: 'bi', name: 'Bank Indonesia', short: 'BI', color: 'var(--t-bi)', route: '/bi',
    subtitle: 'PCPM (Program Pendidikan Calon Pegawai Muda) Bank Indonesia',
    next: { text: 'PCPM 42 belum diumumkan. Pola PCPM 40 dan 41: pendaftaran Agustus–September.', kind: 'perkiraan', targetId: 't-pcpm42' },
    sources: ['pcpm41', 'liputanPcpm41', 'kompasPcpm40', 'jadipcpmJumlah', 'biRate', 'biTkm', 'biWeb'],
  },
  {
    id: 'ojk', name: 'Otoritas Jasa Keuangan', short: 'OJK', color: 'var(--t-ojk)', route: '/ojk',
    subtitle: 'PCAM (Pendidikan Calon Asisten Manajer) OJK',
    next: { text: 'PCAM 10 belum diumumkan. PCAM 9: pendaftaran 21–27 Nov 2025.', kind: 'historis' },
    sources: ['detikOjk', 'kompasOjk', 'ojkWeb'],
  },
  {
    id: 'eth', name: 'ETH Zürich', short: 'ETH', color: 'var(--t-eth)', route: '/eth',
    subtitle: 'MSc Computer Science (Machine Intelligence) · MSc Data Science',
    next: { text: 'Intake HS 2028: pola jendela aplikasi 1–30 Nov 2027 (pemegang S1 non-Swiss).', kind: 'perkiraan', targetId: 't-eth' },
    sources: ['ethCs', 'ethDs', 'ethDates', 'ethLang', 'ethMinGrade', 'ethEsop', 'ethFees', 'ethCostPdf', 'ethCsMaster', 'ethDsMaster', 'ethVvz', 'ethAidGuide'],
  },
  {
    id: 'um', name: 'Universiti Malaya', short: 'UM', color: 'var(--t-um)', route: '/um',
    subtitle: 'FSKTM: Master of AI · Data Science · Applied Computing',
    next: { text: 'Intake Maret dan Oktober. Jendela internasional Okt 2027 belum tampil saat pengecekan.', kind: 'perkiraan' },
    sources: ['umAi', 'umDs', 'umAc', 'umFees', 'umEntry', 'umApply', 'umFaq', 'umIntl', 'umAid', 'umss'],
  },
  {
    id: 'industry', name: 'Industry Careers', short: 'IND', color: 'var(--t-industry)', route: '/industry',
    subtitle: 'Data Scientist · ML/AI Engineer · Data Analyst · Software Engineer',
    next: { text: 'Rekrutmen berjalan sepanjang tahun. Program graduate/MT umumnya punya jendela sendiri.', kind: 'rekomendasi' },
    sources: [],
  },
]

export const pathwayById = (id: PathwayId) => PATHWAYS.find((p) => p.id === id)!

/** Source keys grouped for the Sources & Verification page. */
export const SOURCE_GROUPS: { label: string; keys: SourceKey[] }[] = [
  ...PATHWAYS.filter((p) => p.sources.length).map((p) => ({ label: p.name, keys: p.sources })),
  { label: 'Lembaga Penjamin Simpanan', keys: ['lpsPcp', 'kompasLps25', 'disnakerjaLps25'] },
  { label: 'Telkom Indonesia', keys: ['telkom250', 'detikTelkom21', 'itsTelkom'] },
  { label: 'Tes standar (GRE & SAT)', keys: ['greGlance', 'greScores', 'satFormat', 'satScores'] },
  { label: 'Beasiswa', keys: ['lpdpPolicy', 'lpdpReg', 'lpdpHelp', 'kompasLpdp31', 'tempoLpdp', 'sgES', 'mis', 'kemenagBU', 'bpsdmAceh', 'zks'] },
  { label: 'IELTS', keys: ['ieltsOrg', 'ieltsBC', 'ieltsIdp'] },
]
