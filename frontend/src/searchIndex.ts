import { MATH_TOPICS, qMath } from './data/math'
import { LC_TOPICS, qLC } from './data/leetcode'
import { COURSES } from './data/courses'
import { ALTERNATIVE_SCHOLARSHIPS, SCHOLARSHIPS } from './data/scholarships'
import { ALL_QUESTIONS } from './data/questions'
import { WEEKS } from './data/roadmap'

export interface SearchItem { kind: string; title: string; route: string; sub?: string }

const PAGES: SearchItem[] = [
  { kind: 'Halaman', title: 'Hari ini', route: '/today', sub: 'fokus hari ini, timer, agenda, catatan cepat' },
  { kind: 'Halaman', title: 'Belajar', route: '/belajar', sub: 'materi, latihan soal, catatan, kosakata' },
  { kind: 'Halaman', title: 'Rencana', route: '/rencana', sub: 'jadwal, lamaran, beasiswa, progres' },
  { kind: 'Halaman', title: 'Overview', route: '/overview', sub: 'ringkasan hari ini, KPI, tenggat, readiness' },
  { kind: 'Halaman', title: 'Study Planner', route: '/planner', sub: 'tugas, timer, pomodoro' },
  { kind: 'Halaman', title: 'Catatan', route: '/notes', sub: 'teks, tulisan tangan, kategori' },
  { kind: 'Halaman', title: 'Kosakata', route: '/kosakata', sub: 'kata & frasa baru, statistik' },
  { kind: 'Halaman', title: 'Roadmap 90 Hari', route: '/roadmap', sub: 'target mingguan, jadwal harian 2/4/6 jam, catch-up' },
  { kind: 'Halaman', title: 'Bank Indonesia (PCPM)', route: '/bi', sub: 'syarat, timeline, materi, tryout, wawancara, kasus' },
  { kind: 'Halaman', title: 'OJK (PCAM)', route: '/ojk', sub: 'syarat, tahapan, materi, tryout, wawancara' },
  { kind: 'Halaman', title: 'Program', route: '/program', sub: 'katalog program seleksi, paket tryout' },
  { kind: 'Halaman', title: 'PCP LPS', route: '/lps', sub: 'Lembaga Penjamin Simpanan, penjaminan, resolusi bank, tryout' },
  { kind: 'Halaman', title: 'GPTP Telkom Indonesia', route: '/telkom', sub: 'Great People Trainee Program, TKD BUMN, AKHLAK, TI, tryout' },
  { kind: 'Halaman', title: 'Studi S2', route: '/s2', sub: 'ETH, UM, matematika, coding, GRE, SAT' },
  { kind: 'Halaman', title: 'ETH Zürich', route: '/eth', sub: 'Studi S2: MSc CS Machine Intelligence, MSc Data Science, ESOP, biaya' },
  { kind: 'Halaman', title: 'Universiti Malaya', route: '/um', sub: 'Studi S2: Master of AI, Data Science, Applied Computing' },
  { kind: 'Halaman', title: 'GRE', route: '/s2/gre', sub: 'Studi S2: format, quant, verbal, tryout' },
  { kind: 'Halaman', title: 'SAT', route: '/s2/sat', sub: 'Studi S2: format, math, reading & writing, tryout' },
  { kind: 'Halaman', title: 'Industry Careers', route: '/industry', sub: 'data scientist, ML engineer, AI engineer, CV, SQL' },
  { kind: 'Halaman', title: 'IELTS', route: '/ielts', sub: 'diagnostik, listening, reading, writing, speaking, vocab, skor' },
  { kind: 'Halaman', title: 'Mathematics', route: '/math', sub: 'aljabar linier, kalkulus, probabilitas, optimisasi, diskrit' },
  { kind: 'Halaman', title: 'LeetCode', route: '/leetcode', sub: 'roadmap, spaced repetition' },
  { kind: 'Halaman', title: 'Technical Skills', route: '/technical', sub: 'Python SQL data machine learning rekayasa' },
  { kind: 'Halaman', title: 'Graduate Courses', route: '/courses', sub: 'mata kuliah ETH & UM' },
  { kind: 'Halaman', title: 'Financial & Economic Literacy', route: '/econ', sub: 'makro, kebanksentralan, OJK, mastery' },
  { kind: 'Halaman', title: 'Tryout', route: '/tryout', sub: 'semua bank soal, mode ujian' },
  { kind: 'Halaman', title: 'Question Bank', route: '/questions', sub: 'telusuri semua soal latihan' },
  { kind: 'Halaman', title: 'Flashcards', route: '/flashcards', sub: 'IELTS vocab, konsep BI/OJK' },
  { kind: 'Halaman', title: 'Interview Practice', route: '/interview', sub: 'BI, OJK, industri' },
  { kind: 'Halaman', title: 'Mistake Notebook', route: '/mistakes', sub: 'soal yang pernah salah' },
  { kind: 'Halaman', title: 'Scholarships', route: '/scholarships', sub: 'LPDP, ESOP, UMSS' },
  { kind: 'Halaman', title: 'Documents', route: '/documents', sub: 'status & kedaluwarsa dokumen' },
  { kind: 'Halaman', title: 'Application Tracker', route: '/applications', sub: 'status lamaran, tenggat, aksi berikutnya' },
  { kind: 'Halaman', title: 'Kalender', route: '/calendar', sub: 'agenda, planning, roadmap, tenggat, ekspor .ics' },
  { kind: 'Halaman', title: 'Progress Analytics', route: '/analytics', sub: 'grafik jam, skor, topik lemah' },
  { kind: 'Halaman', title: 'Weekly Review', route: '/review', sub: 'evaluasi mingguan' },
  { kind: 'Halaman', title: 'Readiness Assessment', route: '/readiness', sub: 'kesiapan per jalur, kompetensi bersama' },
  { kind: 'Halaman', title: 'Decision Journal', route: '/journal', sub: 'catatan keputusan & tinjauan ulang' },
  { kind: 'Halaman', title: 'Personal Profile', route: '/settings/profile', sub: 'nama, IPK, TA, pencapaian' },
  { kind: 'Halaman', title: 'Goals & Preferences', route: '/settings/goals', sub: 'prioritas, mode jam, target, tanggal penting' },
  { kind: 'Halaman', title: 'Sources & Verification', route: '/settings/sources', sub: 'sumber resmi, kesegaran data' },
  { kind: 'Halaman', title: 'Backup & Restore', route: '/settings/backup', sub: 'sinkron server, ekspor/impor, install PWA' },
]

