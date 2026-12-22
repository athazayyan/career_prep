import { renderToString } from 'katex'
import 'katex/dist/katex.min.css'
import './math-lesson.css'
import { LessonCode } from '../components/LessonCode'
import { StudyModule } from '../components/StudyModule'
import { FOUNDATIONS } from '../data/study/foundations'
import { useState } from 'react'
import { Card, K, NotesBox, PageHead, Progress, Tabs, useTab } from '../components/ui'
import { DocLayout, MasteryPicker } from '../components/workspace'
import { AttemptHistory, TryoutBuilder } from '../components/Tryout'
import { MATH_AREAS, MATH_TOPICS, qMath, type MathProblem } from '../data/math'
import { MASTERY_LABELS, useStore } from '../store'

function Equation({ tex }: { tex: string }) {
  return <span className="equation-display" dangerouslySetInnerHTML={{ __html: renderToString(tex, { displayMode: true, trust: false }) }} />
}

function Steps({ p }: { p: MathProblem }) {
  const [n, setN] = useState(0)
  return (
    <div className="q">
      <div className="row"><span className={`badge ${p.level === 'Easy' ? 'b-resmi' : p.level === 'Medium' ? 'b-perkiraan' : 'b-tinggi'}`}>{p.level}</span><span>{p.q}</span></div>
      {p.steps.slice(0, n).map((s, i) => <div key={i} className="explain" style={{ marginTop: 6 }}><b>Langkah {i + 1}.</b> {s}</div>)}
      <div className="row mt">
        {n < p.steps.length ? <button className="sm" onClick={() => setN(n + 1)}>{n === 0 ? 'Sudah mencoba, tampilkan langkah 1' : `Langkah ${n + 1}/${p.steps.length}`}</button> : <span className="small muted">Pembahasan lengkap</span>}
        {n > 0 && n < p.steps.length && <button className="sm ghost" onClick={() => setN(p.steps.length)}>Tampilkan semua</button>}
      </div>
    </div>
  )
}

const TOC = [
  { id: 'intuisi', label: 'Penjelasan intuitif' }, { id: 'rumus', label: 'Rumus kunci' }, { id: 'contoh', label: 'Contoh perhitungan' },
  { id: 'manual', label: 'Latihan manual' }, { id: 'numpy', label: 'Python / NumPy' }, { id: 'soal', label: 'Soal bertingkat' },
  { id: 'mastery', label: 'Mastery' }, { id: 'kuliah', label: 'Mata kuliah master' }, { id: 'catatan', label: 'Catatan' },
]

