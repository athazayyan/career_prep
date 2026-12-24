import { StudyModule } from '../components/StudyModule'
import { CAREER_STUDY } from '../data/study/career'
import { GroupTabs, PathwayHeader, PathwayOverview, useGroupTab, type TabGroup } from '../components/workspace'
import { useState } from 'react'
import { Acc, Card, Checklist, DraftBox, K, KindLegend, NotesBox, Code } from '../components/ui'
import { InterviewPractice } from '../components/Practice'
import { INDUSTRY_INTERVIEW } from '../data/pathwayData'
import { StudyEmbed } from '../components/StudyEmbed'
import { PracticePackages } from '../components/program'

const ROLES = [
  {
    id: 'ds', name: 'Data Scientist', fit: 'Tinggi',
    what: 'Merumuskan pertanyaan bisnis menjadi analisis/model, eksperimen (A/B), komunikasi insight.',
    skills: ['Statistika & eksperimen (A/B test, power, bias)', 'SQL tingkat menengah–lanjut (window function)', 'ML klasik + evaluasi', 'Storytelling & visualisasi', 'Domain (finansial, kesehatan, e-commerce)'],
    gap: 'Statistika inferensial (Metode Statistika AB) dan A/B testing. Latih di halaman Mathematics (Probabilitas & statistika).',
  },
  {
    id: 'mle', name: 'Machine Learning Engineer', fit: 'Tinggi',
    what: 'Membangun, men-deploy, dan memelihara model di produksi: pipeline, serving, monitoring.',
    skills: ['Python produksi (testing, packaging)', 'PyTorch / scikit-learn', 'Docker, API (FastAPI), CI/CD', 'MLOps: tracking eksperimen, monitoring drift', 'SDA & algoritma untuk coding interview'],
    gap: 'Deployment & MLOps. Jadikan platform web TA sebagai bukti end-to-end (container + API + monitoring sederhana).',
  },
  {
    id: 'ai', name: 'AI Engineer (LLM/NLP)', fit: 'Sangat tinggi',
    what: 'Membangun aplikasi berbasis LLM: RAG, ekstraksi informasi, evaluasi, guardrail, integrasi produk.',
    skills: ['NLP & Transformer', 'Prompting, fine-tuning ringan (LoRA)', 'RAG: embedding, vector store, evaluasi', 'Evaluasi LLM (akurasi, halusinasi, biaya, latensi)', 'Full-stack (Next.js/Nuxt) untuk demo'],
    gap: 'Evaluasi sistematis & biaya/latensi. TA GLiNER vs Qwen sudah sangat dekat; tambahkan tabel biaya-latensi-akurasi.',
  },
  {
    id: 'da', name: 'Data Analyst', fit: 'Tinggi (masuk cepat)',
    what: 'Dashboard, analisis ad-hoc, metrik bisnis, pelaporan.',
    skills: ['SQL kuat', 'Power BI / Looker / Tableau', 'Excel/Sheets lanjutan', 'Definisi metrik & KPI', 'Komunikasi ke non-teknis'],
    gap: 'Sudah punya DataCamp Data Analyst Associate & Power BI. Tambahkan 1 studi kasus bisnis end-to-end.',
  },
  {
    id: 'swe', name: 'Software Engineer', fit: 'Sedang',
    what: 'Membangun produk perangkat lunak (backend/frontend/full-stack).',
    skills: ['SDA & algoritma (LeetCode Medium)', 'System design dasar', 'Satu stack mendalam (mis. TypeScript + Node/Next.js)', 'Testing, Git, code review'],
    gap: 'Butuh latihan algoritma lebih banyak dibanding jalur data. Cocok jika ingin opsi paling luas.',
  },
]

const PROJECTS = [
  { id: 'p1', title: 'Ekstraksi informasi DBD dari berita (TA) → produk', detail: 'Repo publik: data card, model card, perbandingan GLiNER vs Qwen (F1, latensi, biaya), demo web, dan README yang bisa diikuti orang lain dalam 10 menit.', roles: 'AI Eng, MLE, DS' },
  { id: 'p2', title: 'Dashboard surveilans DBD wilayah-waktu', detail: 'Pipeline terjadwal (scrape → NER → linking wilayah → agregasi), dashboard peta + tren, alert sederhana. Tunjukkan SQL & data modeling.', roles: 'DA, DS, MLE' },
  { id: 'p3', title: 'RAG tanya-jawab dokumen kebijakan publik (mis. siaran pers BI/OJK)', detail: 'Evaluasi dengan set pertanyaan buatan sendiri, ukur faithfulness & latensi. Sekaligus latihan materi BI/OJK.', roles: 'AI Eng' },
  { id: 'p4', title: 'Analisis eksperimen / A/B test end-to-end', detail: 'Dataset publik: desain uji, power analysis, analisis, rekomendasi bisnis 1 halaman.', roles: 'DS, DA' },
  { id: 'p5', title: 'Model ML di produksi mini', detail: 'FastAPI + Docker + CI (GitHub Actions) + monitoring drift sederhana pada model klasifikasi teks.', roles: 'MLE, SWE' },
]

