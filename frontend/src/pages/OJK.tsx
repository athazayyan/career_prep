import { StudyModule } from '../components/StudyModule'
import { PracticePackages } from '../components/program'
import { CAREER_STUDY } from '../data/study/career'
import { GroupTabs, PathwayHeader, PathwayOverview, SourceList, useGroupTab, type TabGroup } from '../components/workspace'
import { pathwayById } from '../data/pathways'
import { Acc, Card, Checklist, K, KindLegend, NotesBox, Sources } from '../components/ui'
import { AttemptHistory } from '../components/Tryout'
import { CaseStudy, InterviewPractice, type CaseStudyDef } from '../components/Practice'
import { S } from '../data/profile'
import { OJK_DOCS, OJK_INTERVIEW } from '../data/pathwayData'
import { StudyEmbed } from '../components/StudyEmbed'
import { FlashDeck } from '../components/Flashcards'
import { KNOW_CARDS } from '../data/banks'
import { EconModules } from './Econ'




const CASES: CaseStudyDef[] = [
  {
    id: 'c1', title: 'Kasus 1: Lonjakan pengaduan aplikasi pinjaman', minutes: 20,
    context: <p>Skenario fiktif: dalam 3 bulan pengaduan terkait penagihan agresif naik 60%, sebagian besar menyebut aplikasi yang tidak terdaftar.</p>,
    tasks: ['Rancang pipeline data untuk memilah pengaduan (berizin vs ilegal, jenis pelanggaran).', 'Usulkan tindakan pengawasan & edukasi.', 'Indikator keberhasilan apa yang Anda pantau?'],
    model: ['Pipeline: ingest teks pengaduan, lalu NER nama aplikasi/entitas, pencocokan dengan daftar entitas berizin, klasifikasi jenis pelanggaran, dan dashboard per wilayah.', 'Entitas berizin: pemeriksaan/pembinaan, sanksi sesuai ketentuan. Entitas ilegal: koordinasi Satgas PASTI untuk pemblokiran.', 'Edukasi: cek legalitas, prinsip 2L, jangan beri akses kontak.', 'KPI: waktu penanganan, jumlah entitas ilegal yang diblokir, tren pengaduan, cakupan edukasi.'],
  },
  {
    id: 'c2', title: 'Kasus 2: Bank kecil dengan NPL meningkat', minutes: 20,
    context: <p>Skenario fiktif: Bank X (fokus UMKM) mencatat NPL gross naik dari 2,8% menjadi 5,6% dalam setahun, CAR turun dari 18% ke 13%, dan LDR 95%.</p>,
    tasks: ['Interpretasikan ketiga rasio.', 'Apa saja pertanyaan pengawasan yang Anda ajukan ke manajemen bank?', 'Langkah apa yang dapat diminta pengawas?'],
    model: ['NPL naik dua kali lipat menandakan kualitas aset memburuk. CAR turun menunjukkan bantalan modal menipis. LDR tinggi berarti likuiditas ketat.', 'Pertanyaan: konsentrasi sektor/wilayah, kualitas proses kredit, restrukturisasi, kecukupan CKPN, rencana permodalan.', 'Tindakan: rencana tindak (action plan), penambahan modal, perbaikan manajemen risiko kredit, pembatasan ekspansi, pengawasan lebih intensif sesuai ketentuan.'],
  },
]

