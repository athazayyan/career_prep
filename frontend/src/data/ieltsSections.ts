/** IELTS workspace sections (order = tab order in Learn → IELTS). Progress key: `ielts:<id>`. */
export const IELTS_SECTIONS = [
  { id: 'ringkas', title: 'Ringkasan & target', summary: 'Format tes, target band per jalur, dan cara membaca skor.' },
  { id: 'diagnostic', title: 'Diagnostic', summary: 'Tes awal untuk menentukan titik mulai.' },
  { id: 'jadwal', title: 'Jadwal latihan', summary: 'Rencana latihan mingguan sesuai jam yang tersedia.' },
  { id: 'listening', title: 'Listening', summary: 'Skrip orisinal dengan text-to-speech, soal, dan transkrip.' },
  { id: 'reading', title: 'Reading', summary: 'Bacaan akademik orisinal dengan timer dan pembahasan.' },
  { id: 'writing', title: 'Writing', summary: 'Task 1 & 2: timer, penghitung kata, autosave, riwayat draf, rubrik.' },
  { id: 'speaking', title: 'Speaking', summary: 'Part 1–3 dengan timer persiapan, rekaman, dan evaluasi diri.' },
  { id: 'vocab', title: 'Vocabulary', summary: 'Kosakata akademik dengan spaced repetition dan kartu pribadi.' },
  { id: 'mock', title: 'Mock test', summary: 'Simulasi bagian Reading + grammar dengan batas waktu.' },
  { id: 'skor', title: 'Riwayat skor', summary: 'Skor latihan, penilaian diri, dan skor resmi dipisahkan.' },
] as const
export type IeltsSectionId = (typeof IELTS_SECTIONS)[number]['id']
