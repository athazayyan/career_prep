import type { Question } from './types'
import type { Card as FCard } from '../components/Flashcards'
import { qBI, qEnglish, qOJK, qPotensi } from './questions'
import { qIeltsGrammar, qIeltsReading } from './ielts'
import { qLC } from './leetcode'
import { qMath } from './math'
import { qCourses } from './courses'
import { BI_POOL, OJK_POOL } from './pathwayData'
import { qBUMN, qGRE, qLPS, qSAT, qTKD, qTelkom } from './questionsPrograms'

export const LPS_POOL = [...qPotensi, ...qLPS, ...qEnglish]
export const TKD_POOL = [...qTKD, ...qPotensi]
export const TELKOM_POOL = [...qTKD, ...qPotensi, ...qBUMN, ...qTelkom, ...qEnglish]

export const BANKS: { id: string; label: string; pool: Question[]; secPerQ: number; count: number }[] = [
  { id: 'bi', label: 'PCPM BI (campuran)', pool: BI_POOL, secPerQ: 60, count: 20 },
  { id: 'ojk', label: 'OJK (campuran)', pool: OJK_POOL, secPerQ: 60, count: 20 },
  { id: 'tpd', label: 'Potensi dasar saja', pool: qPotensi, secPerQ: 60, count: 15 },
  { id: 'bi-know', label: 'Pengetahuan kebanksentralan saja', pool: qBI, secPerQ: 45, count: 15 },
  { id: 'ojk-know', label: 'Pengetahuan OJK saja', pool: qOJK, secPerQ: 45, count: 15 },
  { id: 'lps', label: 'PCP LPS (campuran)', pool: LPS_POOL, secPerQ: 60, count: 25 },
  { id: 'lps-know', label: 'Pengetahuan LPS & penjaminan', pool: qLPS, secPerQ: 45, count: 15 },
  { id: 'telkom', label: 'GPTP Telkom (campuran)', pool: TELKOM_POOL, secPerQ: 60, count: 30 },
  { id: 'tkd', label: 'TKD BUMN (verbal, numerik, logika)', pool: TKD_POOL, secPerQ: 60, count: 20 },
  { id: 'bumn', label: 'AKHLAK & wawasan kebangsaan', pool: qBUMN, secPerQ: 45, count: 13 },
  { id: 'telkom-know', label: 'Pengetahuan Telkom & TI', pool: qTelkom, secPerQ: 45, count: 15 },
  { id: 'eng', label: 'Bahasa Inggris (BI/OJK/LPS/BUMN)', pool: qEnglish, secPerQ: 75, count: 7 },
  { id: 'gre', label: 'GRE (Quant & Verbal)', pool: qGRE, secPerQ: 105, count: 15 },
  { id: 'sat', label: 'SAT (Math & Reading/Writing)', pool: qSAT, secPerQ: 80, count: 15 },
  { id: 'ielts-reading', label: 'IELTS Reading mini', pool: qIeltsReading, secPerQ: 150, count: 6 },
  { id: 'ielts-grammar', label: 'IELTS grammar', pool: qIeltsGrammar, secPerQ: 45, count: 10 },
  { id: 'math', label: 'Matematika', pool: qMath, secPerQ: 90, count: 10 },
  { id: 'lc', label: 'Konsep algoritma & SQL', pool: qLC, secPerQ: 60, count: 12 },
  { id: 'course', label: 'Graduate Courses', pool: qCourses, secPerQ: 90, count: 10 },
]