const SHARED_MAP = [
  { topic: 'Tes potensi dasar (verbal, numerik, logika)', bi: 'Potensi Dasar', ojk: 'Tes Potensi Dasar', note: 'Satu latihan untuk dua seleksi' },
  { topic: 'Bahasa Inggris (grammar, reading ekonomi)', bi: 'Pengetahuan Teknis: Bahasa Inggris', ojk: 'Umumnya bagian TKU (pola historis, pihak ketiga)', note: 'Sinergi dengan IELTS' },
  { topic: 'Makroekonomi Indonesia (PDB, inflasi, NPI, kurs, APBN)', bi: 'Pengetahuan Umum', ojk: 'Konteks sektor jasa keuangan', note: '' },
  { topic: 'Arsitektur sektor keuangan: BI, OJK, LPS, KSSK, P2SK', bi: 'Kebanksentralan', ojk: 'Pengetahuan sektor jasa keuangan', note: 'Wajib paham pembagian peran' },
  { topic: 'Kebijakan moneter & sistem pembayaran', bi: 'Inti', ojk: 'Pendukung', note: '' },
  { topic: 'Perbankan: rasio (CAR, NPL, LDR, BOPO, NIM), manajemen risiko', bi: 'Pendukung (SSK)', ojk: 'Inti', note: '' },
  { topic: 'Pasar modal, IKNB, fintech, aset kripto', bi: 'Pendukung', ojk: 'Inti', note: '' },
  { topic: 'Perlindungan konsumen & literasi keuangan', bi: 'Pendukung', ojk: 'Inti', note: '' },
  { topic: 'Psikologi, kesehatan, wawancara (STAR)', bi: 'Ada', ojk: 'Ada', note: 'Draf cerita STAR dipakai bersama' },
]

const GROUPS: TabGroup<string>[] = [
  { id: 'overview', label: 'Ringkasan', subs: [{ id: 'overview', label: 'Ringkasan' }, { id: 'ringkas', label: 'Jalur & syarat' }, { id: 'timeline', label: 'Timeline' }] },
  { id: 'learning', label: 'Belajar', subs: [{ id: 'materi', label: 'Materi OJK' }, { id: 'peta', label: 'Peta materi BI + OJK' }, { id: 'ekonomi', label: 'Modul ekonomi' }, { id: 'inggris', label: 'Bahasa Inggris' }, { id: 'kartu', label: 'Flashcard' }] },
  { id: 'tryout', label: 'Tryout', subs: [{ id: 'tryout', label: 'Tryout' }, { id: 'riwayat', label: 'Riwayat & kelemahan' }] },
  { id: 'latihan', label: 'Latihan soal', subs: [{ id: 'latihan', label: 'Latihan soal' }] },
  { id: 'interview', label: 'Wawancara', subs: [{ id: 'wawancara', label: 'Wawancara' }, { id: 'kasus', label: 'Studi kasus' }] },
  { id: 'documents', label: 'Berkas', subs: [{ id: 'berkas', label: 'Checklist berkas' }, { id: 'sources', label: 'Sumber' }] },
]

