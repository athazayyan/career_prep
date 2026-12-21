import type { InterviewQ } from '../components/Practice'
import { qBI, qEnglish, qOJK, qPotensi } from './questions'

/* Data shared by pathway pages, readiness, interview practice and documents. Kept out of page modules so they stay lazily loaded. */

export const BI_DOCS = [
  { id: 'ktp', label: 'KTP (scan jelas)', hint: 'Format & ukuran file mengikuti ketentuan portal saat dibuka' },
  { id: 'ijazah', label: 'Ijazah S1 atau dokumen kelulusan yang diterima portal', hint: 'PCPM 41 mensyaratkan "lulusan minimal S1". Pastikan status kelulusan sebelum pendaftaran PCPM 42 dibuka (lihat peringatan waktu).' },
  { id: 'transkrip', label: 'Transkrip nilai (IPK ≥ 3,00)', hint: 'IPK Anda 3,86, aman. Siapkan versi final setelah yudisium.' },
  { id: 'foto', label: 'Pas foto formal terbaru', hint: 'Ikuti aturan foto di portal (ukuran, latar)' },
  { id: 'cv', label: 'Data riwayat hidup / pengalaman organisasi', hint: 'PCPM 41: pengalaman organisasi "diutamakan". Siapkan bukti: SK asisten lab, sertifikat GSA 2026, surat magang BI KPw Aceh.' },
  { id: 'sertifikat', label: 'Sertifikat pendukung (DataCamp, lomba, Beasiswa Unggulan)', hint: 'Tidak selalu diminta, tetapi berguna untuk wawancara' },
  { id: 'gmail', label: 'Akun Google/email aktif untuk login portal', hint: 'Portal PCPM 41 memakai login Google, dan email aktivasi bisa masuk folder spam' },
  { id: 'ikatan', label: 'Pastikan tidak terikat ikatan dinas lain', hint: 'Atau siap melepas jika diterima (syarat PCPM 41)' },
  { id: 'dokumen-final', label: 'Baca ulang Surat Pernyataan sebelum klik "SETUJU & MENGIRIMKAN LAMARAN"', hint: 'Setelah dikirim, data tidak dapat diubah (tata cara PCPM 41)' },
]

