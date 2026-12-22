import { StudyModule } from '../components/StudyModule'
import { CAREER_STUDY } from '../data/study/career'
import { CoursePrep } from './Courses'
import { GroupTabs, PathwayHeader, PathwayOverview, SourceList, useGroupTab, type TabGroup } from '../components/workspace'
import { pathwayById } from '../data/pathways'
import { useState } from 'react'
import { Acc, Card, Checklist, DraftBox, K, KindLegend, NotesBox, Sources } from '../components/ui'
import { S, PROFILE } from '../data/profile'
import { navigate, useStore, setText } from '../store'
import { ETH_CHECK } from '../data/pathwayData'


function GapTable() {
  const rows = [
    { area: 'Matematika: analisis/kalkulus (termasuk multivariabel)', s1: 'Pengantar Kalkulus (AB)', gap: 'Besar', act: 'Modul Mathematics: Kalkulus (turunan parsial, Hessian), dan MOOC kalkulus multivariabel bersertifikat' },
    { area: 'Matematika: aljabar linier', s1: 'Aljabar Linier (A), Komputasi Numerik (A)', gap: 'Kecil', act: 'Perdalam SVD/PCA dan bukti' },
    { area: 'Probabilitas & statistika formal', s1: 'Metode Statistika (AB)', gap: 'Sedang sampai besar', act: 'Probabilitas berbasis kalkulus (distribusi, MLE, multivariat)' },
    { area: 'Algoritma & struktur data', s1: 'Struktur Data & Algoritma (A), Teori Graf (A)', gap: 'Kecil', act: 'LeetCode + analisis kompleksitas formal' },
    { area: 'Teori komputasi (automata, complexity)', s1: 'Struktur Diskrit (B). Tidak terlihat MK teori komputasi di daftar', gap: 'Perlu dicek', act: 'Pastikan transkrip memuat MK terkait, jika tidak, ambil MOOC/kuliah' },
    { area: 'Machine learning / AI', s1: 'Pembelajaran Mesin (A), NLP (A), Visi Komputer (A), KA (AB)', gap: 'Kecil (aplikatif)', act: 'Tambah kedalaman teori (PAI, optimisasi)' },
    { area: 'Sistem (OS, jaringan, basis data)', s1: 'Tidak tercantum di daftar penting. Cek transkrip lengkap', gap: 'Perlu dicek', act: 'Siapkan course description untuk MK sistem yang ada' },
    { area: 'Riset', s1: 'TA GLiNER vs Qwen (NER DBD)', gap: 'Sedang', act: 'Ubah TA menjadi preprint/paper workshop. Ini nilai jual utama motivation letter.' },
  ]
  const statusRaw = useStore((s) => s.texts['eth-gap'] ?? '{}')
  let status: Record<string, string> = {}
  try { status = JSON.parse(statusRaw) } catch { status = {} }
  return (
    <div style={{ overflowX: 'auto' }}>
      <table>
        <thead><tr><th>Area yang dinilai</th><th>Bukti dari transkrip Anda</th><th>Kesenjangan</th><th>Aksi</th><th>Status</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.area}>
              <td>{r.area}</td><td className="small">{r.s1}</td>
              <td><span className={`badge ${r.gap.startsWith('Besar') ? 'b-tinggi' : r.gap.startsWith('Kecil') ? 'b-rendah' : 'b-sedang'}`}>{r.gap}</span></td>
              <td className="small">{r.act}</td>
              <td>
                <select value={status[r.area] ?? ''} onChange={(e) => setText('eth-gap', JSON.stringify({ ...status, [r.area]: e.target.value }))}>
                  <option value="">-</option><option>Belum</option><option>Proses</option><option>Tertutup</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="tiny muted mt"><K k="rekomendasi" /> Penilaian kesenjangan ini adalah analisis persiapan berdasarkan daftar mata kuliah yang Anda sebutkan, bukan keputusan komite ETH. ETH menilai isi kurikulum S1 terhadap "performance prerequisites" tiap program.</p>
    </div>
  )
}