const CV_CHECK = [
  { id: 'one', label: 'Satu halaman, format ATS-friendly (tanpa tabel/kolom rumit)' },
  { id: 'impact', label: 'Setiap bullet: aksi + hasil terukur (angka, skala, dampak)' },
  { id: 'ta', label: 'TA ditulis sebagai proyek dengan metrik (F1, ukuran data, latensi)' },
  { id: 'bi', label: 'Pengalaman magang BI: apa yang Anda kerjakan + output konkret' },
  { id: 'links', label: 'Tautan GitHub, portofolio, LinkedIn aktif' },
  { id: 'tailor', label: 'Versi per peran (DS / MLE / AI Eng / DA)' },
  { id: 'review', label: 'Direview oleh 2 orang (1 praktisi industri)' },
]

const JOB_CHECK = [
  { id: 'list', label: 'Daftar 30 perusahaan target (bank digital, fintech, e-commerce, startup AI, konsultan, BUMN)' },
  { id: 'li', label: 'LinkedIn: headline jelas, featured projects, 2 posting teknis/bulan' },
  { id: 'ref', label: 'Minta referral dari alumni USK / komunitas GDG / Google Student Ambassador' },
  { id: 'track', label: 'Lacak lamaran di Study Planner (task per lamaran + tanggal follow-up)' },
  { id: 'mt', label: 'Pantau Management Trainee / graduate program (bank, BUMN) mulai Mei 2027' },
  { id: 'remote', label: 'Pertimbangkan remote/kontrak sebagai jembatan sebelum S2' },
]


const SQL_DRILLS = [
  { t: 'Top-N per grup', q: 'Ambil 3 berita terbaru per kabupaten.', a: `SELECT *\nFROM (\n  SELECT b.*, ROW_NUMBER() OVER (PARTITION BY kabupaten ORDER BY tanggal DESC) AS rn\n  FROM berita b\n) x\nWHERE rn <= 3;` },
  { t: 'Rolling sum', q: 'Kasus 7 hari bergulir per kabupaten.', a: `SELECT kabupaten, tanggal,\n  SUM(kasus) OVER (PARTITION BY kabupaten ORDER BY tanggal\n    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS kasus_7h\nFROM kasus_harian;` },
  { t: 'Retensi / anti-join', q: 'Pengguna yang mendaftar Januari tetapi tidak aktif di Februari.', a: `SELECT u.id\nFROM users u\nLEFT JOIN activity a\n  ON a.user_id = u.id AND a.date >= '2027-02-01' AND a.date < '2027-03-01'\nWHERE u.signup >= '2027-01-01' AND u.signup < '2027-02-01'\n  AND a.user_id IS NULL;` },
  { t: 'Persentase dalam grup', q: 'Kontribusi kasus tiap kabupaten terhadap total provinsi per bulan.', a: `SELECT provinsi, kabupaten, bulan, kasus,\n  1.0 * kasus / SUM(kasus) OVER (PARTITION BY provinsi, bulan) AS pangsa\nFROM kasus_bulanan;` },
]

function SqlDrill({ d }: { d: (typeof SQL_DRILLS)[number] }) {
  const [show, setShow] = useState(false)
  return (
    <div className="q">
      <b>{d.t}.</b> {d.q}
      <div className="mt"><DraftBox id={`sql-${d.t}`} rows={4} placeholder="Tulis query Anda dulu…" /></div>
      <button className="sm mt" onClick={() => setShow(!show)}>{show ? 'Sembunyikan' : 'Bandingkan dengan contoh jawaban'}</button>
      {show && <Code>{d.a}</Code>}
    </div>
  )
}

const GROUPS: TabGroup<string>[] = [
  { id: 'overview', label: 'Ringkasan', subs: [{ id: 'overview', label: 'Ringkasan' }, { id: 'peran', label: 'Peran & skill' }] },
  { id: 'learning', label: 'Belajar', subs: [{ id: 'coding', label: 'Coding' }, { id: 'technical', label: 'Technical skills' }, { id: 'matematika', label: 'Matematika' }, { id: 'sql', label: 'SQL drill' }] },
  { id: 'tryout', label: 'Tryout', subs: [{ id: 'tryout', label: 'Tryout' }] },
  { id: 'latihan', label: 'Latihan soal', subs: [{ id: 'latihan', label: 'Latihan soal' }] },
  { id: 'interview', label: 'Wawancara', subs: [{ id: 'interview', label: 'Wawancara' }] },
  { id: 'portfolio', label: 'Portofolio & CV', subs: [{ id: 'portofolio', label: 'Portofolio' }, { id: 'cv', label: 'CV' }, { id: 'cari', label: 'Cari kerja' }] },
]

