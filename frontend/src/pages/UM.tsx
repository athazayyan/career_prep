import { StudyModule } from '../components/StudyModule'
import { CAREER_STUDY } from '../data/study/career'
import { GroupTabs, PathwayHeader, PathwayOverview, SourceList, useGroupTab, type TabGroup } from '../components/workspace'
import { pathwayById } from '../data/pathways'
import { Card, Checklist, K, KindLegend, NotesBox, Sources } from '../components/ui'
import { S } from '../data/profile'
import { CostCalc } from './ETH'
import { UM_CHECK } from '../data/pathwayData'


const PROGRAMS = [
  {
    name: 'Master of Artificial Intelligence', mode: 'Coursework', credits: '42 kredit = Core 26 + Elective 6 + AI Research Project 10',
    duration: 'Halaman resmi: "Two (2) semesters + one (1) special semester, to eight (8) semester". Jadwal biaya mengikuti pola Sem 1, Sem 2, Special Semester.',
    intake: 'Halaman program: satu intake per tahun (September/Oktober). Perlu dicocokkan dengan halaman How to Apply.',
    core: ['Research Methodology', 'Advanced Machine Learning', 'Artificial Intelligence Techniques', 'Intelligent Computation', 'Data Analytics in Artificial Intelligence', 'Data Privacy and AI Ethics', 'Computer Vision and Image Processing', 'Natural Language Processing'],
    elective: ['Augmented Reality', 'Practical Deep Learning', 'Explainable Artificial Intelligence (XAI)', 'Robotics and Automation', 'Cognitive Computing'],
    fee: 48073.0, entry: 'Bachelor (Honours) bidang Computer Sciences/IT. IELTS 6.0.', src: S.umAi,
    note: 'Catatan: 8 MK inti × 3 kredit = 24, sedangkan halaman menyebut core 26 kredit. Detail kredit per MK tidak dicantumkan, jadi cek ke fakultas.',
  },
  {
    name: 'Master in Data Science', mode: 'Coursework', credits: '42 kredit = Core 20 + Elective 12 + Data Science Research Project 10',
    duration: 'Tidak tercantum di halaman program. Jadwal biaya: Sem 1, Sem 2, Special Semester.',
    intake: 'Dua intake per tahun: Maret dan Oktober.',
    core: ['Research Methodology', 'Principles of Data Science', 'Data Analytics', 'Programming for Data Science', 'Applied Machine Learning', 'Big Data Management'],
    elective: ['Data Mining', 'Parallel and Distributed Computing', 'Big Data Applications & Analytics', 'Network and Security', 'Statistics for Data Science', 'Natural Language Processing'],
    fee: 41663.8, entry: 'Bachelor (Honours), stream sains CGPA ≥ 3,30 (non-sains ≥ 3,50; bidang non-sains yang diterima: Bisnis & Ekonomi, Statistik & Matematika, Akuntansi & Keuangan). IELTS 6.0.', src: S.umDs,
    note: '',
  },
  {
    name: 'Master of Computer Science (Applied Computing)', mode: 'Mixed mode (coursework + disertasi)', credits: '42 kredit = Core 15 + Elective 6 + Disertasi 21',
    duration: 'Tidak tercantum di halaman program. Jadwal biaya: 3 semester.',
    intake: 'Dua intake per tahun: Maret dan Oktober.',
    core: ['WOX7001 Research Methodology', 'WOA7001 Advanced Algorithms', 'WOA7015 Advanced Machine Learning', 'WOA7016 Cloud Computing', 'WOA7017 Security Risk Analysis and Evaluation'],
    elective: ['WOA7018 Autonomous Robotics', 'WOA7019 Augmented Reality', 'WOC7014 Framework-Based Software Design and Development', 'WOC7020 Advanced Internet of Things', 'WQD7003 Data Analytics'],
    fee: 43265.8, entry: 'Bachelor (Honours) bidang Computer Sciences/IT. IELTS 6.0.', src: S.umAc,
    note: 'Komponen disertasi 21 kredit memberi pengalaman riset paling besar di antara ketiga program, sehingga paling relevan bila ingin lanjut PhD.',
  },
]

const GROUPS: TabGroup<string>[] = [
  { id: 'overview', label: 'Overview', subs: [{ id: 'overview', label: 'Overview' }] },
  { id: 'programs', label: 'Programs', subs: [{ id: 'program', label: 'Program & kurikulum' }] },
  { id: 'requirements', label: 'Requirements', subs: [{ id: 'syarat', label: 'Syarat & cara daftar' }] },
  { id: 'funding', label: 'Funding', subs: [{ id: 'biaya', label: 'Biaya' }, { id: 'dana', label: 'Pendanaan' }] },
  { id: 'application', label: 'Application', subs: [{ id: 'checklist', label: 'Checklist' }] },
  { id: 'compare', label: 'Compare', subs: [{ id: 'banding', label: 'UM vs ETH' }] },
  { id: 'sources', label: 'Sources', subs: [{ id: 'sources', label: 'Sources' }] },
]

