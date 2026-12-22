import type { Src } from '../components/ui'
import { CHECKED, S } from './profile'

export type SchStatus = 'buka' | 'akan-dibuka' | 'tutup' | 'belum-diumumkan' | 'perlu-verifikasi' | 'berkelanjutan'
export type SchDest = 'ETH' | 'UM' | 'ETH & UM' | 'Umum'

export interface Scholarship {
  id: string
  name: string
  provider: string
  dest: SchDest
  level: string
  coverage: string
  eligibility: string[]
  docs: string[]
  timeline: string
  status: SchStatus
  priority: 'tinggi' | 'sedang' | 'rendah'
  fit: string
  action: string[]
  verified: 'resmi' | 'historis' | 'perkiraan'
  src: Src[]
}

const ext = (label: string, url: string): Src => ({ label, url, checked: CHECKED, type: 'resmi' })

export const SCHOLARSHIPS: Scholarship[] = [
  {
    id: 'lpdp', name: 'LPDP: Beasiswa Reguler Magister Luar Negeri', provider: 'Lembaga Pengelola Dana Pendidikan (Kemenkeu)',
    dest: 'ETH', level: 'S2', priority: 'tinggi', status: 'belum-diumumkan', verified: 'resmi',
    coverage: 'Pendanaan penuh (uang kuliah, biaya hidup, transportasi, dll. sesuai ketentuan LPDP tahun berjalan).',
    eligibility: ['WNI', 'Batas usia & IPK minimal sesuai Kebijakan Beasiswa tahun berjalan', 'LoA unconditional saat mendaftar (pengecualian terbatas sesuai kebijakan)', 'Tujuan harus ada di daftar perguruan tinggi tujuan LPDP', 'Wajib kembali & berkontribusi di Indonesia'],
    docs: ['KTP, ijazah & transkrip', 'Sertifikat bahasa Inggris (sesuai ketentuan)', 'LoA unconditional', 'Esai komitmen & kontribusi / rencana studi', 'Surat rekomendasi', 'Surat pernyataan'],
    timeline: '2026: tahap 2 registrasi 30 Jun to 31 Jul 2026 (sudah tutup). Jadwal 2027 belum diumumkan. Tahap seleksi: administrasi, Seleksi Bakat Skolastik (dikecualikan untuk pemegang LoA unconditional jalur STEM/SHARE menurut kebijakan 2026), seleksi substansi (wawancara).',
    fit: 'ETH tercantum di daftar 31 universitas unggulan STEM tahap II 2026 menurut media. UM tidak tercantum di daftar yang dilaporkan, sehingga status UM perlu dicek di dokumen resmi. Karena LoA unconditional diperlukan, alurnya: daftar ETH (Nov 2027), dapat admisi (±Mar 2028), lalu daftar LPDP 2028 dengan LoA.',
    action: ['Unduh Kebijakan Beasiswa terbaru & cek daftar PT tujuan (ETH, UM)', 'Siapkan esai kontribusi (tab Persiapan LPDP)', 'Pantau pengumuman jadwal 2027/2028 di situs resmi'],
    src: [S.lpdpPolicy, S.lpdpReg, S.kompasLpdp31, S.tempoLpdp, S.lpdpHelp],
  },
  {
    id: 'esop', name: 'ETH Excellence Scholarship & Opportunity Programme (ESOP)', provider: 'ETH Zürich',
    dest: 'ETH', level: 'S2 (MSc)', priority: 'tinggi', status: 'berkelanjutan', verified: 'resmi',
    coverage: 'Tunjangan hidup & studi CHF 12.000 per semester (CHF 13.500 per semester mulai HS27) + pembebasan uang kuliah.',
    eligibility: ['Pelamar MSc ETH dengan prestasi sangat tinggi (sekitar top 10% lulusan program sarjana)', 'Diajukan bersamaan dengan aplikasi master (jendela aplikasi yang sama)', 'Sangat kompetitif: sekitar 60 penerima per tahun menurut halaman ESOP'],
    docs: ['Aplikasi master ETH lengkap', 'Dokumen ESOP tambahan sesuai portal (mis. rencana riset/motivasi, rekomendasi)', 'Bukti peringkat/prestasi akademik'],
    timeline: 'Mengikuti jendela aplikasi master: 1 to 30 Nov (untuk mulai HS tahun berikutnya). Keputusan ±akhir Maret. HS27 sudah tutup; target realistis: aplikasi Nov 2027 untuk HS2028.',
    fit: 'Prioritas utama untuk jalur ETH. IPK 3,86 kuat, tetapi seleksi top 10% juga melihat peringkat, publikasi/riset, dan rekomendasi. TA (GLiNER vs Qwen) yang berpotensi dipublikasikan sangat membantu.',
    action: ['Minta surat keterangan peringkat dari fakultas', 'Targetkan TA menjadi paper (workshop/konferensi)', 'Hubungi 2 dosen pemberi rekomendasi paling lambat Sep 2027'],
    src: [S.ethEsop, S.ethFees],
  },
  {
    id: 'eth-aid', name: 'ETH Financial Aid: beasiswa berbasis kebutuhan & yayasan', provider: 'ETH Zürich Financial Aid Office',
    dest: 'ETH', level: 'S2', priority: 'sedang', status: 'perlu-verifikasi', verified: 'perkiraan',
    coverage: 'Bervariasi. Umumnya dukungan parsial untuk mahasiswa yang sudah terdaftar dan membuktikan kebutuhan finansial.',
    eligibility: ['Umumnya untuk mahasiswa yang sudah terdaftar di ETH', 'Kriteria kebutuhan finansial & prestasi (cek panduan PDF)'],
    docs: ['Bukti finansial keluarga', 'Rencana anggaran studi'],
    timeline: 'Lihat panduan Financial Aid Office. Belum dapat diverifikasi rinci.',
    fit: 'Bukan sumber utama untuk mahasiswa internasional baru. ETH meminta bukti dana sebelum visa, jadi jangan mengandalkan opsi ini untuk tahun pertama.',
    action: ['Baca panduan PDF Financial Aid Office', 'Catat syarat untuk tahun ke-2 sebagai cadangan'],
    src: [S.ethAidGuide, S.ethFees],
  },
  {
    id: 'zks', name: 'Zeno Karl Schindler Foundation: master thesis grant', provider: 'Zeno Karl Schindler Foundation (Swiss)',
    dest: 'ETH', level: 'S2 (tesis)', priority: 'rendah', status: 'perlu-verifikasi', verified: 'perkiraan',
    coverage: 'Hibah untuk pelaksanaan tesis master (cakupan & syarat belum terverifikasi).',
    eligibility: ['Belum terverifikasi. Cek situs yayasan untuk syarat negara asal & program'],
    docs: ['Belum terverifikasi'],
    timeline: 'Belum terverifikasi.',
    fit: 'Hanya relevan setelah diterima & mendekati tesis. Bukan pembiaya studi penuh.',
    action: ['Cek ulang syarat setelah mendapat admisi ETH'],
    src: [S.zks],
  },
  {
    id: 'umss', name: 'Universiti Malaya Scholarship Scheme (UMSS): Graduate Research Assistantship', provider: 'Universiti Malaya',
    dest: 'UM', level: 'S2/S3 (coursework, mixed mode, riset)', priority: 'tinggi', status: 'berkelanjutan', verified: 'resmi',
    coverage: 'Stipend minimal RM1.000/bulan dari dana hibah riset supervisor. Pembebasan sebagian biaya dimungkinkan dengan persetujuan.',
    eligibility: ['Memegang offer letter UM', 'Terbuka untuk non-Malaysian', 'Ada supervisor dengan dana riset yang mau merekrut'],
    docs: ['Offer letter UM', 'CV & portofolio riset', 'Persetujuan supervisor'],
    timeline: 'Berkelanjutan, tergantung ketersediaan dana supervisor.',
    fit: 'Cocok untuk jalur UM, terutama MCS Applied Computing (mixed mode) atau jika riset NLP/kesehatan publik cocok dengan dosen FSKTM.',
    action: ['Petakan dosen FSKTM bidang NLP/health informatics', 'Kirim email singkat + ringkasan TA setelah mendapat offer'],
    src: [S.umss, S.umAid],
  },
  {
    id: 'um-gta', name: 'UM Graduate Teaching Assistant (GTA)', provider: 'Universiti Malaya',
    dest: 'UM', level: 'S2/S3', priority: 'sedang', status: 'perlu-verifikasi', verified: 'resmi',
    coverage: 'Tercantum di halaman bantuan finansial UM. Besaran tidak dijelaskan di halaman yang dibaca.',
    eligibility: ['Mahasiswa pascasarjana UM (detail belum terverifikasi)'],
    docs: ['Belum terverifikasi'],
    timeline: 'Belum terverifikasi.',
    fit: 'Pengalaman asisten lab Anda relevan.',
    action: ['Tanyakan ke FSKTM setelah mendapat offer'],
    src: [S.umAid],
  },
  {
    id: 'mis', name: 'Malaysia International Scholarship (MIS)', provider: 'Kementerian Pendidikan Tinggi Malaysia (MOHE)',
    dest: 'UM', level: 'S2/S3', priority: 'sedang', status: 'tutup', verified: 'resmi',
    coverage: 'Belum terverifikasi rinci (panduan PDF tidak terbaca).',
    eligibility: ['Belum terverifikasi. Cek panduan siklus berikutnya'],
    docs: ['Belum terverifikasi'],
    timeline: 'Aplikasi 2026/2027 sudah tutup. Siklus berikutnya belum diumumkan.',
    fit: 'Potensial untuk UM jika siklus berikutnya mencakup program coursework.',
    action: ['Pantau portal MIS mulai pertengahan 2027'],
    src: [S.mis],
  },
  {
    id: 'pte-um', name: 'PTE × UM Scholarship 2026', provider: 'Pearson PTE bekerja sama dengan UM',
    dest: 'UM', level: 'S1/S2 (cek)', priority: 'rendah', status: 'buka', verified: 'perkiraan',
    coverage: '£3.000 untuk uang kuliah (menurut informasi yang ditemukan).',
    eligibility: ['Belum terverifikasi. Kemungkinan memerlukan skor PTE Academic & admisi UM'],
    docs: ['Belum terverifikasi'],
    timeline: 'Tenggat 31 Des 2026, terlalu cepat untuk timeline Anda (lulus Agu 2027). Siklus berikutnya mungkin ada.',
    fit: 'Kemungkinan tidak relevan untuk siklus ini. Dicatat agar Anda memantau versi 2027.',
    action: ['Cek apakah ada siklus 2027 (situs UM / Pearson)'],
    src: [S.umApply],
  },
  {
    id: 'bib', name: 'Beasiswa Indonesia Bangkit (BIB) Kemenag: S2 Luar Negeri (Beasiswa Umum)', provider: 'Kementerian Agama RI (bersama LPDP)',
    dest: 'Umum', level: 'S2', priority: 'sedang', status: 'belum-diumumkan', verified: 'resmi',
    coverage: 'Pendanaan studi sesuai ketentuan BIB (didanai LPDP).',
    eligibility: ['Sesuai pedoman tahun berjalan (cek kategori "umum" dan daftar PT tujuan)'],
    docs: ['Sesuai pedoman'],
    timeline: 'Jadwal 2027 belum diumumkan.',
    fit: 'Alternatif LPDP. Kecocokan bergantung pada apakah ETH/UM dan bidang CS/DS ada di daftar tujuan.',
    action: ['Cek pedoman BIB terbaru: daftar PT tujuan & bidang'],
    src: [S.kemenagBU],
  },
  {
    id: 'aceh', name: 'Beasiswa Pemerintah Aceh (BPSDM Aceh)', provider: 'BPSDM Aceh',
    dest: 'Umum', level: 'S2 (dalam & luar negeri, sesuai pengumuman)', priority: 'sedang', status: 'tutup', verified: 'resmi',
    coverage: 'Sesuai pengumuman tahun berjalan.',
    eligibility: ['Umumnya putra/putri Aceh / domisili Aceh (cek pengumuman)'],
    docs: ['Sesuai pengumuman'],
    timeline: 'Program 2026 (LTAPT) sudah tutup. Ada jalur kerja sama (mis. DAAD Jerman), cek pengumuman 2027.',
    fit: 'Relevan karena Anda di Aceh. Cek apakah ETH/UM atau negara tujuannya didukung.',
    action: ['Pantau situs BPSDM Aceh tiap bulan mulai Mar 2027'],
    src: [S.bpsdmAceh],
  },
  {
    id: 'bu', name: 'Beasiswa Unggulan: jenjang S2', provider: 'Kementerian (Puslapdik)',
    dest: 'Umum', level: 'S2', priority: 'rendah', status: 'perlu-verifikasi', verified: 'perkiraan',
    coverage: 'Belum terverifikasi untuk S2 luar negeri.',
    eligibility: ['Belum terverifikasi. Program ini umumnya berfokus dalam negeri'],
    docs: ['Belum terverifikasi'],
    timeline: 'Belum terverifikasi.',
    fit: 'Anda alumni penerima BU S1. Status alumni bisa menjadi nilai tambah di CV, tetapi cek dulu apakah S2 luar negeri didukung.',
    action: ['Tanyakan ke pengelola BU / jaringan awardee'],
    src: [],
  },
  {
    id: 'bi-s1', name: 'Beasiswa Bank Indonesia + komunitas GenBI (S1, sisa masa studi)', provider: 'Bank Indonesia',
    dest: 'Umum', level: 'S1 (sedang berjalan)', priority: 'sedang', status: 'perlu-verifikasi', verified: 'perkiraan',
    coverage: 'Bantuan biaya pendidikan untuk mahasiswa S1 di PTN mitra (besaran & syarat tahun berjalan belum diverifikasi).',
    eligibility: ['Mahasiswa S1 aktif di PTN mitra BI', 'Belum menerima beasiswa lain (umumnya), sehingga kemungkinan bentrok dengan BU'],
    docs: ['Sesuai pengumuman kampus'],
    timeline: 'Biasanya diumumkan melalui kampus. Belum terverifikasi untuk 2027.',
    fit: 'Bukan dana S2, tetapi GenBI memberi jejaring & pemahaman BI yang berguna untuk PCPM. Kemungkinan bentrok dengan status BU, jadi cek aturan dobel beasiswa.',
    action: ['Tanyakan ke bagian kemahasiswaan USK'],
    src: [S.biWeb],
  },
  {
    id: 'bi-tb', name: 'Tugas belajar pegawai BI (jalur setelah PCPM)', provider: 'Bank Indonesia (internal)',
    dest: 'Umum', level: 'S2/S3', priority: 'sedang', status: 'perlu-verifikasi', verified: 'perkiraan',
    coverage: 'Belum terverifikasi. Program internal pegawai.',
    eligibility: ['Pegawai BI, biasanya setelah masa kerja tertentu (belum terverifikasi)'],
    docs: ['Internal'],
    timeline: 'Jangka panjang (beberapa tahun setelah diangkat).',
    fit: 'Skenario "BI dulu, S2 kemudian". Jangan jadikan alasan utama di wawancara PCPM; fokus pada kontribusi di BI.',
    action: ['Tanyakan ke alumni PCPM tentang praktik tugas belajar (informal)'],
    src: [S.biWeb],
  },
  {
    id: 'ojk-tb', name: 'Tugas belajar pegawai OJK (jalur setelah PCAM)', provider: 'OJK (internal)',
    dest: 'Umum', level: 'S2', priority: 'rendah', status: 'perlu-verifikasi', verified: 'perkiraan',
    coverage: 'Belum terverifikasi.',
    eligibility: ['Pegawai OJK (belum terverifikasi)'],
    docs: ['Internal'],
    timeline: 'Jangka panjang.',
    fit: 'Sama dengan jalur BI: S2 sebagai pengembangan karier, bukan jalur langsung.',
    action: ['Tanyakan ke pegawai OJK saat networking'],
    src: [S.ojkWeb],
  },
  {
    id: 'isdb', name: 'IsDB Scholarship Programme (Master)', provider: 'Islamic Development Bank',
    dest: 'Umum', level: 'S2', priority: 'rendah', status: 'perlu-verifikasi', verified: 'perkiraan',
    coverage: 'Belum terverifikasi untuk siklus berikutnya.',
    eligibility: ['Warga negara anggota IsDB (Indonesia anggota)', 'Bidang & universitas tujuan sesuai pedoman (belum terverifikasi)'],
    docs: ['Sesuai pedoman'],
    timeline: 'Belum terverifikasi.',
    fit: 'Opsi tambahan. Cek apakah studi di Swiss/Malaysia dan bidang AI/DS didukung.',
    action: ['Baca pedoman resmi terbaru'],
    src: [ext('IsDB: Scholarships', 'https://www.isdb.org/scholarships')],
  },
]