export default function PrivatePage() {
  const [tab, setTab] = useGroupTab(GROUPS, 'overview')
  return (
    <div>
      <PathwayHeader id="industry" />
      <StudyModule module={CAREER_STUDY.industry} />
      <GroupTabs groups={GROUPS} value={tab} onChange={setTab} />

      {tab === 'coding' && <StudyEmbed page="leetcode" />}
      {tab === 'technical' && <StudyEmbed page="technical" />}
      {tab === 'matematika' && <StudyEmbed page="math" />}
      {tab === 'tryout' && <PracticePackages program="industry" mode="exam" />}
      {tab === 'latihan' && <PracticePackages program="industry" mode="practice" />}
      {tab === 'overview' && <PathwayOverview id="industry"><div className="small"><KindLegend /></div></PathwayOverview>}


      {tab === 'peran' && (
        <div className="stack">
          <div className="callout">Kecocokan di bawah adalah <K k="rekomendasi">analisis</K> berdasarkan profil Anda (NLP A, CV A, ML A, TA LLM/NER, Power BI, React/Next/Nuxt), bukan prediksi peluang diterima.</div>
          {ROLES.map((r) => (
            <Acc key={r.id} title={<b>{r.name}</b>} right={<span className="tag">Kecocokan: {r.fit}</span>}>
              <p>{r.what}</p>
              <Checklist prefix={`role-${r.id}`} items={r.skills.map((s, i) => ({ id: `s${i}`, label: s }))} />
              <p className="small"><b>Gap utama:</b> {r.gap}</p>
            </Acc>
          ))}
          <Card title="Skill bersama untuk semua peran">
            <div className="row">
              <button onClick={() => setTab('coding')}>Coding →</button>
              <button onClick={() => setTab('matematika')}>Matematika →</button>
              <button onClick={() => setTab('technical')}>Technical skills →</button>
            </div>
          </Card>
        </div>
      )}

      {tab === 'portofolio' && (
        <div className="stack">
          {PROJECTS.map((p) => (
            <Card key={p.id} title={p.title} right={<span className="tag">{p.roles}</span>}>
              <p className="small">{p.detail}</p>
              <Checklist prefix={`proj-${p.id}`} items={[
                { id: 'repo', label: 'Repo publik + README jelas' }, { id: 'demo', label: 'Demo (video 2 menit / live)' },
                { id: 'metric', label: 'Metrik & evaluasi terdokumentasi' }, { id: 'write', label: 'Tulisan singkat (blog/LinkedIn)' },
              ]} />
            </Card>
          ))}
        </div>
      )}

      {tab === 'cv' && (
        <div className="stack">
          <Card title="Checklist CV"><Checklist prefix="cv" items={CV_CHECK} /></Card>
          <Card title="Latihan menulis bullet" right={<K k="latihan" />}>
            <p className="small muted">Pola: <b>Kata kerja + apa + bagaimana + hasil terukur</b>. Contoh struktur (isi angka Anda sendiri, jangan mengarang): "Membandingkan GLiNER dan Qwen untuk ekstraksi entitas DBD pada [N] berita berbahasa Indonesia; [model] mencapai F1 [x] dengan latensi [y] ms/berita."</p>
            <DraftBox id="cv-bullets" rows={10} placeholder="Tulis 8–10 bullet di sini, lalu pilih yang terbaik per versi CV." />
          </Card>
        </div>
      )}

      {tab === 'interview' && (
        <div className="stack">
          <Card title="Struktur wawancara teknis yang umum" right={<K k="rekomendasi" />}>
            <ol className="small">
              <li>Screening HR (motivasi, ekspektasi gaji, ketersediaan)</li>
              <li>Tes online: SQL/Python/algoritma atau take-home</li>
              <li>Wawancara teknis: ML konsep, studi kasus, live coding</li>
              <li>Wawancara user/manager: proyek & behavioral (STAR)</li>
            </ol>
            <p className="small muted">Urutan & isi berbeda per perusahaan. Ini pola umum, bukan proses resmi perusahaan tertentu.</p>
          </Card>
          <InterviewPractice prefix="priv" items={INDUSTRY_INTERVIEW} />
        </div>
      )}

      {tab === 'sql' && (
        <div className="stack">
          <div className="callout">Latihan buatan berbasis skema fiktif. Untuk drill lebih banyak, gunakan soal SQL di LeetCode (tab LeetCode → Roadmap → topik SQL) dan kuis konsep di Tryout Center.</div>
          {SQL_DRILLS.map((d) => <SqlDrill key={d.t} d={d} />)}
        </div>
      )}

      {tab === 'cari' && (
        <div className="stack">
          <Card title="Checklist pencarian kerja"><Checklist prefix="job" items={JOB_CHECK} /></Card>
          <Card title="Kapan mulai melamar?" right={<K k="rekomendasi" />}>
            <ul className="small">
              <li>Banyak graduate/MT program membuka lamaran beberapa bulan sebelum kelulusan. Mulai pantau <b>Mei 2027</b> dan siapkan CV sejak <b>Maret 2027</b>.</li>
              <li>Jika PCPM 42 dibuka sekitar Agustus 2027 (perkiraan berbasis pola PCPM 40–41), lamaran swasta tetap bisa berjalan paralel. Pastikan jadwal tes tidak bentrok.</li>
            </ul>
          </Card>
          <Card title="Catatan lamaran"><NotesBox id="job-notes" /></Card>
        </div>
      )}
    </div>
  )
}