export default function UMPage() {
  const [tab, setTab] = useGroupTab(GROUPS, 'overview')
  return (
    <div>
      <PathwayHeader id="um" />
      <StudyModule module={CAREER_STUDY.um} />
      <GroupTabs groups={GROUPS} value={tab} onChange={setTab} />

      {tab === 'overview' && <PathwayOverview id="um"><div className="small"><KindLegend /></div></PathwayOverview>}
      {tab === 'sources' && <SourceList keys={pathwayById('um').sources} />}


      {tab === 'program' && (
        <div className="stack">
          {PROGRAMS.map((p) => (
            <Card key={p.name} title={<h2>{p.name} <K k="resmi" /></h2>} right={<span className="tag">{p.mode}</span>}>
              <ul className="small">
                <li><b>Struktur:</b> {p.credits}</li>
                <li><b>Durasi:</b> {p.duration}</li>
                <li><b>Intake:</b> {p.intake}</li>
              </ul>
              <div className="grid g2">
                <div><h4>Mata kuliah inti</h4><ul className="small">{p.core.map((c) => <li key={c}>{c}</li>)}</ul></div>
                <div><h4>Pilihan</h4><ul className="small">{p.elective.map((c) => <li key={c}>{c}</li>)}</ul></div>
              </div>
              {p.note && <p className="small muted">{p.note}</p>}
              <p className="tiny muted">Halaman resmi menyatakan mata kuliah dapat berubah.</p>
              <Sources items={[p.src]} />
            </Card>
          ))}
          <Card title={<h2>Coursework vs mixed mode <K k="rekomendasi" /></h2>}>
            <ul>
              <li><b>Coursework (AI, DS):</b> lebih cepat (minimal ±1 tahun menurut pola biaya), proyek riset 10 kredit. Cocok untuk karier industri atau bila ingin cepat kembali bekerja (mis. setelah tidak lolos PCPM).</li>
              <li><b>Mixed mode (Applied Computing):</b> disertasi 21 kredit, lebih kuat untuk jalur riset/PhD. Meski begitu, kurikulumnya kurang spesifik AI dibanding Master of AI.</li>
              <li>Untuk profil Anda (NLP/CV kuat), <b>Master of AI</b> paling selaras secara isi. <b>Applied Computing</b> paling kuat untuk riset.</li>
            </ul>
          </Card>
        </div>
      )}

      {tab === 'syarat' && (
        <div className="stack">
          <Card title={<h2>Syarat masuk (FSKTM, ref. 28.03.2025) <K k="resmi" /></h2>}>
            <table>
              <thead><tr><th>Program</th><th>Kualifikasi</th><th>Syarat khusus</th></tr></thead>
              <tbody>
                <tr><td>Master of AI</td><td>Bachelor (Honours), bidang Computer Sciences/IT</td><td>-</td></tr>
                <tr><td>Master in Data Science</td><td>Bachelor (Honours), sains/non-sains tertentu</td><td>Sains: CGPA ≥ 3,30. Non-sains: ≥ 3,50</td></tr>
                <tr><td>MCS (Applied Computing)</td><td>Bachelor (Honours), bidang Computer Sciences/IT</td><td>-</td></tr>
              </tbody>
            </table>
            <p className="small mt"><b>Bahasa Inggris (semua program):</b> IELTS 6.0 · TOEFL iBT 60 · TOEFL Essentials 8.5 · PTE Academic 59 · MUET B4.0 · Cambridge (B1 sampai C2) 169. IELTS Indicator, TOEFL Home Edition, TOEFL ITP, dan IELTS UKVI tidak diterima. IELTS One Skill Retake diterima. Conditional offer dimungkinkan sambil menunggu hasil tes.</p>
            <p className="small">Anda: IPK 3,86 ✓, Informatika ✓. Target IELTS 6.5 sudah melampaui syarat UM.</p>
            <Sources items={[S.umEntry, S.umFaq]} />
          </Card>
          <Card title={<h2>Cara mendaftar <K k="resmi" /></h2>}>
            <ol className="small">
              <li>Daftar via <b>MAYA Portal</b> (maya.um.edu.my) untuk program master.</li>
              <li>Biaya aplikasi internasional: <b>RM500</b> per aplikasi, tidak dapat dikembalikan, tanpa keringanan.</li>
              <li>Dokumen: pas foto, paspor, transkrip & ijazah (final; transkrip sementara dengan surat senat), sertifikat bahasa Inggris, dokumen tambahan bila ada. Salinan dilegalisasi, dengan terjemahan resmi bila perlu.</li>
              <li>Setelah offer: biaya pemrosesan mahasiswa internasional, visa EMGS, dan medical check-up (RM570 mulai intake Feb 2027).</li>
            </ol>
            <h4>Jendela aplikasi</h4>
            <ul className="small">
              <li>Intake Maret 2027 (Sem II 2026/2027) coursework/mixed mode: <b>7 Sep 2026 to 30 Jan 2027</b>. Masih terbuka, tetapi Anda belum lulus S1, sehingga tidak realistis.</li>
              <li>Intake Oktober 2027: jendela internasional belum tampil saat pengecekan. Untuk Malaysian, pola 2026 adalah Feb sampai Sep. <K k="perkiraan" /></li>
            </ul>
            <Sources items={[S.umApply, S.umFaq, S.umIntl]} />
          </Card>
          <Card title={<h2>Target intake realistis <K k="rekomendasi" /></h2>}>
            <ul>
              <li><b>Oktober 2027:</b> mungkin, jika jendela internasional masih terbuka setelah Anda memegang ijazah atau transkrip final (Agustus 2027). Ketat untuk visa EMGS.</li>
              <li><b>Maret 2028</b> (AI: cek apakah ada intake Maret; halaman AI hanya menyebut Sep/Okt): lebih realistis dan memberi waktu mencari pendanaan.</li>
              <li>Jika fokus ETH HS2028, UM dapat menjadi rencana cadangan paralel. Hasil ETH (±Maret 2028) keluar sebelum intake UM Oktober 2028.</li>
            </ul>
          </Card>
        </div>
      )}

      {tab === 'biaya' && (
        <div className="stack">
          <Card title={<h2>Biaya kuliah internasional 2026/2027 (non-citizen, full time) <K k="resmi" /></h2>}>
            <table>
              <thead><tr><th>Program</th><th>Sem 1</th><th>Sem 2</th><th>Sem 3 / Special</th><th>Total</th></tr></thead>
              <tbody>
                <tr><td>Master of Data Science (CW)</td><td className="num">RM 17,916.30</td><td className="num">RM 19,478.00</td><td className="num">RM 4,269.50</td><td className="num"><b>RM 41,663.80</b></td></tr>
                <tr><td>Master of AI (CW)</td><td className="num">RM 22,523.50</td><td className="num">RM 20,517.00</td><td className="num">RM 5,032.50</td><td className="num"><b>RM 48,073.00</b></td></tr>
                <tr><td>MCS Applied Computing (MM)</td><td className="num">RM 13,418.80</td><td className="num">RM 17,428.20</td><td className="num">RM 12,418.80</td><td className="num"><b>RM 43,265.80</b></td></tr>
              </tbody>
            </table>
            <p className="small mt">Termasuk biaya admisi RM1.000 dan service fee RM2.400/semester. <b>Belum termasuk</b> akomodasi dan SST 6%. Berdasarkan masa studi minimum. Semester tambahan menambah biaya. Biaya dapat berubah.</p>
            <Sources items={[S.umFees]} />
          </Card>
          <Card title={<h2>Kalkulator biaya total (isi sendiri biaya hidup) <K k="perkiraan" /></h2>}>
            <p className="small muted">Biaya hidup Kuala Lumpur tidak terverifikasi dari sumber resmi UM pada pengecekan ini. Isi angka hasil riset Anda sendiri (sewa, makan, transport, asuransi).</p>
            <UMLiving />
          </Card>
        </div>
      )}

      {tab === 'dana' && (
        <div className="stack">
          <Card title={<h2>Pendanaan yang terverifikasi <K k="resmi" /></h2>}>
            <ul>
              <li><b>UMSS (Universiti Malaya Scholarship Scheme):</b> Graduate Research Assistantship untuk master/PhD (coursework, mixed mode, atau riset). Terbuka untuk non-Malaysian setelah memegang offer letter UM. Stipend minimal RM1.000/bulan dari dana hibah riset. Pembebasan uang kuliah dimungkinkan dengan persetujuan (biaya admisi, tesis, ujian, wisuda, dan biaya internasional tidak dibebaskan). Tidak boleh menerima dana lain dari badan federal/negara bagian/statutori. Mengundurkan diri/melanggar: ganti rugi RM20.000 (master). Daftar via RARS, terbuka sepanjang tahun.</li>
              <li><b>Graduate Teaching Assistant (GTA):</b> tercantum di halaman UM. Besaran tidak dijelaskan.</li>
              <li><b>Kerja paruh waktu:</b> mahasiswa internasional maks. 20 jam/minggu, hanya saat libur semester (&gt; 7 hari), dengan izin imigrasi.</li>
              <li><b>PTE × UM Scholarship 2026:</b> £3.000 untuk uang kuliah, tenggat 31 Des 2026. Eligibilitas belum diverifikasi dan kemungkinan tidak relevan untuk timeline Anda.</li>
              <li><b>Malaysia International Scholarship (MIS):</b> aplikasi 2026/2027 sudah tutup. Kriteria & partisipasi UM belum dapat diverifikasi (panduan PDF tidak terbaca).</li>
            </ul>
            <Sources items={[S.umss, S.umAid, S.mis]} />
          </Card>
          <Card title="LPDP untuk UM?">
            <p className="small">Daftar universitas unggulan LPDP 2026 yang dilaporkan media <b>tidak menyebut</b> Universiti Malaya. Status UM dalam "Daftar Perguruan Tinggi Tujuan LPDP" belum terverifikasi. <b>Cek dokumen resmi LPDP</b> sebelum menjadikan LPDP sebagai sumber dana Plan D.</p>
            <Sources items={[S.lpdpPolicy, S.kompasLpdp31]} />
          </Card>
        </div>
      )}

      {tab === 'banding' && (
        <Card title={<h2>Perbandingan UM vs ETH <K k="rekomendasi" /></h2>}>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead><tr><th>Aspek</th><th>ETH Zurich</th><th>Universiti Malaya</th></tr></thead>
              <tbody>
                <tr><td>Kecocokan akademik</td><td>Sangat kuat untuk AI/DS teoritis (AML, PAI, ODS, LLM). Menuntut matematika formal tinggi.</td><td>Lebih aplikatif. Master of AI selaras dengan NLP/CV Anda. Mixed mode untuk riset.</td></tr>
                <tr><td>Selektivitas</td><td>Sangat kompetitif. Prasyarat konten ketat.</td><td>Syarat terpublikasi lebih terjangkau (CGPA, IELTS 6.0).</td></tr>
                <tr><td>Durasi</td><td>2 tahun (120 ECTS)</td><td>±1 sampai 1,5 tahun (pola biaya). Masa maksimum lebih panjang.</td></tr>
                <tr><td>Biaya kuliah</td><td>CHF 2.190/semester (±CHF 8.760 untuk 4 semester)</td><td>RM 41,7 sampai 48,1 ribu total program</td></tr>
                <tr><td>Biaya hidup</td><td>Sangat tinggi: ±CHF 22.100/tahun (resmi ETH)</td><td>Jauh lebih rendah (angka resmi tidak diverifikasi)</td></tr>
                <tr><td>Pendanaan</td><td>ESOP (penuh, ±60 penerima, top 10%). LPDP: ETH masuk daftar unggulan STEM 2026 (media).</td><td>UMSS GRA (parsial). MIS (status 2027 belum jelas). LPDP: status UM belum terverifikasi.</td></tr>
                <tr><td>Intake</td><td>Hanya autumn. Aplikasi November tahun sebelumnya.</td><td>Maret & Oktober (DS, AC). AI: Sep/Okt.</td></tr>
                <tr><td>Tujuan karier</td><td>Riset/PhD Eropa, AI lab global, reputasi tinggi untuk BI/OJK (tugas belajar) maupun industri.</td><td>Jalur cepat ke industri regional/ASEAN. Biaya rendah, sehingga bisa self-funded/parsial.</td></tr>
              </tbody>
            </table>
          </div>
          <p className="small mt"><b>Kesimpulan sementara:</b> ETH adalah target ambisius dengan syarat pendanaan penuh (ESOP/LPDP). UM adalah opsi realistis berbiaya rendah dan cadangan yang kuat. Keputusan final sebaiknya diambil setelah (1) hasil IELTS, (2) hasil PCPM 42, dan (3) hasil ETH + ESOP (±Maret 2028).</p>
        </Card>
      )}

      {tab === 'checklist' && (
        <div className="stack">
          <Card title="Checklist aplikasi UM"><Checklist prefix="um-doc" items={UM_CHECK} /></Card>
          <Card title="Catatan UM"><NotesBox id="um" /></Card>
        </div>
      )}
    </div>
  )
}

function UMLiving() {
  return (
    <CostCalc currency="RM" defaultYears={1.25} items={[
      { label: 'Uang kuliah Master of AI, dirata-rata per tahun (48.073 ÷ 1,25 tahun)', amount: 38458 },
    ]} extraKey="um-living" extraLabel="Biaya hidup per tahun (isi dari riset Anda: sewa, makan, transport, asuransi)" note="Biaya hidup tidak diisi otomatis karena belum ada angka resmi UM yang terverifikasi. Durasi default 1,25 tahun (asumsi masa studi minimum + special semester)." />
  )
}