export const BI_INTERVIEW: InterviewQ[] = [
  { id: 'm1', cat: 'Motivasi', q: 'Mengapa Anda ingin bergabung dengan Bank Indonesia melalui PCPM, bukan langsung bekerja di perusahaan teknologi?', tip: 'Hubungkan pengalaman magang di KPw BI Aceh dengan mandat BI. Tunjukkan bahwa ini pilihan sadar (public impact, kebijakan berbasis data), bukan sekadar "stabil".' },
  { id: 'm2', cat: 'Motivasi', q: 'Apa yang Anda pelajari tentang BI selama magang di Kantor Perwakilan Aceh?', tip: 'Sebutkan fungsi KPw (asesmen ekonomi regional, TPID, layanan kas, edukasi QRIS, dsb.) sesuai yang benar-benar Anda alami. Jangan melebih-lebihkan peran.' },
  { id: 'm3', cat: 'Motivasi', q: 'Di mana Anda melihat diri Anda 5 sampai 10 tahun lagi di BI?', tip: 'Spesifik tetapi fleksibel: misalnya analis data untuk asesmen ekonomi/sistem pembayaran, lalu studi S2 (data science/ekonomi) bila ada kesempatan dari institusi.' },
  { id: 'k1', cat: 'Kepemimpinan', q: 'Ceritakan pengalaman memimpin saat tim tidak sepakat.', tip: 'Ambil dari peran asisten lab atau GSA 2026. STAR, fokus pada tindakan Anda dan hasil terukur.' },
  { id: 'k2', cat: 'Kepemimpinan', q: 'Sebagai Google Student Ambassador, inisiatif apa yang Anda pimpin dan apa dampaknya?', tip: 'Angka: jumlah peserta, sesi, adopsi. Refleksi: apa yang akan Anda lakukan berbeda.' },
  { id: 'i1', cat: 'Integritas', q: 'Apa yang Anda lakukan jika atasan meminta data laporan "dirapikan" agar terlihat lebih baik dari kenyataan?', tip: 'Tegas tetapi profesional: klarifikasi maksud, tawarkan alternatif (catatan metodologi, visual yang jujur), dan eskalasi sesuai prosedur. Tekankan nilai integritas lembaga.' },
  { id: 'i2', cat: 'Integritas', q: 'Ceritakan saat Anda melakukan kesalahan dan bagaimana Anda menanganinya.', tip: 'Pilih kesalahan nyata yang tidak fatal, dan tunjukkan ownership serta perbaikan sistematis (misalnya validasi data, checklist).' },
  { id: 't1', cat: 'Kerja tim', q: 'Ceritakan pengalaman bekerja dalam tim lintas disiplin (misalnya kompetisi kewirausahaan).', tip: 'Tunjukkan cara Anda menerjemahkan hal teknis ke non-teknis. Ini penting di BI yang lintas fungsi.' },
  { id: 't2', cat: 'Kerja tim', q: 'Bagaimana Anda menghadapi anggota tim yang tidak berkontribusi?', tip: 'Empati, lalu klarifikasi ekspektasi, bagi tugas sesuai kekuatan, dan eskalasi bila perlu. Hindari menyalahkan.' },
  { id: 'g1', cat: 'Magang', q: 'Tugas apa yang paling menantang selama magang di BI, dan apa hasilnya?', tip: 'Jika Anda membuat dashboard/analisis data, jelaskan pertanyaan bisnisnya, data, metode, dan dampaknya. Hormati kerahasiaan, jangan menyebut data internal.' },
  { id: 'g2', cat: 'Magang', q: 'Apa yang menurut Anda dapat ditingkatkan dari proses kerja yang Anda lihat saat magang?', tip: 'Konstruktif dan rendah hati: usulkan otomasi atau visualisasi kecil yang realistis.' },
  { id: 'x1', cat: 'Kompetensi & isu', q: 'Bagaimana latar belakang Informatika dan pengalaman NLP Anda dapat berkontribusi pada tugas BI?', tip: 'Contoh konkret: text mining berita/media sosial untuk ekspektasi inflasi atau sentimen, nowcasting dengan data alternatif, analitik transaksi pembayaran (agregat), dan otomasi laporan. TA Anda (ekstraksi entitas + wilayah + waktu dari berita) adalah analogi langsung.' },
  { id: 'x2', cat: 'Kompetensi & isu', q: 'Jelaskan kepada orang awam mengapa BI menaikkan atau menurunkan suku bunga.', tip: 'Gunakan analogi sederhana, sebut inflasi, nilai tukar, dan pertumbuhan, tanpa jargon berlebihan. Cek keputusan RDG terbaru sebelum wawancara.' },
  { id: 'x3', cat: 'Kompetensi & isu', q: 'Apa pendapat Anda tentang perkembangan pembayaran digital (QRIS, BI-FAST) dan risikonya?', tip: 'Manfaat (inklusi, efisiensi) dan risiko (siber, fraud, perlindungan data), lalu peran standar (SNAP) dan pengawasan.' },
]

export const OJK_DOCS = [
  { id: 'ktp', label: 'KTP' },
  { id: 'ijazah', label: 'Ijazah (minimal D-IV/S1) atau dokumen kelulusan yang diterima', hint: 'PCAM 9 terbuka untuk lulusan D-IV sampai S3, dalam maupun luar negeri (media)' },
  { id: 'transkrip', label: 'Transkrip (IPK ≥ 3,00)' },
  { id: 'foto', label: 'Pas foto' },
  { id: 'cv', label: 'CV & bukti organisasi/prestasi' },
  { id: 'email', label: 'Email aktif untuk login & notifikasi', hint: 'PCAM 9: konfirmasi pendaftaran dikirim via email' },
  { id: 'verifikasi', label: 'Hanya mendaftar lewat tautan yang dirujuk situs resmi OJK', hint: 'OJK memperingatkan adanya informasi rekrutmen palsu' },
]

