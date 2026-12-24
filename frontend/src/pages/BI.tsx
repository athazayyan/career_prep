import { StudyModule } from '../components/StudyModule'
import { PracticePackages } from '../components/program'
import { CAREER_STUDY } from '../data/study/career'
import { GroupTabs, PathwayHeader, PathwayOverview, SourceList, useGroupTab, type TabGroup } from '../components/workspace'
import { pathwayById } from '../data/pathways'
import { Acc, Card, Checklist, K, KindLegend, NotesBox, Sources } from '../components/ui'
import { AttemptHistory } from '../components/Tryout'
import { CaseStudy, InterviewPractice, type CaseStudyDef } from '../components/Practice'
import { S } from '../data/profile'
import { BI_DOCS, BI_INTERVIEW } from '../data/pathwayData'
import { StudyEmbed } from '../components/StudyEmbed'
import { FlashDeck } from '../components/Flashcards'
import { KNOW_CARDS } from '../data/banks'
import { EconModules } from './Econ'




const CASES: CaseStudyDef[] = [
  {
    id: 'c1', title: 'Kasus 1: Rupiah melemah tajam setelah kenaikan suku bunga global', minutes: 20,
    context: <p>Skenario fiktif: dalam dua minggu rupiah melemah 4% terhadap USD setelah bank sentral negara maju menaikkan suku bunga lebih tinggi dari ekspektasi. Investor asing melepas SBN. Inflasi domestik masih dalam sasaran, tetapi inflasi barang impor mulai naik.</p>,
    tasks: ['Identifikasi kanal transmisi dampak ke ekonomi domestik.', 'Sebutkan opsi respons BI (moneter, intervensi, komunikasi) beserta trade-off.', 'Apa data yang Anda pantau setiap hari? Rancang dashboard sederhana.'],
    model: ['Kanal: arus modal keluar → depresiasi → imported inflation & beban utang valas; ekspektasi inflasi; kondisi likuiditas valas.', 'Opsi: stabilisasi via intervensi (spot, DNDF, SBN sekunder: triple intervention), penyesuaian BI-Rate bila ekspektasi inflasi terancam, operasi moneter pro-pasar (instrumen seperti SRBI/SVBI/SUVBI untuk menarik inflow), komunikasi kebijakan yang jelas.', 'Trade-off: kenaikan suku bunga menopang rupiah tetapi menekan pertumbuhan/kredit; intervensi menggerus cadangan devisa.', 'Koordinasi dengan pemerintah (fiskal, pasokan) dan KSSK bila tekanan meluas.', 'Dashboard: kurs harian & volatilitas, arus modal (SBN/saham), yield spread, cadangan devisa, ekspektasi inflasi, CDS.'],
  },
  {
    id: 'c2', title: 'Kasus 2: Inflasi pangan di Aceh menjelang Ramadan', minutes: 20,
    context: <p>Skenario fiktif: harga cabai merah dan bawang di beberapa kabupaten di Aceh naik 30% dalam sebulan menjelang Ramadan. Pasokan dari luar provinsi terganggu karena cuaca. Inflasi bulanan Aceh di atas nasional.</p>,
    tasks: ['Mengapa BI-Rate bukan instrumen utama untuk masalah ini?', 'Rancang langkah TPID yang konkret.', 'Bagaimana Anda memanfaatkan data/NLP untuk deteksi dini?'],
    model: ['Kenaikan ini adalah supply shock pada volatile food yang bersifat regional dan temporer. Kebijakan suku bunga bekerja di sisi permintaan agregat nasional dengan lag.', 'Kerangka 4K: Keterjangkauan harga, Ketersediaan pasokan, Kelancaran distribusi, Komunikasi efektif. Contohnya operasi pasar, kerja sama antardaerah (KAD), dan pemantauan stok.', 'Data: harga harian pasar (misalnya PIHPS), ekstraksi berita lokal (lokasi + komoditas + waktu), mirip pipeline TA Anda, untuk peringatan dini.', 'Komunikasi untuk meredam ekspektasi dan panic buying.'],
  },
  {
    id: 'c3', title: 'Kasus 3: Lonjakan fraud pada pembayaran QR', minutes: 15,
    context: <p>Skenario fiktif: laporan pengaduan terkait penipuan QR palsu (stiker QR ditimpa) meningkat di beberapa kota.</p>,
    tasks: ['Petakan pihak yang terlibat dan risiko.', 'Usulkan langkah mitigasi teknis dan edukasi.'],
    model: ['Pihak: merchant, PJP (penyelenggara jasa pembayaran), acquirer, konsumen, regulator.', 'Teknis: verifikasi nama merchant sebelum bayar, monitoring anomali transaksi, kewajiban PJP untuk mekanisme pengaduan.', 'Edukasi: cek nama merchant di layar, gunakan QR dinamis untuk nominal besar.', 'Data: analisis pola pengaduan (NLP pada teks pengaduan) untuk menemukan klaster lokasi.'],
  },
]