export const EXCLUDED = [
  { name: 'Swiss Government Excellence Scholarships', why: 'Untuk peneliti doktoral/postdoc. Jenjang master tidak didukung (kecuali seni untuk negara tertentu).', src: S.sgES },
  { name: 'Beasiswa Garuda', why: 'Hanya jenjang S1/D4.', src: null },
]

const verified = (label: string, url: string): Src => ({ label, url, checked: '2026-12-22', type: 'resmi' })

export const ALTERNATIVE_SCHOLARSHIPS: (Omit<Scholarship, 'dest'> & { dest: string; deadline?: { date: string; time: string; opens?: string } })[] = [
  {
    id: 'erasmus-mundus', name: 'Erasmus Mundus Joint Masters', provider: 'Uni Eropa dan konsorsium perguruan tinggi',
    dest: 'Konsorsium lintas negara', level: 'S2', priority: 'rendah', status: 'berkelanjutan', verified: 'resmi',
    coverage: 'Beasiswa penuh tersedia bagi pelamar dengan peringkat terbaik. Cakupannya meliputi biaya partisipasi dan kontribusi untuk biaya perjalanan, visa, serta hidup.',
    eligibility: [
      'Pelamar dari Indonesia dapat mendaftar. Kamu perlu gelar S1 atau sedang di tahun terakhir dan akan lulus sebelum program dimulai.',
      'Setiap konsorsium menentukan jurusan asal, prasyarat mata kuliah, kemampuan bahasa, dan proses seleksinya. Cek program yang kamu pilih.',
    ],
    docs: ['Siapkan transkrip dan ijazah atau bukti akan lulus. Cek apakah program juga meminta sertifikat bahasa, surat motivasi, CV, dan referensi.'],
    timeline: 'Banyak program menerima aplikasi sekitar Oktober hingga Januari. Tanggal dan jalur pengajuan beasiswa ditetapkan oleh konsorsium.',
    fit: 'Pendanaan melekat pada program magister bersama yang tercantum di katalog. Untuk MSc reguler ETH atau UM, cari pendanaan yang mendukung program tersebut.',
    action: ['Cari program yang sesuai bidang AI atau Data Science di katalog', 'Bandingkan kampus, mobilitas, syarat bahasa, dan tenggat program pilihan'],
    src: [verified('Erasmus+ · Panduan dan katalog Joint Masters', 'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters')],
  },
  {
    id: 'chevening', name: 'Chevening', provider: 'Pemerintah Britania Raya',
    dest: 'Britania Raya', level: 'S2 terstruktur, 1 tahun', priority: 'rendah', status: 'tutup', verified: 'resmi',
    coverage: 'Mendukung studi magister penuh waktu di Britania Raya. Cek ketentuan biaya untuk pilihan programmu.',
    eligibility: [
      'Warga negara yang memenuhi ketentuan Chevening, termasuk Indonesia, dan bersedia pulang minimal dua tahun setelah masa beasiswa berakhir.',
      'Sudah menyelesaikan S1 minimal dua tahun sebelum tenggat dan punya sedikitnya 2.800 jam pengalaman setelah menyelesaikan S1. Kerja, magang, dan kegiatan sukarela yang memenuhi ketentuan dapat dihitung.',
      'Pilih tiga program magister UK yang memenuhi ketentuan. Ajukan admisi ke universitas secara terpisah dan dapatkan minimal satu tawaran tanpa syarat pada tenggat Chevening.',
    ],
    docs: ['Siapkan bukti kelulusan, pilihan tiga program, riwayat pengalaman, jawaban esai, dan dua pemberi referensi. Persyaratan bahasa tetap mengikuti kampus.'],
    timeline: 'Pendaftaran untuk kuliah 2027–2028 ditutup pada Oktober 2026. Tenggat tawaran kampus untuk kandidat siklus itu adalah 8 Juli 2027 pukul 17.00 waktu musim panas UK.',
    fit: 'Pilihan jika kamu membuka jalur magister di UK. Hitung pengalaman setelah S1 sebelum menyiapkan aplikasi.',
    action: ['Catat jam pengalaman setelah S1', 'Pilih tiga program UK dan cek tenggat admisi masing-masing'],
    src: [
      verified('Chevening · Kelayakan', 'https://www.chevening.org/resource-hub/guidance/eligibility/'),
      verified('Chevening · Jadwal seleksi', 'https://www.chevening.org/scholarships/application-timeline/'),
    ],
  },
  {
    id: 'fulbright', name: 'Fulbright Master’s Degree Scholarship', provider: 'AMINEF',
    dest: 'Amerika Serikat', level: 'S2, 1–2 tahun', priority: 'rendah', status: 'buka', verified: 'resmi',
    coverage: 'Mendukung biaya kuliah, biaya hidup, asuransi kesehatan, dan perjalanan sesuai ketentuan AMINEF.',
    eligibility: [
      'WNI, sudah lulus S1 dengan IPK minimal 3,00 dari 4,00. Cek juga ketentuan domisili dan keadaan yang membuat pelamar tidak memenuhi syarat.',
      'Ambang bahasa yang dicantumkan AMINEF adalah IELTS 6,5, TOEFL ITP 550, TOEFL iBT 80 pada skala 0–120 atau 4,0 pada skala 1–6, atau Duolingo 125. Cek tabel skor untuk bidang studi yang dituju.',
      'Tunjukkan pengalaman kepemimpinan atau kontribusi komunitas, kesiapan belajar penuh waktu, dan rencana pulang serta berkarya di Indonesia.',
    ],
    docs: ['Study objective, personal statement, contoh tulisan akademik, tiga referensi, CV, KTP/paspor, sertifikat bahasa, serta ijazah dan transkrip dengan terjemahan sesuai petunjuk AMINEF.'],
    timeline: 'AMINEF mencantumkan tenggat 15 Februari 2027 pukul 23.59 WIB.',
    deadline: { date: '2027-02-15', time: '23.59 WIB' },
    fit: 'Pendanaan untuk magister di Amerika Serikat. Siapkan contoh tulisan akademik lebih awal agar ada waktu untuk revisi.',
    action: ['Cek ambang tes bahasa untuk bidang studimu', 'Susun draf tujuan studi dan hubungi tiga pemberi referensi'],
    src: [verified('AMINEF · Fulbright Master’s Degree Scholarship', 'https://www.aminef.or.id/grants-for-indonesians/fulbright-programs/scholarship/fulbright-masters-degree-scholarship/')],
  },
  {
    id: 'australia-awards', name: 'Australia Awards Scholarships', provider: 'Australia Awards in Indonesia',
    dest: 'Australia', level: 'S2 / S3', priority: 'rendah', status: 'akan-dibuka', verified: 'resmi',
    coverage: 'Untuk studi pascasarjana di institusi Australia yang memenuhi ketentuan. Manfaat dan kegiatan persiapan dijelaskan dalam panduan program.',
    eligibility: [
      'Untuk mendaftar S2, pelamar Indonesia harus sudah bergelar S1. Tentukan dulu kategori yang sesuai: Pemerintah Indonesia, Equity Target Groups, atau Non-Target.',
      'Untuk S2 kategori Pemerintah dan Non-Target, ambang yang tercantum adalah IPK 2,90 dan IELTS 6,0. Untuk Equity Target Groups, IPK 2,75 dan IELTS 4,5. Pilihan TOEFL dan PTE serta masa berlaku hasil tes tertera di panduan.',
      'Jelaskan hubungan bidang studi dengan pekerjaan atau kontribusi untuk Indonesia. Pilihan program dan kewajiban persiapan mengikuti ketentuan penyelenggara.',
    ],
    docs: ['Ijazah/transkrip, bukti bahasa, dan dokumen kategori yang diminta. Jalur magister dengan komponen riset minimal 50% meminta garis besar proposal di formulir.'],
    timeline: 'Untuk mulai kuliah pada 2028, laman aplikasi mencantumkan 1 Februari sampai 28 April 2027 pukul 11.00 WIB.',
    deadline: { date: '2027-04-28', time: '11.00 WIB', opens: '2027-02-01' },
    fit: 'Opsi untuk S2 di Australia melalui skema reguler Australia Awards.',
    action: ['Cek kategori, ambang tes bahasa, dan masa berlaku sertifikat', 'Pilih program dan jelaskan manfaatnya bagi pekerjaan atau komunitasmu'],
    src: [
      verified('Australia Awards Indonesia · Syarat dan kategori', 'https://www.australiaawardsindonesia.org/content/158/12/general?lang=id'),
      verified('Australia Awards Indonesia · Cara mendaftar', 'https://www.australiaawardsindonesia.org/content/35/12/application-process?lang=en&sub=true'),
      verified('Australia Awards Indonesia · Tanya jawab pendaftaran', 'https://www.australiaawardsindonesia.org/content/38/12/application-faqs?sub=true'),
    ],
  },
  {
    id: 'mext', name: 'MEXT Research Students', provider: 'Kedutaan Besar Jepang di Indonesia',
    dest: 'Jepang', level: 'Research Student menuju S2 / S3', priority: 'rendah', status: 'tutup', verified: 'historis',
    coverage: 'Siklus 2027 mencantumkan biaya kuliah, tunjangan hidup, dan tiket pesawat sesuai ketentuan.',
    eligibility: [
      'Pada jalur kedutaan siklus 2027, pelamar lulusan D4/S1/S2 dengan IPK akhir minimal 3,20 dan bidang studi yang sejalur dengan pendidikan sebelumnya.',
      'Batas usia siklus tersebut adalah 34 tahun pada 1 April 2027. Contoh sertifikat bahasa yang diterima: IELTS 5,5, TOEFL iBT 72, atau JLPT N2.',
      'Seleksi awal meliputi pemeriksaan dokumen, tes tulis, dan wawancara. Kandidat yang lolos tahap awal mencari surat penerimaan dari universitas di Jepang. Perpindahan ke program gelar mengikuti seleksi kampus.',
    ],
    docs: ['Form aplikasi, Field of Study and Research Plan, ijazah/transkrip, abstrak tugas akhir, rekomendasi, dan bukti bahasa. Ikuti format serta jumlah salinan dari kedutaan.'],
    timeline: 'Untuk siklus 2027, pendaftaran jalur kedutaan berlangsung 1–22 April 2026. Ambang dan tanggal di atas adalah acuan siklus tersebut.',
    fit: 'Cocok dipertimbangkan jika ingin menempuh jalur riset di Jepang dan bisa menjelaskan kesinambungan bidang studi.',
    action: ['Susun pertanyaan riset dan cari laboratorium yang sejalan', 'Cek pengumuman berikutnya untuk batas usia, format dokumen, dan jadwal tes'],
    src: [verified('Kedutaan Jepang · MEXT Research Students 2027', 'https://www.id.emb-japan.go.jp/itpr_id/sch_rs.html')],
  },
  {
    id: 'gks', name: 'Global Korea Scholarship Graduate (GKS-G)', provider: 'NIIED / Study in Korea',
    dest: 'Korea Selatan', level: 'S2 / S3', priority: 'rendah', status: 'belum-diumumkan', verified: 'resmi',
    coverage: 'Program mendukung studi, biaya perjalanan, dan tunjangan sesuai jalur. Beberapa jalur mencakup pelatihan bahasa Korea.',
    eligibility: [
      'Pelamar dan kedua orang tua berkewarganegaraan non-Korea. Syarat umum usia di bawah 40 tahun. Cek pengecualian dan tanggal acuannya di pedoman.',
      'Untuk S2, gunakan gelar S1 sebagai kualifikasi. Ringkasan resmi menetapkan prestasi akademik setidaknya 80% dari program terakhir. Gunakan konversi IPK yang diakui dalam pedoman jika skala transkrip berbeda.',
      'Bandingkan Embassy Track dengan University Track. Keduanya memiliki pilihan kampus, kuota, cara kirim berkas, dan tenggat yang berbeda.',
    ],
    docs: ['Siapkan paspor atau bukti kewarganegaraan dan hubungan keluarga, ijazah/transkrip, rencana studi, serta rekomendasi. Periksa ketentuan legalisasi dan sertifikat bahasa pada jalur pilihanmu.'],
    timeline: 'Gunakan pengumuman Study in Korea dan kedutaan untuk siklus yang kamu incar. Pengumuman Indonesia 2026 dapat dipakai sebagai contoh alur.',
    fit: 'Opsi untuk program magister di Korea Selatan. Periksa bahasa pengantar dan daftar kampus yang tersedia pada jalurmu.',
    action: ['Cek format konversi IPK dari kampus asal', 'Pilih jalur pendaftaran setelah memeriksa kampus dan kuota Indonesia'],
    src: [
      verified('Study in Korea · Kelayakan dan jalur GKS', 'https://www.studyinkorea.go.kr/en/plan/scholarship.do?tab=gks-tab1'),
      verified('Kedutaan Korea di Indonesia · Pengumuman GKS-G 2026', 'https://overseas.mofa.go.kr/id-id/brd/m_2707/view.do?seq=761634'),
    ],
  },
]