export const OJK_INTERVIEW: InterviewQ[] = [
  { id: 'm1', cat: 'Motivasi', q: 'Mengapa OJK? Apa bedanya dengan BI menurut Anda?', tip: 'Tunjukkan pemahaman mandat: OJK mengatur dan mengawasi lembaga jasa keuangan (mikroprudensial) dan melindungi konsumen. BI fokus pada moneter, sistem pembayaran, dan makroprudensial. Jujur bahwa Anda melamar keduanya boleh, asalkan motivasi untuk OJK spesifik.' },
  { id: 'm2', cat: 'Motivasi', q: 'Sektor pengawasan OJK mana yang paling Anda minati dan mengapa?', tip: 'Untuk profil Anda: inovasi teknologi sektor keuangan, aset keuangan digital & kripto, atau SupTech/analitik data pengawasan.' },
  { id: 'k1', cat: 'Kepemimpinan', q: 'Ceritakan saat Anda mengambil inisiatif tanpa diminta.', tip: 'Contoh dari GSA 2026 atau proyek lab. Tekankan dampak.' },
  { id: 'i1', cat: 'Integritas', q: 'Sebagai pengawas, Anda ditawari hadiah oleh pihak yang Anda awasi. Apa yang Anda lakukan?', tip: 'Tolak, laporkan sesuai ketentuan gratifikasi, dan dokumentasikan. Tekankan independensi pengawas.' },
  { id: 'i2', cat: 'Integritas', q: 'Bagaimana Anda menjaga kerahasiaan data nasabah ketika membangun model analitik?', tip: 'Prinsip minimisasi data, anonimisasi/pseudonimisasi, kontrol akses, dan kepatuhan pelindungan data pribadi.' },
  { id: 't1', cat: 'Kerja tim', q: 'Ceritakan pengalaman menyelesaikan konflik prioritas dalam tim.', tip: 'STAR: tunjukkan negosiasi berbasis data dan tujuan bersama.' },
  { id: 'g1', cat: 'Magang', q: 'Apa yang Anda pelajari dari magang di Bank Indonesia yang relevan untuk OJK?', tip: 'Ekosistem sektor keuangan, koordinasi antarlembaga (KSSK), dan budaya kerja lembaga publik.' },
  { id: 'x1', cat: 'Kompetensi & isu', q: 'Bagaimana AI/NLP dapat membantu perlindungan konsumen?', tip: 'Klasifikasi pengaduan, deteksi entitas ilegal dari iklan/ulasan, pemantauan media sosial, dan ringkasan dokumen. Sebutkan risiko bias, akurasi, dan human-in-the-loop.' },
  { id: 'x2', cat: 'Kompetensi & isu', q: 'Apa risiko utama pinjol ilegal bagi masyarakat dan bagaimana menanganinya?', tip: 'Bunga/biaya tidak wajar, penagihan intimidatif, penyalahgunaan data. Penanganan: edukasi 2L (Legal, Logis), pemblokiran via Satgas PASTI, dan kanal pengaduan.' },
]