export default function MathPage() {
  const [tab, setTab] = useTab<'kurikulum' | 'quiz' | 'rencana'>('kurikulum')
  const mastery = useStore((s) => s.mastery)
  const lvl = (id: string) => mastery[`math:${id}`] ?? 0
  const firstOpen = MATH_TOPICS.find((t) => lvl(t.id) < 4)?.id ?? MATH_TOPICS[0].id
  const [topicId, setTopicId] = useState(firstOpen)
  const topic = MATH_TOPICS.find((t) => t.id === topicId) ?? MATH_TOPICS[0]
  const overall = MATH_TOPICS.reduce((a, t) => a + lvl(t.id), 0) / (MATH_TOPICS.length * 4)

  return (
    <div>
      <PageHead id="math" title="Mathematics" sub={<>Fondasi matematika untuk S2 AI & Data Science. Mastery rata-rata <b className="num">{Math.round(overall * 100)}%</b> dari {MATH_TOPICS.length} topik.</>} />
      <StudyModule module={FOUNDATIONS.math} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'kurikulum', label: 'Kurikulum' }, { id: 'quiz', label: 'Mini-quiz & riwayat' }, { id: 'rencana', label: 'Rencana & diagnosis' }]} />

      {tab === 'kurikulum' && (
        <DocLayout
          value={topic.id}
          onSelect={setTopicId}
          toc={TOC}
          outline={MATH_AREAS.map((a) => ({ label: a, items: MATH_TOPICS.filter((t) => t.area === a).map((t) => ({ id: t.id, label: t.title, level: lvl(t.id), color: 'var(--t-math)' })) }))}
        >
          <div className="crumbs">Mathematics <span>/</span> {topic.area}</div>
          <div className="spread mb">
            <h2 style={{ fontSize: '1.3rem', margin: 0 }}>{topic.title}</h2>
            <span className="tag">{MASTERY_LABELS[lvl(topic.id)]}</span>
          </div>
          <section id="intuisi"><h3>Penjelasan intuitif</h3><p>{topic.intuition}</p></section>
          <section id="rumus"><h3>Rumus kunci</h3>
            <dl className="formula-sheet">{topic.formulas.map(({ label, tex, note }) => <div key={label}>
              <dt>{label}</dt><dd><Equation tex={tex} />{note && <p>{note}</p>}</dd>
            </div>)}</dl>
          </section>
          <section id="contoh"><h3>Contoh perhitungan</h3><p><b>{topic.example.q}</b></p><ol className="math-example-steps">{topic.example.steps.map((step) => <li key={step}>{step}</li>)}</ol></section>
          <section id="manual"><h3>Latihan manual</h3><p>{topic.manual}</p></section>
          <section id="numpy"><h3>Latihan Python / NumPy</h3><p className="small">{topic.numpy.task}</p><LessonCode language="python" code={topic.numpy.code} /><p className="tiny muted">Jalankan di Jupyter/Colab. Ubah parameter dan amati hasilnya.</p></section>
          <section id="soal"><h3>Soal bertingkat <K k="latihan" /></h3>{topic.problems.map((p) => <Steps key={p.q} p={p} />)}</section>
          <section id="mastery">
            <h3>Mastery</h3>
            <p className="small muted">Nilai diri Anda dengan jujur. Pakai indikator di bawah sebagai patokan: level 3 berarti bisa mengerjakan soal Medium tanpa melihat pembahasan, level 4 berarti bisa mengerjakan Hard dan menjelaskannya ke orang lain.</p>
            <ul className="small">{topic.mastery.map((m) => <li key={m}>{m}</li>)}</ul>
            <MasteryPicker k={`math:${topic.id}`} />
          </section>
          <section id="kuliah"><h3>Hubungan dengan mata kuliah master</h3><div className="row">{topic.courses.map((c) => <span key={c} className="tag">{c}</span>)}</div><p className="small muted mt">Lihat <a href="#/courses">Graduate Courses</a> untuk persiapan per mata kuliah.</p></section>
          <section id="catatan"><h3>Catatan</h3><NotesBox id={`math-${topic.id}`} /></section>
        </DocLayout>
      )}

      {tab === 'quiz' && (
        <div className="stack">
          <TryoutBuilder pool={qMath} bank="math" title="Mini-quiz matematika" defaultCount={10} secPerQ={90} />
          <Card title="Riwayat & analisis kelemahan"><AttemptHistory bank="math" recommendations={{
            'Aljabar linier': 'ulang topik eigen/SVD & rank, kerjakan soal Hard',
            'Kalkulus': 'latih gradient bentuk matriks & Hessian',
            'Probabilitas & statistika': 'Bayes dengan tabel kontingensi; interpretasi CI',
            'Optimisasi': 'jalankan GD di NumPy dengan berbagai learning rate',
            'Matematika diskrit': 'tulis 3 bukti induksi minggu ini',
          }} /></Card>
        </div>
      )}

      {tab === 'rencana' && (
        <div className="stack">
          <Card title="Mastery per area">
            {MATH_AREAS.map((a) => {
              const ts = MATH_TOPICS.filter((t) => t.area === a)
              const p = ts.reduce((s, t) => s + lvl(t.id), 0) / (ts.length * 4)
              return (
                <div key={a} style={{ margin: '8px 0' }}>
                  <div className="spread small"><span>{a}</span><span className="num">{Math.round(p * 100)}%</span></div>
                  <Progress value={p * 100} color="var(--t-math)" />
                </div>
              )
            })}
          </Card>
          <Card title={<h2>Diagnosis berdasarkan transkrip <K k="rekomendasi" /></h2>}>
            <table>
              <thead><tr><th>Area</th><th>Bukti dari S1</th><th>Prioritas</th><th>Alasan</th></tr></thead>
              <tbody>
                <tr><td>Aljabar linier</td><td>Aljabar Linier A, Komputasi Numerik A</td><td><span className="badge b-sedang">sedang</span></td><td>Fondasi kuat. Perdalam SVD/PCA, ruang vektor, dan bukti.</td></tr>
                <tr><td>Kalkulus multivariabel</td><td>Pengantar Kalkulus AB (tidak terlihat mata kuliah kalkulus lanjut di daftar)</td><td><span className="badge b-tinggi">tinggi</span></td><td>Gradient, Jacobian, Hessian adalah inti Deep Learning & Optimization.</td></tr>
                <tr><td>Probabilitas & statistika</td><td>Metode Statistika AB</td><td><span className="badge b-tinggi">tinggi</span></td><td>PAI & Computational Statistics menuntut probabilitas formal (MLE, Bayes, distribusi multivariat).</td></tr>
                <tr><td>Optimisasi</td><td>Tersirat dari Pembelajaran Mesin A</td><td><span className="badge b-tinggi">tinggi</span></td><td>Optimization for Data Science (10 ECTS) bersifat matematis (konvergensi, konveksitas).</td></tr>
                <tr><td>Matematika diskrit & bukti</td><td>Struktur Diskrit B, Teori Graf A</td><td><span className="badge b-sedang">sedang</span></td><td>Graf kuat. Teknik bukti perlu dipoles untuk Algorithmic Foundations.</td></tr>
              </tbody>
            </table>
          </Card>
          <Card title="Rencana 12 minggu (±4 jam/minggu, mode 4 jam/hari)" right={<K k="rekomendasi" />}>
            <ol>
              <li>Minggu 1 sampai 2: Vektor & matriks, SPL & rank (+ diagnosis dengan mini-quiz)</li>
              <li>Minggu 3: Eigen, SVD, PCA</li>
              <li>Minggu 4: Turunan & chain rule, gradient check</li>
              <li>Minggu 5: Multivariabel: gradient, Hessian, bentuk matriks</li>
              <li>Minggu 6: Integral & ekspektasi</li>
              <li>Minggu 7: Bayes & probabilitas bersyarat</li>
              <li>Minggu 8: Variabel acak & distribusi</li>
              <li>Minggu 9: MLE, CI, uji hipotesis</li>
              <li>Minggu 10: Regresi linear (dari sisi statistik & optimisasi)</li>
              <li>Minggu 11: Gradient descent, konveksitas, regularisasi, Lagrange/KKT</li>
              <li>Minggu 12: Logika & bukti, kombinatorika, graf. Quiz campuran ≥ 80%</li>
            </ol>
            <p className="small muted">Buku rujukan gratis: <a href="https://mml-book.github.io/" target="_blank" rel="noreferrer">Mathematics for Machine Learning (Deisenroth, Faisal, Ong)</a> · <a href="https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/" target="_blank" rel="noreferrer">MIT 18.06 Linear Algebra (OCW)</a> · <a href="https://web.stanford.edu/~boyd/cvxbook/" target="_blank" rel="noreferrer">Convex Optimization (Boyd & Vandenberghe)</a></p>
          </Card>
        </div>
      )}
    </div>
  )
}