export const LPDP_PREP = {
  admin: [
    { id: 'policy', label: 'Baca Kebijakan Beasiswa terbaru, catat batas usia, IPK, sertifikat bahasa' },
    { id: 'pt', label: 'Pastikan ETH (dan UM) ada di daftar PT tujuan + jurusan sesuai' },
    { id: 'loa', label: 'LoA unconditional (setelah admisi ETH)' },
    { id: 'eng', label: 'Sertifikat bahasa Inggris masih berlaku saat pendaftaran' },
    { id: 'reco', label: 'Surat rekomendasi (format LPDP)' },
    { id: 'docs', label: 'KTP, ijazah, transkrip, surat pernyataan, scan rapi PDF' },
  ],
  sbs: [
    { id: 'verbal', label: 'Latihan verbal & penalaran (gunakan bank TPD di Tryout Center)' },
    { id: 'kuant', label: 'Latihan kuantitatif & deret' },
    { id: 'exempt', label: 'Cek apakah pengecualian SBS untuk pemegang LoA unconditional STEM masih berlaku' },
  ],
  substansi: [
    { id: 'story', label: 'Cerita diri 2 menit: Aceh, BU, BI internship, TA DBD' },
    { id: 'contrib', label: 'Rencana kontribusi spesifik & terukur (institusi, sektor, 5 tahun)' },
    { id: 'why', label: 'Mengapa ETH/program ini (sebut 2–3 MK & 1 lab)' },
    { id: 'nation', label: 'Wawasan kebangsaan & isu terkini (ekonomi digital, kesehatan publik)' },
    { id: 'mock', label: '3 kali simulasi wawancara dengan teman/alumni' },
  ],
  essays: [
    { id: 'lpdp-essay-contrib', title: 'Esai kontribusi untuk Indonesia', prompt: 'Jelaskan kontribusi yang telah dan akan Anda lakukan untuk Indonesia, kaitkan dengan bidang studi. Gunakan contoh konkret: TA ekstraksi informasi DBD, pengalaman di BI KPw Aceh, peran Google Student Ambassador.' },
    { id: 'lpdp-essay-plan', title: 'Rencana studi', prompt: 'Uraikan rencana studi per semester (MK, proyek, riset), alasan memilih ETH, dan rencana setelah lulus.' },
  ],
}