const STAGES = [
  {
    name: 'Seleksi administrasi', official: 'Diumumkan 2 Sep 2026 (PCPM 41)',
    study: ['Penuhi syarat formal: usia, IPK, jurusan, dokumen.', 'Isi data dengan konsisten (nama, tanggal, IPK sesuai transkrip).', 'Pengalaman organisasi dituliskan lengkap (diutamakan oleh BI).'],
  },
  {
    name: 'Potensi Dasar (online)', official: 'PCPM 41: 5 to 6 Sep 2026; hasil 16 Sep 2026',
    study: ['Isi tes tidak dirinci di pengumuman resmi. Materi berikut adalah pola tes potensi umum (rekomendasi): verbal (sinonim, antonim, analogi, pemahaman bacaan), numerik (deret, aritmetika, soal cerita, persentase), logika (silogisme, implikasi, penalaran analitis).', 'Latihan bertimer: target ≤ 60 detik/soal, akurasi ≥ 80%.'],
  },
  {
    name: 'Pengetahuan Teknis: Pengetahuan Umum, Kebanksentralan, Bahasa Inggris (online)', official: 'PCPM 41: 19 to 20 Sep 2026; hasil 29 Sep 2026',
    study: ['Kebanksentralan: tujuan & tugas BI, kebijakan moneter (ITF, BI-Rate, transmisi, instrumen), sistem pembayaran (QRIS, BI-FAST, SNAP, BI-RTGS), SSK & makroprudensial, pengelolaan Rupiah, ekonomi syariah.', 'Pengetahuan umum: ekonomi makro Indonesia (PDB, inflasi, NPI, kurs, APBN), isu terkini dari siaran pers RDG dan laporan BI.', 'Bahasa Inggris: grammar, vocabulary ekonomi, reading teks kebijakan. Ini sinergis dengan modul IELTS.'],
  },
  {
    name: 'Psikologi (online)', official: 'PCPM 41: 7 to 11 Okt 2026; hasil 23 Okt 2026',
    study: ['Jawab jujur dan konsisten. Jangan "mengatur" jawaban karena tes kepribadian biasanya memuat butir konsistensi.', 'Jaga kondisi fisik: tidur cukup, koneksi internet stabil, ruang tenang.'],
  },
  {
    name: 'Kesehatan dan Psikiatri (offline)', official: 'PCPM 41: 27 Okt to 1 Nov 2026; hasil 14 Nov 2026',
    study: ['Persiapan umum: tidur cukup, puasa bila diminta, bawa dokumen identitas.', 'Catatan: lokasi offline, jadi siapkan anggaran dan waktu perjalanan dari Aceh.'],
  },
  {
    name: 'Wawancara Pra Tahap Akhir', official: 'PCPM 41: 17 to 27 Nov 2026; hasil 10 Des 2026',
    study: ['Latih jawaban berbasis STAR dari profil Anda (tab Wawancara).', 'Kuasai isu terkini: keputusan RDG terakhir, kondisi rupiah & inflasi, inisiatif sistem pembayaran.'],
  },
  {
    name: 'Seleksi Tahap Akhir', official: 'PCPM 41: 16 to 17 Des 2026; pengumuman 18 Des 2026',
    study: ['Format tidak dirinci dalam pengumuman yang dapat dibaca. Siapkan diri untuk wawancara mendalam dan/atau penilaian lain. Jangan berasumsi format tertentu.', 'Tinjau ulang seluruh jawaban wawancara dan studi kasus.'],
  },
]

