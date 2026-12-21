import { BI_INTERVIEW, INDUSTRY_INTERVIEW, OJK_INTERVIEW } from './pathwayData'

/* Interview practice sets. All questions are original practice prompts written for this app —
   not leaked or official interview questions. */

export interface InterviewQ { id: string; cat: string; q: string; tip: string }

const SCHOLARSHIP: InterviewQ[] = [
  { id: 's1', cat: 'Motivasi', q: 'Mengapa Anda memilih program dan universitas ini, bukan alternatif di dalam negeri?', tip: 'Sebut 2–3 alasan spesifik (mata kuliah, lab, dosen) dan hubungkan dengan rencana kontribusi.' },
  { id: 's2', cat: 'Kontribusi', q: 'Apa kontribusi konkret Anda untuk Indonesia dalam 5 tahun setelah lulus?', tip: 'Sebut peran, institusi sasaran, masalah yang ditangani, dan indikator keberhasilan yang terukur.' },
  { id: 's3', cat: 'Rencana studi', q: 'Ceritakan rencana studi Anda semester demi semester.', tip: 'Tunjukkan Anda sudah membaca kurikulum resmi; sebut mata kuliah inti dan topik tesis yang realistis.' },
  { id: 's4', cat: 'Komitmen', q: 'Bagaimana jika setelah lulus Anda mendapat tawaran kerja menarik di luar negeri?', tip: 'Jawab jujur sesuai ketentuan beasiswa yang berlaku; tunjukkan rencana kembali yang konkret.' },
  { id: 's5', cat: 'Kepemimpinan', q: 'Ceritakan pengalaman ketika Anda memimpin tanpa jabatan formal.', tip: 'Gunakan STAR; tekankan tindakan Anda dan hasil terukur.' },
  { id: 's6', cat: 'Isu', q: 'Isu nasional apa yang paling relevan dengan bidang studi Anda, dan apa pendapat Anda?', tip: 'Pilih isu yang Anda kuasai datanya; tawarkan sudut pandang yang seimbang.' },
]

const GRADUATE: InterviewQ[] = [
  { id: 'g1', cat: 'Riset', q: 'Jelaskan proyek riset/TA Anda dalam dua menit untuk orang di luar bidang Anda.', tip: 'Masalah → mengapa penting → metode → hasil utama (angka) → keterbatasan.' },
  { id: 'g2', cat: 'Riset', q: 'Apa keputusan metodologis tersulit di proyek Anda, dan apa alternatifnya?', tip: 'Tunjukkan Anda memahami trade-off, bukan sekadar mengikuti tutorial.' },
  { id: 'g3', cat: 'Teknis', q: 'Jelaskan bias–variance trade-off dan bagaimana Anda mendeteksinya pada model Anda.', tip: 'Hubungkan dengan kurva belajar dan validasi silang.' },
  { id: 'g4', cat: 'Fit', q: 'Mata kuliah atau kelompok riset mana di program ini yang paling Anda minati, dan mengapa?', tip: 'Sebut nama mata kuliah/lab yang benar-benar ada di situs resmi program.' },
  { id: 'g5', cat: 'Kesiapan', q: 'Bagian mana dari prasyarat matematika yang menurut Anda paling lemah, dan apa rencana Anda?', tip: 'Jujur, spesifik, dan tunjukkan bukti persiapan (kursus, latihan, nilai).' },
]

const BEHAVIORAL: InterviewQ[] = [
  { id: 'b1', cat: 'Konflik', q: 'Ceritakan saat Anda tidak setuju dengan rekan satu tim. Apa yang Anda lakukan?', tip: 'STAR: fokus pada cara berkomunikasi dan hasil, bukan siapa yang benar.' },
  { id: 'b2', cat: 'Kegagalan', q: 'Ceritakan kegagalan yang paling banyak mengajari Anda.', tip: 'Pilih kegagalan nyata; separuh jawaban berisi apa yang Anda ubah sesudahnya.' },
  { id: 'b3', cat: 'Tekanan', q: 'Ceritakan saat Anda harus menyelesaikan banyak tenggat bersamaan.', tip: 'Tunjukkan cara memprioritaskan dan berkomunikasi tentang risiko.' },
  { id: 'b4', cat: 'Inisiatif', q: 'Ceritakan saat Anda memperbaiki proses tanpa diminta.', tip: 'Sebut kondisi awal yang terukur dan dampak setelah perbaikan.' },
  { id: 'b5', cat: 'Belajar', q: 'Ceritakan saat Anda harus mempelajari hal baru dengan cepat.', tip: 'Jelaskan strategi belajar dan bukti bahwa Anda berhasil.' },
]

const TECHNICAL: InterviewQ[] = [
  { id: 't1', cat: 'SQL', q: 'Apa perbedaan WHERE dan HAVING? Beri contoh kapan HAVING wajib.', tip: 'WHERE sebelum agregasi; HAVING menyaring hasil GROUP BY.' },
  { id: 't2', cat: 'Algoritma', q: 'Bagaimana Anda mendeteksi duplikat di array berukuran 10⁶? Bandingkan dua pendekatan.', tip: 'Set O(n) waktu/O(n) memori vs sort O(n log n)/O(1) tambahan.' },
  { id: 't3', cat: 'ML', q: 'Model Anda bagus di validasi tetapi buruk di produksi. Apa saja penyebabnya?', tip: 'Leakage, data drift, perbedaan preprocessing, distribusi label berubah.' },
  { id: 't4', cat: 'Sistem', q: 'Bagaimana Anda menyajikan model NER sebagai API yang dipakai 100 permintaan per detik?', tip: 'Batching, antrean, beberapa worker, caching, pemantauan latensi.' },
  { id: 't5', cat: 'Statistik', q: 'Jelaskan p-value kepada manajer non-teknis.', tip: 'Peluang melihat data seekstrem ini jika tidak ada efek; bukan peluang hipotesis benar.' },
]

export const INTERVIEW_SETS: { id: string; label: string; prefix: string; items: InterviewQ[] }[] = [
  { id: 'bi', label: 'Bank Indonesia', prefix: 'bi-int', items: BI_INTERVIEW },
  { id: 'ojk', label: 'OJK', prefix: 'ojk-int', items: OJK_INTERVIEW },
  { id: 'scholarship', label: 'Beasiswa', prefix: 'sch-int', items: SCHOLARSHIP },
  { id: 'graduate', label: 'Sekolah S2', prefix: 'grad-int', items: GRADUATE },
  { id: 'behavioral', label: 'Behavioral', prefix: 'beh-int', items: BEHAVIORAL },
  { id: 'technical', label: 'Teknis', prefix: 'priv', items: [...INDUSTRY_INTERVIEW, ...TECHNICAL] },
]
