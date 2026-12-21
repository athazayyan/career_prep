import type { Track } from '../store'

export interface WeekTarget { id: string; track: Track; label: string; route?: string }
export interface Week { n: number; theme: string; note?: string; targets: WeekTarget[] }

/* Measurable weekly targets. Track ids match store Track. Routes point to the page where the work happens. */
export const WEEKS: Week[] = [
  {
    n: 1, theme: 'Diagnostik & fondasi', note: 'Minggu libur akhir tahun (25 Des). Jika energi rendah, pakai versi 2 jam.',
    targets: [
      { id: 'ielts-diag', track: 'ielts', label: 'Diagnostik IELTS lengkap (L, R, W, S) & catat skor awal', route: '/ielts?tab=diagnostic' },
      { id: 'lc', track: 'leetcode', label: 'Complexity + Arrays: 4 soal Easy (catat rating)', route: '/leetcode' },
      { id: 'math', track: 'math', label: 'Math: Vektor & matriks, semua soal Easy/Medium', route: '/math' },
      { id: 'bi', track: 'bi', label: 'Baca syarat & timeline PCPM 41 + tryout potensi dasar 15 soal', route: '/bi' },
      { id: 'ta', track: 'ta', label: 'TA: tulis status data & daftar eksperimen yang tersisa (1 halaman)' },
    ],
  },
  {
    n: 2, theme: 'Ritme harian',
    targets: [
      { id: 'ielts', track: 'ielts', label: '2 sesi listening + 2 reading passage, vocab 15 kartu/hari', route: '/ielts?tab=listening' },
      { id: 'lc', track: 'leetcode', label: 'Hash map: 4 soal (≥2 Medium dicoba)', route: '/leetcode' },
      { id: 'math', track: 'math', label: 'Math: Sistem persamaan, rank, basis', route: '/math' },
      { id: 'bi', track: 'bi', label: 'Pengetahuan BI: tujuan, kebijakan moneter, BI-Rate (2 accordion)', route: '/bi?tab=pengetahuan' },
      { id: 'ta', track: 'ta', label: 'TA: finalisasi dataset & skema anotasi' },
    ],
  },
  {
    n: 3, theme: 'Writing mulai serius',
    targets: [
      { id: 'ielts', track: 'ielts', label: '1 Writing Task 2 (40 menit) + self-score dengan rubrik', route: '/ielts?tab=writing' },
      { id: 'lc', track: 'leetcode', label: 'Two pointers: 4 soal + review soal jatuh tempo', route: '/leetcode' },
      { id: 'math', track: 'math', label: 'Math: Eigen, SVD, PCA (latihan NumPy)', route: '/math' },
      { id: 'ojk', track: 'ojk', label: 'OJK: fungsi & pilar pengawasan + tryout OJK 15 soal', route: '/ojk' },
      { id: 'ta', track: 'ta', label: 'TA: eksperimen GLiNER baseline selesai & tercatat' },
    ],
  },
  {
    n: 4, theme: 'Konsolidasi bulan 1',
    targets: [
      { id: 'ielts', track: 'ielts', label: 'Task 1 + Task 2 masing-masing 1, speaking Part 2 direkam 3×', route: '/ielts?tab=speaking' },
      { id: 'lc', track: 'leetcode', label: 'Sliding window: 3 soal', route: '/leetcode' },
      { id: 'math', track: 'math', label: 'Math: Turunan & chain rule + mini-quiz aljabar linier ≥ 70%', route: '/math?tab=quiz' },
      { id: 'bi', track: 'bi', label: 'Tryout BI campuran 25 soal (mode ujian) + analisis kelemahan', route: '/tryout' },
      { id: 'ta', track: 'ta', label: 'TA: eksperimen Qwen (prompt/fine-tune) selesai' },
      { id: 'eval', track: 'career', label: 'Evaluasi bulan 1: bandingkan skor diagnostik vs sekarang' },
    ],
  },
  {
    n: 5, theme: 'Booking IELTS',
    targets: [
      { id: 'ielts-book', track: 'ielts', label: 'Cek kesiapan booking & pilih tanggal tes (IDP/BC)', route: '/ielts?tab=booking' },
      { id: 'lc', track: 'leetcode', label: 'Stack & queue: 3 soal', route: '/leetcode' },
      { id: 'math', track: 'math', label: 'Math: Integral & ekspektasi; Gradient/Jacobian/Hessian', route: '/math' },
      { id: 'bi', track: 'bi', label: 'Wawancara: draf 6 jawaban (motivasi, magang, integritas)', route: '/bi?tab=wawancara' },
      { id: 'ta', track: 'ta', label: 'TA: tabel hasil + analisis error (≥20 contoh salah)' },
    ],
  },
  {
    n: 6, theme: 'Mock IELTS pertama',
    targets: [
      { id: 'ielts-mock', track: 'ielts', label: 'Full mock 1 (kondisi ujian) + input skor', route: '/ielts?tab=skor' },
      { id: 'lc', track: 'leetcode', label: 'Linked list: 3 soal', route: '/leetcode' },
      { id: 'math', track: 'math', label: 'Math: Bayes & variabel acak', route: '/math' },
      { id: 'ojk', track: 'ojk', label: 'Kasus OJK 1 (timer) + 4 jawaban wawancara', route: '/ojk' },
      { id: 'ta', track: 'ta', label: 'TA: mulai integrasi model ke platform web (API)' },
    ],
  },
  {
    n: 7, theme: 'Perkiraan awal Ramadan (±8 Feb 2027, perkiraan; cek pengumuman resmi)', note: 'Geser sesi berat ke pagi/setelah tarawih sesuai energi. Versi 2–4 jam lebih realistis.',
    targets: [
      { id: 'ielts', track: 'ielts', label: 'Perbaiki kelemahan terbesar dari mock 1 (2 sesi fokus)', route: '/ielts' },
      { id: 'lc', track: 'leetcode', label: 'Binary search: 3 soal', route: '/leetcode' },
      { id: 'math', track: 'math', label: 'Math: MLE, CI, uji hipotesis', route: '/math' },
      { id: 'bi', track: 'bi', label: 'Kasus BI 1–2 (timer) + update isu BI-Rate terbaru', route: '/bi?tab=kasus' },
      { id: 'ta', track: 'ta', label: 'TA: platform menampilkan entitas + wilayah + waktu' },
    ],
  },
  {
    n: 8, theme: 'Konsolidasi bulan 2',
    targets: [
      { id: 'ielts', track: 'ielts', label: '2 Task 2 + 1 Task 1, speaking Part 3 3 topik', route: '/ielts?tab=writing' },
      { id: 'lc', track: 'leetcode', label: 'Trees & heaps: 3 soal', route: '/leetcode' },
      { id: 'math', track: 'math', label: 'Math: Regresi linear + mini-quiz prob/stat ≥ 70%', route: '/math?tab=quiz' },
      { id: 'bi', track: 'bi', label: 'Tryout BI/OJK 30 soal mode ujian', route: '/tryout' },
      { id: 'ta', track: 'ta', label: 'TA: draf Bab 4 (hasil) ke pembimbing' },
      { id: 'eval', track: 'career', label: 'Evaluasi bulan 2 + update CV (Industry)', route: '/industry?tab=cv' },
    ],
  },
  {
    n: 9, theme: 'Mock IELTS kedua',
    targets: [
      { id: 'ielts-mock', track: 'ielts', label: 'Full mock 2 + input skor', route: '/ielts?tab=skor' },
      { id: 'lc', track: 'leetcode', label: 'Graphs BFS/DFS: 3 soal', route: '/leetcode' },
      { id: 'math', track: 'math', label: 'Math: Gradient descent & konveksitas', route: '/math' },
      { id: 'ojk', track: 'ojk', label: 'Tryout OJK 20 soal + ulang soal salah', route: '/ojk?tab=tryout' },
      { id: 'ta', track: 'ta', label: 'TA: revisi Bab 4 sesuai masukan' },
    ],
  },
  {
    n: 10, theme: 'Penajaman',
    targets: [
      { id: 'ielts', track: 'ielts', label: 'Writing 2× dengan fokus kriteria terlemah; speaking simulasi penuh', route: '/ielts?tab=speaking' },
      { id: 'lc', track: 'leetcode', label: 'Backtracking: 2 soal + review semua soal "Gagal"', route: '/leetcode?tab=review' },
      { id: 'math', track: 'math', label: 'Math: Regularization & constrained optimization', route: '/math' },
      { id: 'bi', track: 'bi', label: 'Simulasi wawancara acak 5× (rekam)', route: '/bi?tab=wawancara' },
      { id: 'ta', track: 'ta', label: 'TA: draf Bab 5 (kesimpulan)' },
    ],
  },
  {
    n: 11, theme: 'Mock IELTS ketiga (perkiraan Idulfitri ±10 Mar 2027)', note: 'Minggu libur. Turunkan target, prioritaskan mock & istirahat.',
    targets: [
      { id: 'ielts-mock', track: 'ielts', label: 'Full mock 3 + input skor; cek aturan kesiapan', route: '/ielts?tab=booking' },
      { id: 'lc', track: 'leetcode', label: 'DP dasar: 2 soal', route: '/leetcode' },
      { id: 'math', track: 'math', label: 'Math: Logika & pembuktian (latihan bukti ringan)', route: '/math' },
      { id: 'bi', track: 'bi', label: 'Review kelemahan dari riwayat tryout', route: '/tryout' },
      { id: 'ta', track: 'ta', label: 'TA: draf lengkap ke pembimbing' },
    ],
  },
  {
    n: 12, theme: 'Tes & evaluasi 90 hari',
    targets: [
      { id: 'ielts', track: 'ielts', label: 'Taper: mock ringan, tidur cukup, cek dokumen tes (paspor/KTP)', route: '/ielts' },
      { id: 'lc', track: 'leetcode', label: 'Review: ulang 10 soal jatuh tempo', route: '/leetcode?tab=review' },
      { id: 'math', track: 'math', label: 'Math: Kombinatorika & graf; mini-quiz penuh', route: '/math?tab=quiz' },
      { id: 'bi', track: 'bi', label: 'Tryout BI campuran penuh, bandingkan dengan minggu 4', route: '/tryout' },
      { id: 'eval', track: 'career', label: 'Evaluasi 90 hari & rencana 90 hari berikutnya (lihat Analytics)', route: '/analytics' },
    ],
  },
]