const SECTIONS: SearchItem[] = [
  { kind: 'Bagian', title: 'PCPM BI: verifikasi angka 178.000 → 166', route: '/bi?tab=ringkas' },
  { kind: 'Bagian', title: 'PCPM BI: timeline resmi angkatan 41', route: '/bi?tab=timeline' },
  { kind: 'Bagian', title: 'PCPM BI: pengetahuan kebanksentralan, BI-Rate', route: '/bi?tab=pengetahuan' },
  { kind: 'Bagian', title: 'PCPM BI: simulasi wawancara', route: '/bi?tab=wawancara' },
  { kind: 'Bagian', title: 'PCPM BI: studi kasus', route: '/bi?tab=kasus' },
  { kind: 'Bagian', title: 'BI & OJK: peta materi bersama', route: '/econ?tab=peta' },
  { kind: 'Bagian', title: 'ETH: SKS vs ECTS', route: '/eth?tab=sks' },
  { kind: 'Bagian', title: 'ETH: gap transkrip', route: '/eth?tab=gap' },
  { kind: 'Bagian', title: 'ETH: biaya & ESOP', route: '/eth?tab=biaya' },
  { kind: 'Bagian', title: 'ETH: motivation letter', route: '/eth?tab=aplikasi' },
  { kind: 'Bagian', title: 'UM vs ETH: perbandingan', route: '/um?tab=banding' },
  { kind: 'Bagian', title: 'IELTS: kesiapan booking', route: '/ielts?tab=booking' },
  { kind: 'Bagian', title: 'IELTS: writing rubrik & contoh', route: '/ielts?tab=writing' },
  { kind: 'Bagian', title: 'IELTS: speaking simulasi', route: '/ielts?tab=speaking' },
  { kind: 'Bagian', title: 'IELTS: log skor', route: '/ielts?tab=skor' },
  { kind: 'Bagian', title: 'LPDP: persiapan administrasi, SBS, substansi, esai', route: '/scholarships?tab=lpdp' },
  { kind: 'Bagian', title: 'Roadmap: protokol seleksi mendadak', route: '/roadmap?tab=darurat' },
  { kind: 'Bagian', title: 'Weekly Review: evaluasi mingguan', route: '/review' },
  { kind: 'Bagian', title: 'Roadmap: catch-up / backlog', route: '/roadmap?tab=catchup' },
  { kind: 'Bagian', title: 'Industry: SQL drill', route: '/industry?tab=sql' },
  { kind: 'Bagian', title: 'Industry: CV', route: '/industry?tab=cv' },
]

export const SEARCH_INDEX: SearchItem[] = [
  ...PAGES,
  ...SECTIONS,
  ...WEEKS.map((w) => ({ kind: 'Roadmap', title: `Minggu ${w.n}: ${w.theme}`, route: '/roadmap', sub: w.targets.map((t) => t.label).join(' · ') })),
  ...MATH_TOPICS.map((t) => ({ kind: 'Math', title: t.title, route: '/math', sub: t.area })),
  ...LC_TOPICS.map((t) => ({ kind: 'LeetCode', title: t.title, route: '/leetcode', sub: t.problems.map((p) => p.title).join(', ') })),
  ...COURSES.map((c) => ({ kind: `Kuliah ${c.uni}`, title: c.title, route: '/courses', sub: c.official })),
  ...ALTERNATIVE_SCHOLARSHIPS.map((s) => ({ kind: 'Beasiswa', title: s.name, route: '/scholarships?tab=tidak&program=' + s.id, sub: s.dest })),
  ...SCHOLARSHIPS.map((s) => ({ kind: 'Beasiswa', title: s.name, route: '/scholarships', sub: s.provider })),
  ...[...ALL_QUESTIONS, ...qMath, ...qLC].map((q) => ({ kind: 'Soal', title: q.prompt.slice(0, 110), route: q.bank === 'math' ? '/math?tab=quiz' : q.bank === 'lc' ? '/leetcode?tab=quiz' : '/tryout', sub: `${q.bank} · ${q.topic}` })),
]