export default function OJKPage() {
  const [tab, setTab] = useGroupTab(GROUPS, 'overview')
  return (
    <div>
      <PathwayHeader id="ojk" />
      <StudyModule module={CAREER_STUDY.ojk} />
      <GroupTabs groups={GROUPS} value={tab} onChange={setTab} />

      {tab === 'overview' && <PathwayOverview id="ojk"><div className="small"><KindLegend /></div></PathwayOverview>}
      {tab === 'sources' && <SourceList keys={pathwayById('ojk').sources} />}


      {tab === 'ringkas' && (
        <div className="stack">
          <div className="callout warn small"><b>Keterbatasan sumber:</b> situs pendaftaran PCAM 9 tidak dapat diakses saat pengecekan, dan halaman karier OJK tidak memuat rekrutmen aktif. Data di bawah berasal dari <b>media</b> (detik, Kompas) yang mengutip pengumuman OJK. Perlakukan sebagai <K k="historis" />, bukan aturan pasti untuk PCAM 10.</div>
          <Card title={<h2>Jalur rekrutmen <K k="historis" /></h2>}>
            <ul>
              <li><b>PCAM</b> (Pendidikan Calon Asisten Manajer): untuk lulusan (fresh graduate atau berpengalaman) jenjang D-IV sampai S3, PTN/PTS, dalam & luar negeri. <b>Ini jalur untuk Anda.</b></li>
              <li><b>MLE</b> (Multi Level Entry): untuk profesional berpengalaman (AMM ≥ 3 tahun, Manajer ≥ 6 tahun). Belum relevan sekarang, tetapi bisa menjadi opsi beberapa tahun lagi.</li>
            </ul>
          </Card>
          <Card title={<h2>Syarat PCAM 9 (Nov 2025) <K k="historis">Media mengutip OJK</K></h2>}>
            <ul>
              <li>WNI. Usia per 1 Nov 2025: maksimal <b>29 tahun (D-IV/S1)</b>, <b>33 tahun (S2/S3)</b>. Batas ini lebih longgar dari PCPM BI.</li>
              <li>IPK minimal <b>3,00</b> (skala 4,00).</li>
              <li>Jurusan PCAM 9 mencakup <b>Informatika/Ilmu Komputer/Sistem Informasi</b> dan <b>Data Science/Analytics</b>, selain ekonomi, akuntansi, hukum, statistik, matematika, aktuaria, teknik, dll.</li>
              <li>Bersedia ditempatkan di seluruh kantor OJK (pusat & daerah).</li>
            </ul>
            <p className="small muted">Tidak disebut di sumber yang dibaca: syarat akreditasi dan daftar dokumen unggahan.</p>
            <Sources items={[S.detikOjk, S.kompasOjk, S.ojkWeb]} />
          </Card>
          <Card title={<h2>Tahapan seleksi PCAM 9 (urutan) <K k="historis" /></h2>}>
            <ol>
              <li>Pendaftaran online</li>
              <li>Tes Potensi Dasar</li>
              <li>Tes Kemampuan Umum</li>
              <li>Tes Kepribadian dan Wawancara Psikolog</li>
              <li>Tes Kesehatan</li>
              <li>Wawancara</li>
              <li>Penetapan dan Pemberkasan</li>
            </ol>
            <p className="small muted">Nama tahap dari media. Isi tiap tes tidak dirinci di sumber yang dibaca.</p>
          </Card>
          <Card title={<h2>Relevansi Informatika, data science & AI untuk OJK <K k="rekomendasi" /></h2>}>
            <ul>
              <li>Pasca UU P2SK, OJK mengawasi <b>inovasi teknologi sektor keuangan (ITSK)</b> serta <b>aset keuangan digital & aset kripto</b>. Keduanya kebutuhan teknis yang kuat.</li>
              <li><b>SupTech/RegTech:</b> analitik laporan pengawasan, deteksi anomali, NLP untuk pengaduan konsumen dan dokumen.</li>
              <li><b>Perlindungan konsumen digital:</b> deteksi pinjol/investasi ilegal dari teks iklan. Paralel langsung dengan TA NER Anda.</li>
              <li><b>Keamanan siber & data</b> lembaga jasa keuangan.</li>
            </ul>
          </Card>
          <Card title="Catatan pribadi"><NotesBox id="ojk" /></Card>
        </div>
      )}

      {tab === 'timeline' && (
        <div className="stack">
          <Card title={<h2>Riwayat jadwal <K k="historis" /></h2>}>
            <table>
              <thead><tr><th>Angkatan</th><th>Pendaftaran</th><th>Status</th></tr></thead>
              <tbody>
                <tr><td>PCAM 9 + MLE</td><td>21 to 27 Nov 2025</td><td>Selesai</td></tr>
                <tr><td>PCAM 10</td><td>Belum diumumkan</td><td><K k="perkiraan" /> Tidak ada pola tahunan yang dapat dipastikan dari sumber yang tersedia. Pantau ojk.go.id (Karier) dan Instagram resmi OJK setiap bulan.</td></tr>
              </tbody>
            </table>
            <Sources items={[S.detikOjk, S.kompasOjk]} />
          </Card>
          <Card title={<h2>Strategi menghadapi ketidakpastian jadwal <K k="rekomendasi" /></h2>}>
            <ul>
              <li>Batas usia OJK (S1 ≤ 29) memberi ruang lebih lama daripada BI (S1 ≤ 26). Jika harus memilih fokus saat jadwal bentrok, prioritaskan seleksi yang <b>batas usianya lebih dekat</b> dan tahapnya sedang berjalan.</li>
              <li>Materi TPD, Bahasa Inggris, dan wawancara 70% sama dengan BI (lihat tab "Peta materi"). Persiapan BI otomatis memperkuat OJK.</li>
              <li>Saat PCAM dibuka: 1 minggu pertama fokus pendaftaran dan TPD, lalu sektor jasa keuangan (perbankan, pasar modal, IKNB).</li>
            </ul>
          </Card>
        </div>
      )}

      {tab === 'materi' && <OJKKnowledge />}

      {tab === 'peta' && <SharedMap />}

      {tab === 'ekonomi' && <EconModules />}
      {tab === 'inggris' && <StudyEmbed page="ielts" />}
      {tab === 'kartu' && <Card title="Flashcard konsep BI & OJK"><FlashDeck deckId="bi-ojk" cards={KNOW_CARDS} /></Card>}
      {tab === 'tryout' && <PracticePackages program="ojk" mode="exam" />}
      {tab === 'latihan' && <PracticePackages program="ojk" mode="practice" />}

      {tab === 'riwayat' && (
        <Card title="Riwayat nilai & analisis kelemahan">
          <AttemptHistory bank="ojk" recommendations={{
            'Perbankan: rasio': 'latih rumus CAR, NPL, LDR dengan 10 soal hitung',
            'Pasar modal': 'pelajari hubungan yield-harga obligasi & jenis risiko',
            'Literasi keuangan': 'ulang bunga majemuk & suku bunga riil',
            'Kelembagaan OJK': 'hafalkan kronologi peralihan & cakupan sektor pasca P2SK',
          }} />
        </Card>
      )}

      {tab === 'wawancara' && <InterviewPractice prefix="ojk-int" items={OJK_INTERVIEW} intro={<div className="callout small"><K k="latihan">Latihan, bukan bocoran</K>. Format wawancara resmi tidak dipublikasikan.</div>} />}

      {tab === 'kasus' && (
        <div className="stack">
          <div className="callout small">Studi kasus fiktif. Angka dalam skenario bukan data nyata.</div>
          {CASES.map((c) => <CaseStudy key={c.id} c={c} prefix="ojk-case" />)}
        </div>
      )}

      {tab === 'berkas' && (
        <Card title="Checklist berkas OJK">
          <Checklist prefix="ojk-doc" items={OJK_DOCS} />
        </Card>
      )}
    </div>
  )
}