const GROUPS: TabGroup<string>[] = [
  { id: 'overview', label: 'Ringkasan', subs: [{ id: 'overview', label: 'Ringkasan' }, { id: 'ringkas', label: 'Syarat' }] },
  { id: 'stages', label: 'Tahapan', subs: [{ id: 'timeline', label: 'Timeline' }, { id: 'materi', label: 'Materi per tahap' }] },
  { id: 'learning', label: 'Belajar', subs: [{ id: 'pengetahuan', label: 'Pengetahuan BI' }, { id: 'ekonomi', label: 'Modul ekonomi' }, { id: 'inggris', label: 'Bahasa Inggris' }, { id: 'kartu', label: 'Flashcard' }] },
  { id: 'tryout', label: 'Tryout', subs: [{ id: 'tryout', label: 'Tryout' }, { id: 'riwayat', label: 'Riwayat & kelemahan' }] },
  { id: 'latihan', label: 'Latihan soal', subs: [{ id: 'latihan', label: 'Latihan soal' }] },
  { id: 'interview', label: 'Wawancara', subs: [{ id: 'wawancara', label: 'Wawancara' }, { id: 'kasus', label: 'Studi kasus' }] },
  { id: 'documents', label: 'Berkas', subs: [{ id: 'berkas', label: 'Checklist berkas' }, { id: 'sources', label: 'Sumber' }] },
]

