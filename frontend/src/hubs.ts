import type { ArtName } from './components/Art'
import { PROGRAMS } from './data/programs'

/* The whole app is four places: Hari ini, Program, Belajar, Rencana.
   Each hub lists its destinations once, as cards; the top bar only links to the hubs. */

export type HubId = 'program' | 'belajar' | 'rencana'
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
    intro: 'Satu halaman per tujuan: syarat, tahapan, materi, dan tryout lengkap di dalamnya.',
    filters: [{ id: 'kerja', label: 'Kerja & BUMN' }, { id: 'studi', label: 'Studi S2' }],
    items: PROGRAMS.map((p) => ({ path: p.route, title: p.name, desc: p.tagline, art: p.id, tone: PROGRAM_TONE[p.id], filter: p.category })),
  },
  {
    id: 'belajar', path: '/belajar', label: 'Belajar',
    heading: ['Belajar ', 'sedikit', ' setiap hari'],
    intro: 'Materi, latihan soal, dan catatanmu ada di satu tempat.',
    filters: [{ id: 'materi', label: 'Materi' }, { id: 'latihan', label: 'Latihan' }, { id: 'catatan', label: 'Catatan' }],
    items: [
      { path: '/ielts', title: 'IELTS', desc: 'Listening, reading, writing, dan speaking.', art: 'ielts', tone: 'lavender', filter: 'materi' },
      { path: '/math', title: 'Matematika', desc: 'Aljabar linier, kalkulus, probabilitas, optimisasi.', art: 'math', tone: 'yellow', filter: 'materi' },
      { path: '/leetcode', title: 'LeetCode', desc: 'Pola soal coding dengan pengulangan berjarak.', art: 'leetcode', tone: 'gray', filter: 'materi' },
      { path: '/courses', title: 'Mata kuliah S2', desc: 'Persiapan mata kuliah ETH dan UM.', art: 'courses', tone: 'orange', filter: 'materi' },
      { path: '/technical', title: 'Technical skills', desc: 'Python, SQL, data, dan machine learning.', art: 'technical', tone: 'yellow', filter: 'materi' },
      { path: '/econ', title: 'Ekonomi & keuangan', desc: 'Makro, kebanksentralan, dan sektor jasa keuangan.', art: 'econ', tone: 'lavender', filter: 'materi' },
      { path: '/tryout', title: 'Tryout', desc: 'Semua paket soal, mode latihan atau ujian.', art: 'tryout', tone: 'orange', filter: 'latihan' },
      { path: '/questions', title: 'Bank soal', desc: 'Telusuri semua soal beserta pembahasannya.', art: 'questions', tone: 'gray', filter: 'latihan' },
      { path: '/flashcards', title: 'Flashcards', desc: 'Ulangi konsep dan kosakata yang jatuh tempo.', art: 'flashcards', tone: 'lavender', filter: 'latihan' },
      { path: '/interview', title: 'Latihan wawancara', desc: 'Pertanyaan BI, OJK, dan industri dengan draf jawaban.', art: 'interview', tone: 'yellow', filter: 'latihan' },
      { path: '/mistakes', title: 'Buku kesalahan', desc: 'Soal yang pernah salah, untuk ditinjau ulang.', art: 'mistakes', tone: 'gray', filter: 'latihan' },
      { path: '/notes', title: 'Catatan', desc: 'Buku catatan teks dan tulisan tangan.', art: 'notes', tone: 'orange', filter: 'catatan' },
      { path: '/kosakata', title: 'Kosakata', desc: 'Kata dan frasa baru beserta contohnya.', art: 'kosakata', tone: 'lavender', filter: 'catatan' },
    ],
  },
  {
    id: 'rencana', path: '/rencana', label: 'Rencana',
    heading: ['Atur ', 'langkah', ' berikutnya'],
    intro: 'Jadwal, berkas lamaran, dan progres belajarmu dari minggu ke minggu.',
    filters: [{ id: 'jadwal', label: 'Jadwal' }, { id: 'lamaran', label: 'Lamaran' }, { id: 'progres', label: 'Progres' }],
    items: [
      { path: '/planner', title: 'Rencana belajar', desc: 'Susun tugas harian dan mingguan.', art: 'planner', tone: 'lavender', filter: 'jadwal' },
      { path: '/roadmap', title: 'Roadmap 90 hari', desc: 'Target per minggu selama 12 minggu.', art: 'roadmap', tone: 'yellow', filter: 'jadwal' },
      { path: '/calendar', title: 'Kalender', desc: 'Tugas, tenggat, dan tanggal penting per bulan.', art: 'calendar', tone: 'gray', filter: 'jadwal' },
      { path: '/scholarships', title: 'Beasiswa', desc: 'LPDP, ESOP, dan beasiswa lain beserta syaratnya.', art: 'scholarships', tone: 'orange', filter: 'lamaran' },
      { path: '/documents', title: 'Dokumen', desc: 'Status dan masa berlaku berkas.', art: 'documents', tone: 'yellow', filter: 'lamaran' },
      { path: '/applications', title: 'Lamaran', desc: 'Lacak setiap lamaran dari daftar sampai hasil.', art: 'applications', tone: 'lavender', filter: 'lamaran' },
      { path: '/analytics', title: 'Progres belajar', desc: 'Jam belajar, akurasi, dan tren mingguan.', art: 'analytics', tone: 'orange', filter: 'progres' },
      { path: '/review', title: 'Review mingguan', desc: 'Lihat minggu lalu, rencanakan minggu depan.', art: 'review', tone: 'gray', filter: 'progres' },
      { path: '/readiness', title: 'Kesiapan', desc: 'Seberapa siap kamu untuk setiap tujuan.', art: 'readiness', tone: 'lavender', filter: 'progres' },
      { path: '/journal', title: 'Jurnal keputusan', desc: 'Catat pilihan penting dan alasannya.', art: 'journal', tone: 'yellow', filter: 'progres' },
    ],
  },
]

export const hubById = (id: HubId) => HUBS.find((h) => h.id === id)!
export const hubItem = (path: string) => HUBS.flatMap((h) => h.items).find((i) => i.path === path)