export function OJKKnowledge() {
  return (
        <div className="stack">
          <div className="callout small">Materi berikut adalah <K k="rekomendasi" /> berdasarkan fungsi OJK dan nama tahap. OJK tidak merinci isi tes dalam sumber yang dapat dibaca.</div>
          <Acc title="1. Kelembagaan & fungsi OJK" open>
            <ul>
              <li>Dasar: UU No. 21/2011, diperkuat UU No. 4/2023 (P2SK).</li>
              <li>Fungsi: pengaturan dan pengawasan terintegrasi atas seluruh kegiatan di sektor jasa keuangan, serta perlindungan konsumen dan masyarakat.</li>
              <li>Peralihan: pasar modal & IKNB dari Bapepam-LK (akhir 2012), perbankan dari BI (akhir 2013), aset kripto dari Bappebti (awal 2025, pasca P2SK).</li>
              <li>Cakupan sektor pasca P2SK: perbankan; pasar modal, keuangan derivatif & bursa karbon; perasuransian, penjaminan & dana pensiun; lembaga pembiayaan, modal ventura, LKM & LJK lainnya; ITSK, aset keuangan digital & aset kripto; perilaku PUJK, edukasi & pelindungan konsumen. <span className="muted">Cek struktur terbaru di ojk.go.id.</span></li>
            </ul>
          </Acc>
          <Acc title="2. Perbankan">
            <ul>
              <li>Fungsi intermediasi: DPK (giro, tabungan, deposito) disalurkan sebagai kredit.</li>
              <li>Rasio: CAR/KPMM = modal/ATMR; NPL = kredit bermasalah/total kredit; LDR = kredit/DPK; BOPO; NIM; ROA/ROE.</li>
              <li>Kolektibilitas kredit 1 sampai 5 (lancar sampai macet). Kolektibilitas 3 sampai 5 masuk NPL.</li>
              <li>Basel III (konsep): kualitas modal, buffer, rasio likuiditas (LCR, NSFR).</li>
              <li>Manajemen risiko: kredit, pasar, likuiditas, operasional, hukum, reputasi, strategis, kepatuhan.</li>
              <li>SLIK: informasi debitur.</li>
            </ul>
          </Acc>
          <Acc title="3. Pasar modal">
            <ul>
              <li>Instrumen: saham, obligasi/sukuk, reksa dana (NAB), ETF, derivatif.</li>
              <li>Pasar perdana (IPO) vs sekunder; peran BEI, KPEI, KSEI.</li>
              <li>Hubungan harga obligasi dan yield (berbanding terbalik), risiko sistematis vs tidak sistematis.</li>
              <li>Pelanggaran: insider trading, manipulasi pasar.</li>
            </ul>
          </Acc>
          <Acc title="4. IKNB, fintech, kripto">
            <ul>
              <li>Asuransi (prinsip indemnitas, utmost good faith, insurable interest, subrogasi), dana pensiun, pembiayaan, pergadaian.</li>
              <li>LPBBTI (P2P lending): legalitas, batas manfaat ekonomi, perilaku penagihan.</li>
              <li>ITSK & regulatory sandbox, aset kripto.</li>
            </ul>
          </Acc>
          <Acc title="5. Literasi & perlindungan konsumen">
            <ul>
              <li>Bunga sederhana vs majemuk, nilai waktu uang, rule of 72, suku bunga riil.</li>
              <li>Prinsip 2L (Legal & Logis) untuk menilai tawaran investasi.</li>
              <li>Kanal pengaduan OJK dan Satgas PASTI untuk aktivitas keuangan ilegal.</li>
            </ul>
          </Acc>
          <Checklist prefix="ojk-know" items={[
            { id: 'a', label: 'Kelembagaan & fungsi OJK pasca P2SK' },
            { id: 'b', label: 'Perbankan & rasio keuangan (latih hitung)' },
            { id: 'c', label: 'Pasar modal' },
            { id: 'd', label: 'IKNB, fintech, kripto' },
            { id: 'e', label: 'Literasi & perlindungan konsumen' },
            { id: 'f', label: 'Tryout campuran ≥ 3 kali dengan akurasi ≥ 75%' },
          ]} />
          <Sources items={[S.ojkWeb]} />
        </div>
  )
}

export function SharedMap() {
  return (
        <Card title="Pemetaan materi yang bisa dipelajari bersama untuk BI dan OJK">
          <table>
            <thead><tr><th>Materi</th><th>BI (PCPM)</th><th>OJK (PCAM)</th><th>Catatan</th></tr></thead>
            <tbody>{SHARED_MAP.map((r) => <tr key={r.topic}><td>{r.topic}</td><td>{r.bi}</td><td>{r.ojk}</td><td className="small muted">{r.note}</td></tr>)}</tbody>
          </table>
          <p className="small mt"><b>Aturan alokasi waktu</b> <K k="rekomendasi" />: 50% materi bersama (TPD, Inggris, makro, arsitektur sektor keuangan, STAR), 30% materi khas yang seleksinya terdekat, 20% materi khas yang lain.</p>
        </Card>
  )
}