export const KNOW_CARDS: FCard[] = [
  { id: 'bi1', front: 'Tujuan Bank Indonesia setelah UU 4/2023 (P2SK)', back: 'Mencapai stabilitas nilai Rupiah, memelihara stabilitas sistem pembayaran, dan turut menjaga stabilitas sistem keuangan dalam rangka mendukung pertumbuhan ekonomi yang berkelanjutan.', tag: 'BI' },
  { id: 'bi2', front: 'Apa itu BI-Rate?', back: 'Suku bunga kebijakan BI yang mencerminkan sikap kebijakan moneter dan menjadi acuan suku bunga di pasar. Ditetapkan dalam Rapat Dewan Gubernur (RDG).', tag: 'BI' },
  { id: 'bi3', front: 'Kerangka kebijakan moneter BI', back: 'Inflation Targeting Framework (ITF): target inflasi diumumkan dan suku bunga kebijakan dipakai untuk mengarahkan inflasi ke target.', tag: 'BI' },
  { id: 'bi4', front: 'Kebijakan makroprudensial: contoh instrumen', back: 'Rasio Loan to Value (LTV), Countercyclical Capital Buffer (CCyB), Rasio Intermediasi Makroprudensial (RIM), Penyangga Likuiditas Makroprudensial (PLM).', tag: 'BI' },
  { id: 'bi5', front: 'QRIS', back: 'Quick Response Code Indonesian Standard: standar nasional pembayaran berbasis kode QR, ditetapkan BI agar satu QR dapat dipakai lintas penyelenggara.', tag: 'BI' },
  { id: 'bi6', front: 'BI-FAST', back: 'Infrastruktur sistem pembayaran ritel nasional milik BI untuk transfer dana real-time, 24/7, dengan biaya rendah.', tag: 'BI' },
  { id: 'bi7', front: 'TPIP / TPID', back: 'Tim Pengendalian Inflasi Pusat / Daerah: koordinasi pemerintah (pusat/daerah) dan BI untuk pengendalian inflasi, terutama dari sisi pasokan (mis. pangan).', tag: 'BI' },
  { id: 'bi8', front: 'Transmisi kebijakan moneter: jalur utama', back: 'Jalur suku bunga, kredit, nilai tukar, harga aset, dan ekspektasi.', tag: 'BI' },
  { id: 'bi9', front: 'Operasi moneter: tujuan', back: 'Mengelola likuiditas di pasar uang agar suku bunga pasar uang sejalan dengan BI-Rate.', tag: 'BI' },
  { id: 'bi10', front: 'Inflasi inti vs volatile food vs administered prices', back: 'Inti: dipengaruhi faktor fundamental (permintaan, ekspektasi). Volatile food: harga pangan bergejolak. Administered prices: harga yang diatur pemerintah (mis. BBM, tarif).', tag: 'BI' },
  { id: 'ojk1', front: 'Fungsi OJK', back: 'Menyelenggarakan sistem pengaturan dan pengawasan yang terintegrasi terhadap seluruh kegiatan di sektor jasa keuangan.', tag: 'OJK' },
  { id: 'ojk2', front: 'Sektor yang diawasi OJK (contoh)', back: 'Perbankan, pasar modal, perasuransian, dana pensiun, lembaga pembiayaan, dan lembaga jasa keuangan lainnya (termasuk inovasi teknologi sektor keuangan / aset kripto setelah UU P2SK).', tag: 'OJK' },
  { id: 'ojk3', front: 'Perbedaan BI dan OJK (inti)', back: 'BI: moneter, sistem pembayaran, makroprudensial. OJK: pengaturan & pengawasan mikroprudensial lembaga jasa keuangan serta perlindungan konsumen.', tag: 'OJK' },
  { id: 'ojk4', front: 'Mikroprudensial vs makroprudensial', back: 'Mikro: kesehatan masing-masing lembaga (modal, likuiditas, tata kelola). Makro: risiko sistemik pada sistem keuangan secara keseluruhan.', tag: 'OJK' },
  { id: 'ojk5', front: 'KSSK', back: 'Komite Stabilitas Sistem Keuangan: Menteri Keuangan, Gubernur BI, Ketua DK OJK, dan Ketua DK LPS, untuk pencegahan & penanganan krisis sistem keuangan.', tag: 'OJK' },
  { id: 'ojk6', front: 'Perlindungan konsumen sektor jasa keuangan: contoh isu', back: 'Pinjaman online ilegal, investasi bodong, penyalahgunaan data pribadi, transparansi produk, penanganan pengaduan.', tag: 'OJK' },
]

/** Every original practice question, deduplicated by id. */
export const ALL_PRACTICE: Question[] = [...new Map(BANKS.flatMap((b) => b.pool).map((q) => [q.id, q])).values()]
export const questionById = (id: string) => ALL_PRACTICE.find((q) => q.id === id)
export const bankLabel = (id: string) => BANKS.find((b) => b.id === id)?.label ?? id