export default function BIPage() {
  const [tab, setTab] = useGroupTab(GROUPS, 'overview')
  return (
    <div>
      <PathwayHeader id="bi" />
      <StudyModule module={CAREER_STUDY.bi} />
      <GroupTabs groups={GROUPS} value={tab} onChange={setTab} />

      {tab === 'overview' && <PathwayOverview id="bi"><div className="small"><KindLegend /></div></PathwayOverview>}
      {tab === 'sources' && <SourceList keys={pathwayById('bi').sources} />}


      {tab === 'ringkas' && (
        <div className="stack">
          <div className="callout warn">
            <b>Risiko waktu paling penting untuk Anda.</b> PCPM 41 mensyaratkan <b>lulusan minimal S1</b>, dan pendaftarannya berlangsung 9 to 14 Agustus 2026 (PCPM 40: 7 to 12 September 2025). Jika PCPM 42 mengikuti pola serupa (<K k="perkiraan" />), pendaftarannya bisa jatuh <b>sebelum</b> perkiraan kelulusan Anda (Agustus 2027). <b>Rekomendasi:</b> targetkan sidang TA dan yudisium paling lambat Juni 2027, lalu siapkan dokumen kelulusan yang sah lebih awal. Pastikan juga ke panitia atau FAQ portal apakah surat keterangan lulus diterima.
          </div>
          <Card title={<h2>Persyaratan PCPM 41 (2026) <K k="resmi" /></h2>}>
            <ul>
              <li>WNI, sehat jasmani dan rohani.</li>
              <li>Pendidikan minimal <b>S1</b>, IPK minimal <b>3,00</b> (skala 4,00). <span className="muted">Anda: 3,86 ✓</span></li>
              <li>Usia maksimal <b>26 tahun (S1)</b> atau <b>28 tahun (S2)</b> per 31 Agustus 2026. <span className="muted">Batas tanggal untuk angkatan berikutnya bisa berbeda.</span></li>
              <li>Program studi sesuai daftar (21 butir). <b>Teknik Informatika, Ilmu Komputer, Teknologi Informasi, Sistem Informasi termasuk.</b> Daftar diberi catatan "sesuai kebutuhan dan persyaratan yang ditetapkan Bank Indonesia", sehingga bisa berubah.</li>
              <li>Lulusan luar negeri: SK penyetaraan ijazah dan surat konversi IPK dari Ditjen Diktiristek.</li>
              <li>Pengalaman organisasi kampus/sosial <b>diutamakan</b>.</li>
              <li>Tidak sedang terikat ikatan dinas (atau bersedia melepas), bersedia menandatangani ikatan dinas dengan BI, mematuhi ketentuan BI (termasuk aturan hubungan keluarga), dan bersedia ditempatkan di seluruh kantor BI.</li>
              <li>Pendaftaran gratis. Waspadai penipuan yang mengatasnamakan BI atau konsultan penyelenggara.</li>
            </ul>
            <p className="small muted">Tidak ditemukan di sumber yang dapat dibaca: syarat akreditasi dan daftar dokumen unggahan yang rinci. Jangan berasumsi. Baca pengumuman resmi angkatan berikutnya.</p>
            <Sources items={[S.pcpm41, S.liputanPcpm41]} />
          </Card>
          <Card title={<h2>Verifikasi angka "178.000 pendaftar → 166 terpilih" <K k="historis">Belum terverifikasi</K></h2>}>
            <p>Tautan Instagram yang Anda berikan (<code>instagram.com/share/GiFc9Z9dw</code>) <b>tidak dapat dibuka</b> tanpa login, jadi isinya tidak dapat diverifikasi. Pencarian di sumber resmi BI dan media <b>tidak menemukan angka 178.000 / 166</b>.</p>
            <p>Angka yang beredar di sumber pihak ketiga (bukan publikasi resmi BI) dan saling tidak konsisten:</p>
            <ul className="small">
              <li>PCPM 40: klaim "lebih dari 175.000 pelamar" dari kesaksian peserta. Sumber lain menulis "lebih dari 93.000 pelamar, 136 peserta di tahap akhir".</li>
              <li>PCPM 39: "158 peserta terpilih". PCPM 38: "168 peserta" (situs bimbel).</li>
            </ul>
            <p className="small"><b>Kesimpulan:</b> rasio keketatan kemungkinan sangat tinggi (orde ratusan sampai ribuan pelamar per kursi), tetapi angka pastinya <b>tidak dipublikasikan resmi</b> di sumber yang dapat diakses. Jangan mengutip angka ini di wawancara sebagai fakta.</p>
            <Sources items={[S.jadipcpmJumlah]} />
          </Card>
          <Card title={<h2>Mengapa Informatika adalah nilai tambah <K k="rekomendasi" /></h2>}>
            <ul>
              <li><b>Jurusan eligible secara eksplisit</b> (Teknik Informatika/Ilmu Komputer/TI/SI ada di daftar PCPM 41).</li>
              <li><b>Bank sentral berbasis data:</b> nowcasting, analitik big data, text mining untuk ekspektasi atau sentimen, dan pengawasan sistem pembayaran digital (QRIS, BI-FAST, SNAP adalah isu teknologi).</li>
              <li><b>TA Anda adalah cerita yang kuat:</b> ekstraksi entitas (penyakit, wilayah, waktu) dari berita bahasa Indonesia dengan LLM vs model NER. Polanya sama dengan memantau harga atau pasokan dari berita daerah untuk TPID.</li>
              <li><b>Pengalaman magang di KPw BI Aceh</b> membuktikan Anda memahami budaya kerja dan fungsi kantor perwakilan.</li>
              <li><b>Kelemahan yang perlu ditutup:</b> teori ekonomi moneter dan perbankan. Ini fokus utama tab "Pengetahuan BI" dan bank soal.</li>
            </ul>
          </Card>
          <Card title={<h2>Kesalahan yang perlu dihindari <K k="rekomendasi" /></h2>}>
            <ul>
              <li>Menunda pendaftaran ke hari terakhir. Email aktivasi portal bisa butuh hingga 24 jam (tata cara PCPM 41).</li>
              <li>Data tidak konsisten antara formulir, CV, dan dokumen. Data tidak bisa diubah setelah lamaran dikirim.</li>
              <li>Menghafal definisi tanpa memahami transmisi kebijakan, padahal soal dan wawancara menguji penalaran.</li>
              <li>Tidak mengikuti isu terkini (keputusan RDG terbaru, kondisi rupiah & inflasi).</li>
              <li>Mengandalkan "bocoran soal". Tidak ada soal resmi yang dipublikasikan, dan materi pihak ketiga hanya latihan.</li>
              <li>Membayar pihak yang menjanjikan kelulusan. BI menegaskan seleksi gratis.</li>
              <li>Mengorbankan TA. Kelulusan S1 adalah syarat mutlak.</li>
            </ul>
          </Card>
          <Card title="Catatan pribadi"><NotesBox id="bi" /></Card>
        </div>
      )}

      {tab === 'timeline' && (
        <div className="stack">
          <Card title={<h2>Jadwal PCPM 41 (2026) <K k="resmi" /> <span className="tag">tentatif menurut BI</span></h2>}>
            <table>
              <thead><tr><th>Tahap</th><th>Tanggal</th><th>Pengumuman</th></tr></thead>
              <tbody>
                <tr><td>Online application</td><td>9 to 14 Agt 2026</td><td>-</td></tr>
                <tr><td>Seleksi administrasi</td><td>-</td><td>2 Sep 2026</td></tr>
                <tr><td>Potensi Dasar (online)</td><td>5 to 6 Sep 2026</td><td>16 Sep 2026</td></tr>
                <tr><td>Pengetahuan Teknis: Pengetahuan Umum, Kebanksentralan, Bahasa Inggris (online)</td><td>19 to 20 Sep 2026</td><td>29 Sep 2026</td></tr>
                <tr><td>Psikologi (online)</td><td>7 to 11 Okt 2026</td><td>23 Okt 2026</td></tr>
                <tr><td>Kesehatan dan Psikiatri (offline)</td><td>27 Okt to 1 Nov 2026</td><td>14 Nov 2026</td></tr>
                <tr><td>Wawancara Pra Tahap Akhir</td><td>17 to 27 Nov 2026</td><td>10 Des 2026</td></tr>
                <tr><td>Seleksi Tahap Akhir</td><td>16 to 17 Des 2026</td><td>18 Des 2026</td></tr>
              </tbody>
            </table>
            <p className="small muted mt">Catatan: halaman portal masih menampilkan popup lama "periode pendaftaran 17 to 22 November 2021". Itu teks templat angkatan sebelumnya, bukan jadwal PCPM 41.</p>
            <Sources items={[S.pcpm41]} />
          </Card>
          <Card title={<h2>Riwayat angkatan sebelumnya <K k="historis" /></h2>}>
            <table>
              <thead><tr><th>Angkatan</th><th>Pendaftaran</th><th>Catatan</th></tr></thead>
              <tbody>
                <tr><td>PCPM 40 (2025)</td><td>7 to 12 Sep 2025</td><td>Admin 24 Sep 2025. Urutan tahap sama dengan PCPM 41. Syarat usia 26/28, IPK 3,00 (media).</td></tr>
                <tr><td>PCPM 41 (2026)</td><td>9 to 14 Agt 2026</td><td>Hasil akhir 18 Des 2026 (resmi).</td></tr>
                <tr><td>PCPM 42 (2027)</td><td>Belum diumumkan</td><td><K k="perkiraan" /> Pola dua tahun terakhir: Agustus sampai September. Pantau portal dan Instagram resmi BI mulai Juni 2027.</td></tr>
              </tbody>
            </table>
            <Sources items={[S.kompasPcpm40, S.pcpm41]} />
          </Card>
          <Card title={<h2>Protokol jika pendaftaran diumumkan mendadak <K k="rekomendasi" /></h2>}>
            <ol>
              <li><b>Hari 0:</b> baca pengumuman resmi lengkap. Cek usia, jurusan, dan status kelulusan. Buat akun portal hari itu juga.</li>
              <li><b>Hari 1 sampai 2:</b> unggah dokumen dari folder "siap" (lihat Document Checklist) dan kirim lamaran ≥ 2 hari sebelum tenggat.</li>
              <li><b>Sampai tes Potensi Dasar (~3 sampai 4 minggu):</b> ubah Study Planner ke mode "Seleksi": 60% TPD + kebanksentralan, 20% Bahasa Inggris, 20% TA (minimum agar tidak mundur). IELTS dan LeetCode turun ke mode perawatan (15 menit/hari, flashcards).</li>
              <li><b>Antartahap:</b> setelah lulus satu tahap, langsung geser fokus ke tahap berikutnya. Wawancara baru dilatih intensif setelah lolos tes kesehatan, tetapi draf jawaban sudah disiapkan sejak sekarang.</li>
            </ol>
          </Card>
        </div>
      )}

      {tab === 'materi' && (
        <div className="stack">
          <div className="callout info small">Nama tahap dan jadwal: <K k="resmi" />. Isi materi per tahap adalah <K k="rekomendasi" /> berdasarkan nama tahap, karena BI tidak merinci isi tes di pengumuman yang dapat dibaca.</div>
          {STAGES.map((s, i) => (
            <Acc key={s.name} title={`${i + 1}. ${s.name}`} right={<span className="tag">{s.official}</span>} open={i === 1 || i === 2}>
              <ul>{s.study.map((x) => <li key={x}>{x}</li>)}</ul>
              <Checklist prefix={`bi-stage-${i}`} items={[
                { id: 'materi', label: 'Materi tahap ini sudah dipelajari' },
                { id: 'latihan', label: 'Latihan/tryout tahap ini ≥ 3 kali' },
                { id: 'review', label: 'Kesalahan sudah direview & masuk flashcards' },
              ]} />
            </Acc>
          ))}
        </div>
      )}

      {tab === 'pengetahuan' && <BIKnowledge />}

      {tab === 'ekonomi' && <EconModules />}
      {tab === 'inggris' && <StudyEmbed page="ielts" />}
      {tab === 'kartu' && <Card title="Flashcard konsep BI & OJK"><FlashDeck deckId="bi-ojk" cards={KNOW_CARDS} /></Card>}
      {tab === 'tryout' && <PracticePackages program="bi" mode="exam" />}
      {tab === 'latihan' && <PracticePackages program="bi" mode="practice" />}

      {tab === 'riwayat' && (
        <Card title="Riwayat nilai & analisis kelemahan">
          <AttemptHistory bank="bi" recommendations={{
            'Numerik: deret': 'latih 15 deret/hari; kenali pola selisih, rasio, selang-seling',
            'Kebijakan moneter': 'baca ulang bagian transmisi & instrumen di tab Pengetahuan BI',
            'Stabilitas sistem keuangan': 'pelajari makroprudensial vs mikroprudensial, dan peran KSSK',
            'Sistem pembayaran': 'review QRIS, BI-FAST, SNAP, BI-RTGS',
            'Bahasa Inggris: grammar': 'sinkronkan dengan modul IELTS grammar',
            'Logika: analitis': 'gambar tabel posisi; latih 5 soal per hari',
          }} />
        </Card>
      )}

      {tab === 'wawancara' && (
        <InterviewPractice prefix="bi-int" items={BI_INTERVIEW} intro={<div className="callout small">Pertanyaan disusun dari profil Anda (magang KPw BI Aceh, GSA 2026, asisten lab, TA NLP). <K k="latihan">Latihan, bukan bocoran</K>. Format wawancara resmi tidak dipublikasikan.</div>} />
      )}

      {tab === 'kasus' && (
        <div className="stack">
          <div className="callout small">Studi kasus fiktif untuk melatih penalaran kebijakan. Data dan angka dalam skenario <b>bukan data nyata</b>.</div>
          {CASES.map((c) => <CaseStudy key={c.id} c={c} prefix="bi-case" />)}
        </div>
      )}

      {tab === 'berkas' && (
        <Card title="Checklist berkas PCPM">
          <p className="small muted">Disusun dari syarat PCPM 41 dan tata cara melamar. Daftar unggahan final <b>wajib</b> dicocokkan dengan pengumuman PCPM 42.</p>
          <Checklist prefix="bi-doc" items={BI_DOCS} />
        </Card>
      )}
    </div>
  )
}