export function CostCalc({ currency, items, note, extraKey, extraLabel, defaultYears = 2 }: { currency: string; items: { label: string; amount: number }[]; note?: string; extraKey?: string; extraLabel?: string; defaultYears?: number }) {
  const key = `rate-${currency}`
  const saved = useStore((s) => s.texts[key] ?? '')
  const extraSaved = useStore((s) => (extraKey ? s.texts[extraKey] ?? '' : ''))
  const [years, setYears] = useState(defaultYears)
  const rate = Number(saved) || 0
  const extra = Number(extraSaved) || 0
  const perYear = items.reduce((a, b) => a + b.amount, 0) + extra
  return (
    <div>
      <table>
        <tbody>
          {items.map((i) => <tr key={i.label}><td>{i.label}</td><td className="num" style={{ textAlign: 'right' }}>{currency} {i.amount.toLocaleString('en-US')}</td></tr>)}
          {extraKey && (
            <tr><td>{extraLabel}</td><td style={{ textAlign: 'right' }}><input type="number" value={extraSaved} placeholder="isi" onChange={(e) => setText(extraKey, e.target.value)} style={{ width: 130, textAlign: 'right' }} /></td></tr>
          )}
          <tr><td><b>Total per tahun</b></td><td className="num" style={{ textAlign: 'right' }}><b>{currency} {perYear.toLocaleString('en-US')}</b></td></tr>
        </tbody>
      </table>
      <div className="row mt">
        <label className="field">Kurs hari ini (IDR per 1 {currency})<input type="number" value={saved} placeholder="isi sendiri" onChange={(e) => setText(key, e.target.value)} style={{ width: 160 }} /></label>
        <label className="field">Durasi (tahun)<input type="number" min={0.5} step={0.5} value={years} onChange={(e) => setYears(Number(e.target.value))} style={{ width: 90 }} /></label>
        {rate > 0 && <div style={{ marginTop: 18 }}>≈ <b>Rp {(perYear * years * rate).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</b> untuk {years} tahun</div>}
      </div>
      {note && <p className="tiny muted mt">{note}</p>}
    </div>
  )
}

const GROUPS: TabGroup<string>[] = [
  { id: 'overview', label: 'Overview', subs: [{ id: 'overview', label: 'Overview' }] },
  { id: 'programs', label: 'Programs', subs: [{ id: 'program', label: 'Struktur program' }] },
  { id: 'academic', label: 'Academic Requirements', subs: [{ id: 'syarat', label: 'Persyaratan' }, { id: 'sks', label: 'SKS vs ECTS' }] },
  { id: 'curriculum', label: 'Curriculum', subs: [{ id: 'gap', label: 'Kesenjangan transkrip' }, { id: 'kurikulum', label: 'Persiapan mata kuliah' }] },
  { id: 'funding', label: 'Funding', subs: [{ id: 'biaya', label: 'Biaya & ESOP' }] },
  { id: 'application', label: 'Application', subs: [{ id: 'jadwal', label: 'Jadwal & intake' }, { id: 'aplikasi', label: 'Dokumen & strategi' }] },
  { id: 'sources', label: 'Sources', subs: [{ id: 'sources', label: 'Sources' }] },
]

export default function ETHPage() {
  const [tab, setTab] = useGroupTab(GROUPS, 'overview')
  return (
    <div>
      <PathwayHeader id="eth" />
      <StudyModule module={CAREER_STUDY.eth} />
      <GroupTabs groups={GROUPS} value={tab} onChange={setTab} />

      {tab === 'overview' && <PathwayOverview id="eth"><div className="small"><KindLegend /></div></PathwayOverview>}
      {tab === 'sources' && <SourceList keys={pathwayById('eth').sources} />}


      {tab === 'program' && (
        <div className="stack">
          <Card title={<h2>MSc Computer Science <K k="resmi" /></h2>}>
            <ul>
              <li>120 ECTS, 2 tahun, bahasa Inggris. Gelar: Master of Science ETH in Computer Science.</li>
              <li>5 major: Data Management Systems, <b>Machine Intelligence</b>, Secure and Reliable Systems, Visual and Interactive Computing, Theoretical Computer Science. Minor dipilih sesuai bagan kombinasi major/minor.</li>
              <li>Machine Intelligence: pembuatan model otomatis dari data & pengetahuan, generalisasi & learnability, supervised/weakly supervised/unsupervised/online learning, machine perception, sistem cerdas untuk data dunia nyata (parafrase halaman D-INFK).</li>
            </ul>
            <h4>Core courses major Machine Intelligence (katalog D-INFK, 29.04.2026)</h4>
            <table>
              <thead><tr><th>Nomor</th><th>Mata kuliah</th><th>Semester</th><th>ECTS</th></tr></thead>
              <tbody>
                {[['252-0535-00', 'Advanced Machine Learning', 'AS', 10], ['261-5110-00', 'Optimization for Data Science', 'AS', 10], ['263-3210-00', 'Deep Learning', 'AS', 8], ['263-5210-00', 'Probabilistic Artificial Intelligence', 'AS', 8], ['263-5354-00', 'Large Language Models', 'SS', 8]].map((r) => (
                  <tr key={r[0]}><td className="num">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td className="num">{r[3]}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="small mt"><b>Contoh core electives MI:</b> Natural Language Processing (7), Computer Vision (8), Reliable and Trustworthy AI (6), Guarantees for ML (7), Foundations of Reinforcement Learning (7), 3D Vision (5), ML for Health Care (5), Computational Semantics for NLP (6), Mathematics of Information (9), Computational Statistics (8). AS = autumn, SS = spring.</p>
            <p className="small muted">Pembagian ECTS per kategori (major, minor, seminar, interfocus, GESS/Science in Perspective, tesis) ada di Study Guide D-INFK. <b>Tidak terverifikasi dalam pengecekan ini</b>, jadi baca dokumen resminya sebelum menyusun rencana studi.</p>
            <Sources items={[S.ethCsMaster, S.ethVvz]} />
          </Card>
          <Card title={<h2>MSc Data Science <K k="resmi" /></h2>}>
            <ul>
              <li>120 ECTS, 2 tahun, bahasa Inggris. Program gabungan D-INFK, D-MATH, D-ITET. Regulasi 2023 berlaku untuk mahasiswa mulai HS2023.</li>
              <li>Inti program: <b>Data Science Laboratory</b> (masalah interdisipliner dari pemodelan sampai implementasi & validasi).</li>
              <li>Master's thesis wajib, ±6 bulan penuh waktu, dibimbing profesor program DS (tesis industri dimungkinkan).</li>
              <li>"Research in Data Science" adalah core elective. Syaratnya sudah lulus ≥ 1 core Data Management & Processing dan ≥ 1 core Data Analysis.</li>
            </ul>
            <div className="grid g2">
              <div>
                <h4>Core: Data Analysis</h4>
                <ul className="small"><li>Advanced Machine Learning (AS, 10)</li><li>Probabilistic Artificial Intelligence (AS, 8)</li><li>Mathematics of Data Science (AS, 8)</li><li>Mathematics of Information (SS, 9)</li><li>Computational Statistics (SS, 8)</li></ul>
              </div>
              <div>
                <h4>Core: Data Management & Processing</h4>
                <ul className="small"><li>Big Data (AS, 10)</li><li>Data Management Systems (AS, 8)</li><li>Advanced Algorithms (AS, 9)</li><li>Optimization for Data Science (AS, 10)</li><li>Algorithmic Foundations of Data Science (SS, 10)</li></ul>
              </div>
            </div>
            <p className="small muted">Sumber: "Tentative Course Catalogue, Regulations 2023" (Desember 2026, non-binding). Daftar mengikat ada di VVZ.</p>
            <Sources items={[S.ethDsMaster, S.ethVvz]} />
          </Card>
          <Card title={<h2>CS (MI) atau Data Science? <K k="rekomendasi" /></h2>}>
            <ul>
              <li><b>CS-MI</b> cocok jika ingin fokus model AI (LLM, DL, PAI) dan jalur riset/PhD atau AI engineer.</li>
              <li><b>Data Science</b> lebih seimbang antara statistik, manajemen data, dan algoritma. Cocok untuk karier data scientist di lembaga keuangan/bank sentral (selaras Plan A/B).</li>
              <li>Profil Anda (NLP, CV, ML nilai A + TA NER) kuat untuk keduanya. Kelemahan matematika formal relevan untuk keduanya (AML, PAI, ODS ada di kedua program).</li>
              <li>Periksa aturan resmi apakah boleh melamar lebih dari satu program di periode yang sama sebelum memutuskan.</li>
            </ul>
          </Card>
        </div>
      )}

      {tab === 'syarat' && (
        <div className="stack">
          <Card title={<h2>Persyaratan aplikasi (CS & DS) <K k="resmi" /></h2>}>
            <ul>
              <li><b>Bahasa Inggris:</b> bukti level <b>C1</b> wajib ada <b>paling lambat pada tenggat aplikasi</b>. Sertifikat yang terlambat, tidak valid, atau kurang ditolak secara formal. TOEFL, IELTS, dan C1 Advanced maksimal berumur <b>2 tahun</b> (C2 Proficiency dan C1 Advanced grade A: 5 tahun). TOEFL dikirim via ETS (kode institusi 9038). IELTS diverifikasi via TRF.</li>
              <li><b>Angka minimum per tes</b> tidak terbaca dari halaman resmi saat pengecekan. Sumber pihak ketiga umumnya menyebut IELTS Academic 7.0. Gunakan <b>7.0 (tanpa komponen &lt; 6.5) sebagai target aman</b> <K k="perkiraan" />, dan verifikasi tabel resmi sebelum mendaftar.</li>
              <li><b>Pengecualian bahasa:</b> antara lain S1 yang sepenuhnya berbahasa Inggris dengan konfirmasi resmi. S1 Informatika USK kemungkinan tidak memenuhi, jadi siapkan tes.</li>
              <li><b>Motivation letter:</b> ±1 halaman A4, dalam bahasa pengantar program.</li>
              <li><b>Dua surat rekomendasi</b> berbahasa Inggris. ETH sangat mengutamakan referee akademik.</li>
              <li><b>Nilai minimum:</b> ETH menerbitkan "minimum overall average grade" untuk CS dan DS (rentang di halaman 68/100 sampai 90/100 atau 3,5/4 sampai 4,3/5). Nilai spesifik per program tidak terekstrak. Cek tabelnya. IPK 3,86/4 kemungkinan di atas ambang, tetapi nilai di atas ambang <b>tidak menjamin</b> diterima.</li>
              <li><b>Prasyarat konten:</b> tiap program memiliki "performance prerequisites" (area & ECTS yang diharapkan). Komite membandingkan isi kurikulum S1 Anda, dan kekurangan dapat berujung penolakan atau syarat tambahan.</li>
              <li><b>Disiplin yang memenuhi syarat:</b> CS menyebut Computer Science atau bidang terkait. DS menyebut CS, EE, ME, Matematika, Fisika. Informatika termasuk.</li>
              <li><b>GRE:</b> tidak disebutkan di halaman aplikasi CS/DS yang dibaca.</li>
            </ul>
            <Sources items={[S.ethCs, S.ethDs, S.ethLang, S.ethMinGrade]} />
          </Card>
        </div>
      )}

      {tab === 'jadwal' && (
        <div className="stack">
          <Card title={<h2>Periode aplikasi <K k="resmi" /></h2>}>
            <ul>
              <li>Untuk intake <b>Autumn Semester 2027</b>: pemegang S1 non-Swiss wajib melamar <b>1 to 30 November 2026</b> (tenggat Senin, 30 Nov 2026, 11:59 CET). Periode ini <b>sudah tutup</b>.</li>
              <li>Periode April (1 to 30 April 2027) hanya untuk pemegang S1 Swiss.</li>
              <li><b>Masuk di semester musim semi tidak dimungkinkan.</b> Hanya intake autumn (September).</li>
              <li>Aplikasi terlambat/tidak lengkap tidak diproses.</li>
            </ul>
            <Sources items={[S.ethDates]} />
          </Card>
          <Card title={<h2>Target intake realistis untuk Anda <K k="rekomendasi" /></h2>}>
            <table>
              <thead><tr><th>Waktu</th><th>Aksi</th><th>Status info</th></tr></thead>
              <tbody>
                <tr><td>Jan sampai Mar 2027</td><td>IELTS ≥ 7.0. Tentukan program & calon pemberi rekomendasi. Ubah TA menjadi draf paper.</td><td><K k="rekomendasi" /></td></tr>
                <tr><td>Jun sampai Agt 2027</td><td>Sidang & lulus S1. Minta surat peringkat, ijazah & transkrip terjemahan, course description.</td><td><K k="rekomendasi" /></td></tr>
                <tr><td>Sep sampai Okt 2027</td><td>Finalisasi motivation letter, ESOP pre-proposal, kirim permintaan rekomendasi (≥ 6 minggu sebelum tenggat).</td><td><K k="rekomendasi" /></td></tr>
                <tr><td>1 sampai 30 Nov 2027</td><td>Jendela aplikasi + ESOP untuk intake <b>HS 2028</b></td><td><K k="perkiraan">Pola tahunan; tunggu pengumuman</K></td></tr>
                <tr><td>Feb sampai Mar 2028</td><td>Kemungkinan wawancara ESOP (Feb), keputusan ESOP akhir Maret (pola)</td><td><K k="perkiraan" /></td></tr>
                <tr><td>Sep 2028</td><td>Mulai studi (HS 2028)</td><td><K k="perkiraan" /></td></tr>
              </tbody>
            </table>
            <p className="small mt">Konsekuensi: jika diterima PCPM BI, PCPM melibatkan ikatan dinas. ETH 2028 dan PCPM tidak bisa dijalankan bersamaan. Lihat Decision Journal untuk titik keputusan dan skenario.</p>
          </Card>
        </div>
      )}

      {tab === 'biaya' && (
        <div className="stack">
          <Card title={<h2>Biaya kuliah & hidup <K k="resmi" /></h2>}>
            <p className="small">Uang kuliah: <b>CHF 2.190 per semester</b> ("threefold tuition fee", berlaku sejak autumn 2025 untuk mahasiswa yang tidak memenuhi kriteria tarif sederhana; ini kelompok sebagian besar mahasiswa internasional). Tarif sederhana CHF 730/semester untuk warga Swiss/Liechtenstein dan kelompok tertentu.</p>
            <CostCalc currency="CHF" items={[
              { label: 'Uang kuliah (termasuk biaya ujian), Group 2', amount: 4380 },
              { label: 'Biaya wajib lain (ASVZ, Scholarship Fund, VSETH)', amount: 148 },
              { label: 'Bahan studi', amount: 1000 },
              { label: 'Ekskursi', amount: 500 },
              { label: 'Sewa kamar (rata-rata kanton Zurich 2024)', amount: 11300 },
              { label: 'Makan', amount: 7200 },
              { label: 'Transport umum (usia ≤ 25)', amount: 586 },
              { label: 'Asuransi kesehatan (non-EU/EFTA, rata-rata)', amount: 1320 },
              { label: 'Pengeluaran pribadi', amount: 1680 },
            ]} note="Sumber: ETH Financial Aid Office, 'Study and Living Costs, International students (approximate)'. Total resmi Group 2 (kecuali D-ARCH): CHF 28.100/tahun. Isi kurs sendiri. Aplikasi ini tidak menyimpan kurs otomatis agar tidak menampilkan data basi." />
            <Sources items={[S.ethFees, S.ethCostPdf]} />
          </Card>
          <Card title={<h2>ESOP (Excellence Scholarship & Opportunity Programme) <K k="resmi" /></h2>}>
            <ul>
              <li><b>Nilai:</b> CHF 12.000 per semester, <b>mulai HS27 CHF 13.500</b> per semester untuk biaya hidup & studi, <b>plus pembebasan uang kuliah</b>. Diberikan untuk durasi reguler master (3 sampai 4 semester). Menurut ETH, ini menanggung penuh biaya studi & hidup. Ada juga mentoring dan jaringan ETH Foundation.</li>
              <li><b>Eligibilitas:</b> top 10% di program S1 ("grade A", berbasis self-assessment). Tidak eligible jika sudah terdaftar di atau memiliki gelar master.</li>
              <li><b>Waktu:</b> hanya di jendela aplikasi pertama. Untuk HS27: 1 to 30 Nov 2026 (sudah tutup).</li>
              <li><b>Dokumen:</b> thesis pre-proposal yang ditulis sendiri, plus dua surat referensi profesor jika program tidak meminta rekomendasi.</li>
              <li><b>Seleksi:</b> komite admisi program, keputusan akhir oleh Rektor. Wawancara telepon/video mungkin di bulan Februari. ±60 beasiswa untuk 2027/28. Keputusan akhir Maret.</li>
            </ul>
            <p className="small"><b>Penilaian untuk Anda</b> <K k="rekomendasi" />: IPK 3,86 kemungkinan termasuk kelompok teratas, tetapi klaim "top 10%" harus dapat dibuktikan (minta surat peringkat dari prodi). Thesis pre-proposal bisa dikembangkan dari TA: NER multi-entitas + penautan geo-temporal untuk surveilans penyakit berbasis berita, dengan pertanyaan riset tingkat master (mis. robustness LLM vs model kecil, low-resource Indonesian NER).</p>
            <Sources items={[S.ethEsop]} />
          </Card>
          <Card title="Opsi pendanaan lain">
            <p className="small">LPDP masuk daftar 31 universitas unggulan untuk STEM pada tahap II 2026 menurut media (Kompas, Tempo). Lihat halaman Scholarships untuk detail dan status verifikasi.</p>
            <button className="sm" onClick={() => navigate('/scholarships')}>Buka Scholarships →</button>
          </Card>
        </div>
      )}

      {tab === 'kurikulum' && <CoursePrep uni="ETH" />}
      {tab === 'gap' && <Card title="Kesenjangan antara transkrip dan persyaratan"><GapTable /></Card>}

      {tab === 'sks' && (
        <div className="stack">
          <Card title="SKS vs ECTS: jangan dikonversi mentah">
            <div className="grid g2">
              <div>
                <h4>SKS (Indonesia) <K k="resmi" /></h4>
                <p className="small">Permendikbudristek No. 53 Tahun 2023: <b>1 SKS = 45 jam kegiatan belajar per semester</b> (tatap muka, penugasan terstruktur, belajar mandiri). Aturan sebelumnya merinci 1 SKS kuliah = 50 menit tatap muka + 60 menit terstruktur + 60 menit mandiri per minggu. Verifikasi pasal persisnya di salinan peraturan.</p>
              </div>
              <div>
                <h4>ECTS (Eropa) <K k="resmi" /></h4>
                <p className="small">ECTS Users' Guide: 60 ECTS = beban kerja satu tahun penuh waktu (1.500 sampai 1.800 jam), sehingga <b>1 ECTS ≈ 25 sampai 30 jam</b>. ETH memakai sistem ECTS (MSc = 120 ECTS).</p>
              </div>
            </div>
            <h4 className="mt">Mengapa tidak boleh dikonversi langsung</h4>
            <ul className="small">
              <li>Konversi berbasis beban kerja <b>secara teoretis</b>: 45 jam ÷ (25 sampai 30 jam) ≈ 1,5 sampai 1,8 ECTS per SKS. Ini hanya berlaku jika beban kerja nyata mata kuliah sesuai standar, dan sering tidak demikian.</li>
              <li>ETH tidak menilai "jumlah kredit" saja. Komite menilai <b>isi</b> (topik, kedalaman, level) terhadap prasyarat program. Mata kuliah 3 SKS bernama "Kalkulus" bisa jauh lebih ringan daripada Analysis I ETH.</li>
              <li>Total S1 Anda (umumnya ±144 SKS untuk 4 tahun) jelas memenuhi syarat minimum gelar S1 ≥ 3 tahun / 180 ECTS. Pertanyaan sebenarnya adalah kesetaraan <b>isi</b>.</li>
              <li><b>Yang harus disiapkan:</b> course description berbahasa Inggris berisi topik, jam/minggu, referensi buku, dan metode penilaian per mata kuliah, terutama matematika, algoritma, teori, dan ML.</li>
            </ul>
            <SksCalc />
          </Card>
        </div>
      )}

      {tab === 'aplikasi' && (
        <div className="stack">
          <Card title="Checklist dokumen ETH"><Checklist prefix="eth-doc" items={ETH_CHECK} /></Card>
          <Card title={<h2>Strategi memperkuat aplikasi <K k="rekomendasi" /></h2>}>
            <ol>
              <li><b>Riset:</b> jadikan TA (GLiNER vs Qwen untuk NER DBD bahasa Indonesia) sebuah preprint/paper workshop (mis. venue NLP untuk bahasa low-resource atau kesehatan publik). Publikasi kecil pun menunjukkan kesiapan riset.</li>
              <li><b>Matematika:</b> tutup kesenjangan kalkulus multivariabel & probabilitas dengan bukti (sertifikat MOOC atau MK pilihan). Sebutkan di CV.</li>
              <li><b>Rekomendasi:</b> pembimbing TA dan dosen ML/NLP yang mengenal kerja Anda secara detail. Berikan "brag sheet" (proyek, nilai, kontribusi) ≥ 6 minggu sebelum tenggat.</li>
              <li><b>Motivation letter:</b> 1 halaman, spesifik ke major/kursus ETH (AML, PAI, NLP, LLM) dan kelompok riset yang relevan. Hindari cerita umum.</li>
              <li><b>IELTS 7.0+</b> sebelum Agustus 2027 agar ada ruang tes ulang.</li>
              <li><b>Portofolio:</b> GitHub rapi (repo TA dengan README, hasil, dan cara reproduksi).</li>
            </ol>
          </Card>
          <Card title="Draf motivation letter (outline)">
            <p className="small muted">Struktur yang disarankan: (1) pertanyaan riset/masalah yang memotivasi, (2) bukti kesiapan (TA, MK, proyek), (3) mengapa ETH & program ini (kursus/lab spesifik), (4) tujuan setelah lulus (kontribusi ke Indonesia, mis. kebijakan berbasis data), (5) penutup.</p>
            <DraftBox id="eth-ml" rows={12} placeholder={`Draf motivation letter (±1 halaman A4). Profil: ${PROFILE.program}, IPK ${PROFILE.gpa}. TA: ${PROFILE.thesis}`} showCount />
          </Card>
          <Card title="Catatan ETH"><NotesBox id="eth" /></Card>
          <Acc title="Cara mendaftar dari Indonesia (alur umum)">
            <ol className="small">
              <li>Pilih program & cek prasyarat konten + nilai minimum di halaman resmi.</li>
              <li>Siapkan dokumen (lihat checklist). Terjemahan resmi untuk dokumen non-Inggris.</li>
              <li>Daftar via portal eApply ETH pada jendela November, isi data, unggah dokumen, bayar biaya aplikasi (cek nominal di portal).</li>
              <li>Centang ESOP di jendela yang sama bila eligible.</li>
              <li>Setelah diterima: visa pelajar Swiss (melalui Kedutaan Swiss di Jakarta), bukti dana, akomodasi.</li>
            </ol>
          </Acc>
        </div>
      )}
    </div>
  )
}

function SksCalc() {
  const [sks, setSks] = useState(3)
  return (
    <div className="callout mt">
      <b>Kalkulator ilustrasi (bukan konversi resmi)</b>
      <div className="row mt">
        <label className="field">SKS mata kuliah<input type="number" min={1} max={6} value={sks} onChange={(e) => setSks(Number(e.target.value))} style={{ width: 80 }} /></label>
        <div className="small" style={{ marginTop: 18 }}>Beban kerja nominal ≈ {sks * 45} jam per semester, setara ≈ {(sks * 45 / 30).toFixed(1)} sampai {(sks * 45 / 25).toFixed(1)} ECTS <i>jika</i> beban kerja riil sesuai standar.</div>
      </div>
    </div>
  )
}