export const ETH_CHECK = [
  { id: 'ielts', label: 'Sertifikat bahasa Inggris level C1 (IELTS Academic/TOEFL iBT/Cambridge) siap sebelum tenggat', hint: 'Harus masih berlaku (≤ 2 tahun) dan diserahkan paling lambat pada tenggat aplikasi' },
  { id: 'transcript', label: 'Transkrip & ijazah (terjemahan resmi bahasa Inggris)' },
  { id: 'syllabus', label: 'Deskripsi mata kuliah (course descriptions) berbahasa Inggris dari prodi', hint: 'Penting agar komite dapat menilai kesetaraan isi (bukan konversi SKS mentah)' },
  { id: 'cv', label: 'CV akademik (riset TA, publikasi/preprint, proyek, asisten lab, GSA)' },
  { id: 'ml', label: 'Motivation letter ±1 halaman A4 (per program)' },
  { id: 'rec', label: '2 surat rekomendasi berbahasa Inggris (utamakan akademisi)' },
  { id: 'esop', label: 'ESOP: thesis pre-proposal tulisan sendiri (+ referensi profesor jika program tidak meminta rekomendasi)' },
  { id: 'rank', label: 'Bukti peringkat (mis. surat peringkat angkatan) untuk klaim top 10% ESOP', hint: 'ESOP memakai self-assessment "grade A / top 10%". Bukti tertulis memperkuat klaim.' },
  { id: 'eapply', label: 'Akun eApply dibuat & semua dokumen diunggah sebelum 30 Nov (pola)' },
]

export const UM_CHECK = [
  { id: 'deg', label: 'Ijazah & transkrip final (atau transkrip sementara + surat senat/fakultas)', hint: 'UM: dokumen harus final, kecuali transkrip sementara dengan surat resmi' },
  { id: 'cert', label: 'Salinan dokumen dilegalisasi (registrar kampus / kedutaan)' },
  { id: 'trans', label: 'Terjemahan resmi untuk dokumen non-Inggris/non-Melayu' },
  { id: 'eng', label: 'IELTS ≥ 6.0 (bukan IELTS UKVI/Indicator) atau tes setara', hint: 'Berlaku 2 tahun' },
  { id: 'pass', label: 'Paspor (masa berlaku panjang) & pas foto' },
  { id: 'maya', label: 'Akun MAYA Portal + biaya aplikasi RM500 (internasional, tidak dapat dikembalikan)' },
  { id: 'emgs', label: 'Setelah offer: proses visa pelajar via EMGS, medical check-up', hint: 'Medical check-up mahasiswa internasional baru: RM570 (mulai Sem 2 2026/2027)' },
]

export const BI_POOL = [...qPotensi, ...qBI, ...qEnglish]
export const OJK_POOL = [...qPotensi, ...qOJK, ...qEnglish]

export const INDUSTRY_INTERVIEW: InterviewQ[] = [
  { id: 'e1', cat: 'ML', q: 'Jelaskan perbedaan precision dan recall, dan kapan Anda memprioritaskan recall dalam sistem deteksi kasus DBD.', tip: 'Definisi dengan TP/FP/FN; Biaya FN tinggi pada surveilans kesehatan; Threshold tuning & PR curve.' },
  { id: 'e2', cat: 'ML', q: 'Mengapa Anda membandingkan GLiNER dan Qwen? Apa trade-off-nya di produksi?', tip: 'Akurasi vs latensi vs biaya; Model kecil spesialis vs LLM generalis; Kontrol output, halusinasi.' },
  { id: 'e3', cat: 'SQL', q: 'Bagaimana menghitung kasus 7 hari bergulir per kabupaten dengan SQL?', tip: 'SUM() OVER (PARTITION BY kab ORDER BY tanggal ROWS BETWEEN 6 PRECEDING AND CURRENT ROW); Tangani tanggal yang hilang (calendar table).' },
  { id: 'e4', cat: 'System', q: 'Rancang pipeline harian yang mengambil berita, mengekstrak entitas, dan menampilkan dashboard.', tip: 'Scheduler, idempotensi; Penyimpanan raw vs processed; Monitoring kualitas & drift; Skalabilitas.' },
  { id: 'e5', cat: 'Behavioral', q: 'Ceritakan saat Anda harus menjelaskan hasil teknis kepada pihak non-teknis.', tip: 'STAR; Contoh dari BI KPw Aceh atau asisten lab; Hasil/keputusan yang terjadi.' },
  { id: 'e6', cat: 'Behavioral', q: 'Mengapa memilih industri ini dan bukan S2 langsung / BI?', tip: 'Jujur & konsisten; Rencana jangka panjang; Apa yang ingin dipelajari di perusahaan.' },
]