export function BIKnowledge() {
  return (
    <div className="stack">
      <div className="callout small">Ringkasan ini adalah <K k="rekomendasi">ringkasan belajar</K> dari pengetahuan umum tentang BI. Untuk kutipan formal, cek dokumen di bi.go.id. Data yang cepat berubah (BI-Rate, inflasi) diberi tanggal.</div>
      <Card title={<h2>Kondisi terkini (per 21 Des 2026)</h2>}>
        <ul>
          <li>RDG 15 to 16 Des 2026: BI menaikkan <b>BI-Rate 25 bps menjadi 6,25%</b>. Alasan yang dilaporkan media: memperkuat stabilisasi nilai tukar rupiah dan langkah pre-emptive menjaga inflasi 2027. Menurut laporan yang sama, sepanjang 2026 terjadi empat kenaikan, total 125 bps. <K k="historis">Media, mengutip RDG</K></li>
          <li>Sasaran inflasi 2026 sampai 2027: <b>2,5±1%</b>. <K k="resmi" /></li>
          <li>Sebelum wawancara, baca ulang siaran pers RDG terbaru dan Tinjauan Kebijakan Moneter.</li>
        </ul>
        <Sources items={[S.biRate, S.biTkm]} />
      </Card>
      <Acc title="1. Kelembagaan & tujuan BI" open>
        <ul>
          <li><b>Dasar hukum:</b> UU No. 23/1999 tentang BI, telah beberapa kali diubah, terakhir melalui UU No. 4/2023 (P2SK).</li>
          <li><b>Tujuan (pasca P2SK):</b> mencapai stabilitas nilai Rupiah, memelihara stabilitas Sistem Pembayaran, dan turut menjaga Stabilitas Sistem Keuangan, dalam rangka mendukung pertumbuhan ekonomi berkelanjutan.</li>
          <li><b>Stabilitas nilai Rupiah</b> punya dua dimensi: terhadap barang dan jasa (inflasi) dan terhadap mata uang lain (kurs).</li>
          <li><b>Independensi:</b> BI lembaga negara yang independen. Kebijakan ditetapkan dalam Rapat Dewan Gubernur (RDG).</li>
          <li><b>Kantor Perwakilan</b> di provinsi: asesmen ekonomi regional, koordinasi TPID, layanan kas, dan implementasi kebijakan sistem pembayaran di daerah.</li>
        </ul>
      </Acc>
      <Acc title="2. Kebijakan moneter">
        <ul>
          <li><b>Kerangka:</b> Inflation Targeting Framework (ITF), dengan sasaran inflasi yang diumumkan.</li>
          <li><b>Suku bunga kebijakan:</b> BI-Rate (sebelumnya BI 7-Day Reverse Repo Rate), dengan koridor Deposit Facility dan Lending Facility di bawah dan di atasnya.</li>
          <li><b>Jalur transmisi:</b> suku bunga, kredit, nilai tukar, harga aset, ekspektasi. Efek penuh memerlukan jeda (lag) beberapa triwulan.</li>
          <li><b>Instrumen operasi moneter:</b> operasi pasar terbuka (termasuk SRBI, Sekuritas Rupiah BI; serta instrumen valas seperti SVBI/SUVBI), standing facilities, GWM, intervensi valas (triple intervention: spot, DNDF, SBN di pasar sekunder).</li>
          <li><b>Bauran kebijakan BI:</b> moneter, makroprudensial, sistem pembayaran, pendalaman pasar uang, ekonomi-keuangan inklusif & hijau.</li>
          <li><b>Disagregasi inflasi:</b> inti, harga bergejolak (volatile food), harga diatur pemerintah (administered prices).</li>
          <li><b>Konsep kunci:</b> suku bunga riil (Fisher), impossible trinity, pass-through kurs, Taylor rule (konseptual), ekspektasi & kredibilitas.</li>
        </ul>
      </Acc>
      <Acc title="3. Sistem pembayaran">
        <ul>
          <li><b>Infrastruktur BI:</b> BI-RTGS (nilai besar), BI-FAST (ritel real-time 24/7), SKNBI (kliring), BI-SSSS (setelmen surat berharga).</li>
          <li><b>QRIS:</b> standar QR nasional yang interoperabel. Ada pengembangan antarnegara (cross-border).</li>
          <li><b>SNAP:</b> standar nasional open API pembayaran (teknis, keamanan, data, tata kelola).</li>
          <li><b>Blueprint Sistem Pembayaran Indonesia (BSPI):</b> arah kebijakan digitalisasi sistem pembayaran. Cek versi terbaru di bi.go.id.</li>
          <li><b>Rupiah Digital (Proyek Garuda):</b> eksplorasi CBDC oleh BI. Cek status terbaru.</li>
          <li><b>Pengelolaan uang Rupiah:</b> perencanaan, pencetakan (Perum Peruri), pengeluaran, pengedaran, pencabutan/penarikan, pemusnahan. Ciri keaslian: 3D (Dilihat, Diraba, Diterawang).</li>
        </ul>
      </Acc>
      <Acc title="4. Stabilitas sistem keuangan & makroprudensial">
        <ul>
          <li><b>Makroprudensial (BI):</b> mencegah risiko sistemik. Instrumen: CCyB, Rasio Intermediasi Makroprudensial (RIM), Penyangga Likuiditas Makroprudensial (PLM), rasio LTV/FTV, Kebijakan Insentif Likuiditas Makroprudensial (KLM).</li>
          <li><b>Mikroprudensial (OJK):</b> kesehatan individual lembaga jasa keuangan.</li>
          <li><b>KSSK:</b> Menkeu (koordinator), Gubernur BI, Ketua DK OJK, Ketua DK LPS. Mencegah dan menangani krisis sistem keuangan.</li>
          <li><b>LPS:</b> penjaminan simpanan dan resolusi bank.</li>
          <li><b>Lender of last resort:</b> BI dapat memberikan pinjaman likuiditas jangka pendek kepada bank yang solven tetapi mengalami kesulitan likuiditas, sesuai ketentuan.</li>
        </ul>
      </Acc>
      <Acc title="5. Ekonomi Indonesia: indikator yang wajib dibaca">
        <ul>
          <li><b>PDB</b> (pengeluaran: C, I, G, X−M; lapangan usaha). Rilis triwulanan oleh BPS.</li>
          <li><b>Inflasi IHK</b> bulanan (BPS) dan komponennya.</li>
          <li><b>Neraca Pembayaran Indonesia:</b> transaksi berjalan (barang, jasa, pendapatan primer, sekunder), transaksi modal & finansial, cadangan devisa.</li>
          <li><b>Kurs rupiah,</b> yield SBN, arus modal portofolio.</li>
          <li><b>Kredit & DPK</b> perbankan, likuiditas.</li>
          <li><b>APBN:</b> defisit, rasio utang. Bauran kebijakan fiskal-moneter.</li>
          <li><b>Kebiasaan:</b> setiap Senin, catat 5 angka terbaru (BI-Rate, inflasi yoy, kurs, cadangan devisa, pertumbuhan PDB terakhir) di catatan halaman ini.</li>
        </ul>
      </Acc>
      <Acc title="6. Ekonomi & keuangan syariah, inklusi, hijau">
        <ul>
          <li>Prinsip: larangan riba, gharar, maysir. Akad: murabahah, mudharabah, musyarakah, ijarah, wadiah.</li>
          <li>BI mengembangkan ekosistem halal value chain dan pendalaman pasar uang syariah.</li>
          <li>Keuangan berkelanjutan: risiko iklim terhadap stabilitas keuangan; insentif kredit/pembiayaan hijau.</li>
        </ul>
      </Acc>
      <Acc title="7. Peta belajar 6 minggu (kebanksentralan)">
        <Checklist prefix="bi-know" items={[
          { id: 'w1', label: 'Minggu 1: kelembagaan BI, tujuan pasca P2SK, struktur RDG', hint: 'Sumber: bi.go.id > Tentang BI' },
          { id: 'w2', label: 'Minggu 2: ITF, BI-Rate, jalur transmisi, disagregasi inflasi', hint: 'Baca 2 siaran pers RDG terakhir' },
          { id: 'w3', label: 'Minggu 3: instrumen operasi moneter, kurs, intervensi, NPI', hint: 'Baca Tinjauan Kebijakan Moneter terbaru' },
          { id: 'w4', label: 'Minggu 4: sistem pembayaran (QRIS, BI-FAST, SNAP, BSPI), pengelolaan Rupiah' },
          { id: 'w5', label: 'Minggu 5: SSK, makroprudensial, KSSK, LPS, OJK (bandingkan)' },
          { id: 'w6', label: 'Minggu 6: ekonomi regional Aceh, ekonomi syariah, isu terkini. Tryout penuh' },
        ]} />
      </Acc>
      <Sources items={[S.biWeb, S.biTkm]} />
    </div>
  )
}