/** Hours per week per track for each daily-hour mode. Sunday is rest. */
export const ALLOC: Record<2 | 4 | 6, { track: Track; label: string; hours: number }[]> = {
  2: [
    { track: 'ta', label: 'TA', hours: 3 }, { track: 'ielts', label: 'IELTS', hours: 3.5 }, { track: 'bi', label: 'BI/OJK', hours: 2.5 },
    { track: 'leetcode', label: 'LeetCode', hours: 1.5 }, { track: 'math', label: 'Math', hours: 1.5 },
  ],
  4: [
    { track: 'ta', label: 'TA', hours: 6 }, { track: 'ielts', label: 'IELTS', hours: 6 }, { track: 'bi', label: 'BI/OJK', hours: 5 },
    { track: 'leetcode', label: 'LeetCode', hours: 3.5 }, { track: 'math', label: 'Math', hours: 3.5 },
  ],
  6: [
    { track: 'ta', label: 'TA', hours: 9 }, { track: 'ielts', label: 'IELTS', hours: 8 }, { track: 'bi', label: 'BI/OJK', hours: 8 },
    { track: 'leetcode', label: 'LeetCode', hours: 5.5 }, { track: 'math', label: 'Math', hours: 5.5 },
  ],
}

/** Daily template (Mon..Sat). Each block in minutes. */
export const DAY_TEMPLATES: Record<2 | 4 | 6, { day: string; blocks: { track: Track; min: number; what: string }[] }[]> = {
  2: [
    { day: 'Senin', blocks: [{ track: 'ielts', min: 45, what: 'Reading 1 passage + vocab' }, { track: 'ta', min: 75, what: 'TA (eksperimen/menulis)' }] },
    { day: 'Selasa', blocks: [{ track: 'bi', min: 60, what: 'Tryout potensi/pengetahuan 15 soal + pembahasan' }, { track: 'leetcode', min: 45, what: '1–2 soal + review SRS' }] },
    { day: 'Rabu', blocks: [{ track: 'ielts', min: 60, what: 'Writing Task 2 / Task 1' }, { track: 'math', min: 45, what: '1 subtopik math' }] },
    { day: 'Kamis', blocks: [{ track: 'ta', min: 75, what: 'TA' }, { track: 'ielts', min: 45, what: 'Listening + speaking 10 menit' }] },
    { day: 'Jumat', blocks: [{ track: 'bi', min: 60, what: 'Pengetahuan BI/OJK + 1 jawaban wawancara' }, { track: 'leetcode', min: 45, what: '1–2 soal' }] },
    { day: 'Sabtu', blocks: [{ track: 'ielts', min: 60, what: 'Speaking + vocab' }, { track: 'math', min: 45, what: 'Math + evaluasi mingguan 15 menit' }, { track: 'ta', min: 30, what: 'Blok catch-up (maks 20%)' }] },
  ],
  4: [
    { day: 'Senin', blocks: [{ track: 'ielts', min: 60, what: 'Reading 2 passage + vocab' }, { track: 'ta', min: 120, what: 'TA deep work' }, { track: 'leetcode', min: 45, what: '1–2 soal + SRS' }] },
    { day: 'Selasa', blocks: [{ track: 'bi', min: 90, what: 'Tryout BI/OJK + pembahasan' }, { track: 'math', min: 60, what: 'Math subtopik' }, { track: 'ielts', min: 60, what: 'Listening + speaking' }] },
    { day: 'Rabu', blocks: [{ track: 'ielts', min: 75, what: 'Writing Task 2' }, { track: 'ta', min: 120, what: 'TA deep work' }] },
    { day: 'Kamis', blocks: [{ track: 'bi', min: 60, what: 'Pengetahuan BI/OJK' }, { track: 'leetcode', min: 60, what: '2 soal' }, { track: 'math', min: 60, what: 'Math latihan' }] },
    { day: 'Jumat', blocks: [{ track: 'ielts', min: 60, what: 'Task 1 + speaking Part 2' }, { track: 'ta', min: 120, what: 'TA (menulis)' }] },
    { day: 'Sabtu', blocks: [{ track: 'bi', min: 75, what: 'Wawancara/kasus' }, { track: 'leetcode', min: 45, what: 'Review SRS' }, { track: 'math', min: 30, what: 'Mini-quiz' }, { track: 'ielts', min: 30, what: 'Evaluasi mingguan + catch-up' }] },
  ],
  6: [
    { day: 'Senin', blocks: [{ track: 'ielts', min: 90, what: 'Reading + vocab' }, { track: 'ta', min: 150, what: 'TA deep work' }, { track: 'leetcode', min: 60, what: '2 soal + SRS' }, { track: 'math', min: 60, what: 'Math' }] },
    { day: 'Selasa', blocks: [{ track: 'bi', min: 120, what: 'Tryout + pembahasan' }, { track: 'ielts', min: 90, what: 'Listening + speaking' }, { track: 'ta', min: 120, what: 'TA' }] },
    { day: 'Rabu', blocks: [{ track: 'ielts', min: 90, what: 'Writing Task 2 + revisi' }, { track: 'math', min: 90, what: 'Math + NumPy' }, { track: 'leetcode', min: 60, what: '2 soal' }, { track: 'bi', min: 60, what: 'Pengetahuan BI/OJK' }] },
    { day: 'Kamis', blocks: [{ track: 'ta', min: 150, what: 'TA deep work' }, { track: 'bi', min: 90, what: 'Wawancara/kasus' }, { track: 'ielts', min: 60, what: 'Speaking' }] },
    { day: 'Jumat', blocks: [{ track: 'ielts', min: 60, what: 'Task 1 + vocab' }, { track: 'ta', min: 120, what: 'TA menulis' }, { track: 'leetcode', min: 75, what: '2 soal' }, { track: 'math', min: 60, what: 'Math' }] },
    { day: 'Sabtu', blocks: [{ track: 'bi', min: 90, what: 'Tryout penuh' }, { track: 'math', min: 60, what: 'Mini-quiz' }, { track: 'leetcode', min: 60, what: 'Review SRS' }, { track: 'ielts', min: 60, what: 'Mock section' }, { track: 'ta', min: 60, what: 'Evaluasi mingguan + catch-up' }] },
  ],
}

export const SUDDEN_PROTOCOL = [
  { when: 'H-0 (pengumuman keluar)', what: 'Baca pengumuman resmi utuh, catat semua tanggal di Settings → Goals (target) dan Application Tracker, siapkan dokumen dari Documents.' },
  { when: 'Selama masa pendaftaran', what: 'Bekukan target LeetCode & Math. IELTS turun ke versi minimum (vocab + 1 sesi/minggu). TA tetap minimal 3 jam/minggu.' },
  { when: 'Menuju tes tahap 1 (potensi dasar)', what: 'Tryout harian 30–45 menit mode ujian + ulang soal salah. Tidur & jadwal tes diutamakan.' },
  { when: 'Menuju tes pengetahuan', what: 'Pengetahuan BI/OJK + bahasa Inggris. Gunakan peta materi bersama BI/OJK.' },
  { when: 'Menuju wawancara', what: 'Simulasi wawancara acak tiap hari + update isu terkini (RDG, kebijakan OJK terbaru).' },
  { when: 'Setelah tahap selesai / gugur', what: 'Kembali ke template normal mulai minggu berikutnya; pindahkan target yang tertunda ke backlog catch-up.' },
]
