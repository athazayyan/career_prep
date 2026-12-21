import type { Src } from '../components/ui'
import { CHECKED, S } from './profile'

export type SchStatus = 'buka' | 'tutup' | 'belum-diumumkan' | 'perlu-verifikasi' | 'berkelanjutan'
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
  { name: 'Erasmus Mundus', why: 'Program konsorsium Eropa. Tidak membiayai MSc reguler di ETH atau UM.', src: null },
  { name: 'Chevening', why: 'Hanya untuk universitas di Inggris.', src: null },
  { name: 'Fulbright', why: 'Hanya untuk universitas di Amerika Serikat.', src: null },
  { name: 'Australia Awards / MEXT / GKS', why: 'Negara tujuan berbeda dari jalur ETH/UM. Relevan hanya jika rencana S2 berubah.', src: null },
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
