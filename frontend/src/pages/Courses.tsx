import { StudyModule } from '../components/StudyModule'
import { CAREER_STUDY } from '../data/study/career'
import { useState } from 'react'
import { Card, Checklist, K, NotesBox, PageHead, Progress, Sources, Tabs, useTab } from '../components/ui'
import { DocLayout, MasteryDots, MasteryPicker } from '../components/workspace'
import { AttemptHistory, TryoutBuilder } from '../components/Tryout'
import { COURSES, qCourses, type Course } from '../data/courses'
import { S } from '../data/profile'
import { useStore } from '../store'

const tracker = (c: Course) => [
  ...c.relearn.map((r, i) => ({ id: `re${i}`, label: `Pelajari ulang: ${r}` })),
  ...c.exercises.map((e, i) => ({ id: `ex${i}`, label: `Latihan: ${e}` })),
  { id: 'proj', label: 'Mini-proyek selesai & didokumentasikan di GitHub' },
  { id: 'quiz', label: 'Kuis mata kuliah ini ≥ 80%' },
]

function useCourseProgress() {
  const checks = useStore((s) => s.checks)
  return (c: Course) => {
    const items = tracker(c)
    return items.filter((i) => checks[`course-${c.id}:${i.id}`]).length / items.length
  }
}

const TOC = [
  { id: 'katalog', label: 'Info katalog' }, { id: 'deskripsi', label: '1. Deskripsi' }, { id: 'prasyarat', label: '2. Prasyarat' },
  { id: 'bab', label: '3. Bab' }, { id: 'gap', label: '4–5. Dimiliki & diulang' }, { id: 'sumber', label: '6. Sumber belajar' },
  { id: 'latihan', label: '7. Latihan' }, { id: 'proyek', label: '8. Mini-proyek' }, { id: 'kuis', label: '9. Kuis' },
  { id: 'tracker', label: '10. Progress & mastery' }, { id: 'catatan', label: 'Catatan' },
]

function CourseDetail({ c }: { c: Course }) {
  return (
    <>
      <div className="crumbs">Graduate Courses <span>/</span> {c.uni === 'ETH' ? 'ETH Zürich' : 'Universiti Malaya'}</div>
      <h2 style={{ fontSize: '1.3rem' }}>{c.title}</h2>
      <section id="katalog">
        <div className="callout"><b>Info katalog</b> {c.verified ? <K k="resmi" /> : <K k="perkiraan">Belum terverifikasi</K>}<div className="small mt">{c.official}</div></div>
      </section>
      <section id="deskripsi"><h3>1. Deskripsi</h3><p><K k="rekomendasi">Ringkasan persiapan</K> {c.description}</p></section>
      <section id="prasyarat"><h3>2. Prasyarat</h3><ul>{c.prereq.map((p) => <li key={p}>{p}</li>)}</ul></section>
      <section id="bab"><h3>3. Bab yang perlu dipersiapkan</h3><p className="small muted">Disusun sebagai peta persiapan, bukan silabus resmi.</p><ol>{c.chapters.map((p) => <li key={p}>{p}</li>)}</ol></section>
      <section id="gap">
        <div className="grid g2">
          <div><h3>4. Yang sudah Anda miliki</h3><ul>{c.have.map((p) => <li key={p}>{p}</li>)}</ul></div>
          <div><h3>5. Yang perlu dipelajari ulang</h3><ul>{c.relearn.map((p) => <li key={p}>{p}</li>)}</ul></div>
        </div>
      </section>
      <section id="sumber"><h3>6. Sumber belajar</h3>{c.resources.length ? <ul>{c.resources.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noreferrer">{r.label}</a></li>)}</ul> : <p className="small muted">Gunakan dokumentasi resmi Docker/Kubernetes dan materi cloud provider pilihan Anda.</p>}</section>
      <section id="latihan"><h3>7. Latihan</h3><ol>{c.exercises.map((p) => <li key={p}>{p}</li>)}</ol></section>
      <section id="proyek"><h3>8. Mini-proyek</h3><p>{c.miniProject}</p></section>
      <section id="kuis"><h3>9. Kuis</h3><p className="small muted">Kuis per mata kuliah ada di tab "Kuis & riwayat" (pilih topik "{c.quiz[0]?.topic}").</p></section>
      <section id="tracker">
        <h3>10. Progress tracker & mastery</h3>
        <Checklist prefix={`course-${c.id}`} items={tracker(c)} />
        <div className="row mt"><span className="small muted">Mastery keseluruhan:</span><MasteryPicker k={`course:${c.id}`} /></div>
      </section>
      <section id="catatan"><h3>Catatan</h3><NotesBox id={`course-${c.id}`} /></section>
    </>
  )
}

/** Compact table of course readiness, used by the ETH Curriculum tab. */
export function CoursePrep({ uni }: { uni: 'ETH' | 'UM' }) {
  const prog = useCourseProgress()
  const mastery = useStore((s) => s.mastery)
  return (
    <Card title={`Persiapan mata kuliah ${uni}`} right={<a className="small" href="#/courses">Buka Graduate Courses →</a>}>
      <table className="small">
        <thead><tr><th>Mata kuliah</th><th>Katalog</th><th style={{ width: '28%' }}>Tracker</th><th>Mastery</th></tr></thead>
        <tbody>
          {COURSES.filter((c) => c.uni === uni).map((c) => (
            <tr key={c.id}>
              <td>{c.title}</td>
              <td>{c.verified ? <K k="resmi">terverifikasi</K> : <K k="perkiraan">cek status</K>}</td>
              <td><div className="row" style={{ flexWrap: 'nowrap' }}><span style={{ flex: 1 }}><Progress value={prog(c) * 100} /></span><span className="num">{Math.round(prog(c) * 100)}%</span></div></td>
              <td><MasteryDots level={mastery[`course:${c.id}`] ?? 0} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}

export default function CoursesPage() {
  const [tab, setTab] = useTab<'daftar' | 'quiz' | 'urutan'>('daftar')
  const [sel, setSel] = useState<string>(COURSES[0].id)
  const prog = useCourseProgress()
  const mastery = useStore((s) => s.mastery)
  const course = COURSES.find((c) => c.id === sel) ?? COURSES[0]

  return (
    <div>
      <PageHead id="courses" title="Graduate Courses" sub="Persiapan mata kuliah inti S2 ETH (MI & Data Science) dan UM. Setiap mata kuliah memiliki 10 bagian, dari deskripsi sampai progress tracker." />
      <StudyModule module={CAREER_STUDY.courses} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'daftar', label: 'Mata kuliah' }, { id: 'quiz', label: 'Kuis & riwayat' }, { id: 'urutan', label: 'Urutan belajar' }]} />

      {tab === 'daftar' && (
        <DocLayout
          value={course.id}
          onSelect={setSel}
          toc={TOC}
          outline={(['ETH', 'UM'] as const).map((u) => ({
            label: u === 'ETH' ? 'ETH Zürich' : 'Universiti Malaya',
            items: COURSES.filter((c) => c.uni === u).map((c) => ({ id: c.id, label: `${c.title.split(' (')[0]} · ${Math.round(prog(c) * 100)}%`, level: mastery[`course:${c.id}`] ?? 0, color: 'var(--t-eth)' })),
          }))}
        >
          {course.uni === 'UM' && <div className="callout warn small mb">UM tidak menerbitkan silabus rinci di halaman program. Nama mata kuliah dan statusnya (core/elective) diambil dari halaman program resmi. Bab, latihan, dan proyek adalah <b>rekomendasi persiapan</b>.</div>}
          {course.uni === 'ETH' && <div className="callout small mb">Kode, semester, dan ECTS diambil dari katalog resmi (MSc CS major MI, versi 29.04.2026; MSc DS Reg. 2023, versi Des 2026). <b>Machine Perception tidak tercantum</b> di kedua katalog tersebut, jadi cek di VVZ sebelum memasukkannya ke rencana studi.</div>}
          <CourseDetail c={course} />
          <Sources items={[S.ethCsMaster, S.ethDsMaster, S.ethVvz, S.umAi, S.umDs, S.umAc]} />
        </DocLayout>
      )}

      {tab === 'quiz' && (
        <div className="stack">
          <TryoutBuilder pool={qCourses} bank="course" title="Kuis Graduate Courses" defaultCount={10} secPerQ={90} />
          <AttemptHistory bank="course" />
        </div>
      )}

      {tab === 'urutan' && (
        <Card title="Urutan persiapan yang disarankan" right={<K k="rekomendasi" />}>
          <ol>
            <li><b>Sekarang sampai lulus (Agu 2027):</b> fondasi matematika (halaman Mathematics), terutama aljabar linier, probabilitas multivariat, dan bukti. Inilah gap terbesar untuk ETH.</li>
            <li><b>Paralel:</b> AML (ETH) / Advanced ML (UM), karena paling dekat dengan nilai A Anda di Pembelajaran Mesin. Kerjakan mini-proyek yang terhubung dengan TA.</li>
            <li><b>Setelah TA:</b> PAI dan Computational Statistics untuk memperkuat sisi probabilistik (Metode Statistika Anda AB).</li>
            <li><b>Untuk ETH:</b> ODS dan AFDS memerlukan kemampuan bukti formal (Struktur Diskrit B), jadi mulai dengan latihan bukti ringan 2×/minggu.</li>
            <li><b>Bukti di aplikasi:</b> tautkan 2–3 mini-proyek terbaik di CV dan motivation letter. Ini lebih meyakinkan daripada daftar sertifikat.</li>
          </ol>
          <p className="small muted">Mata kuliah S2 tidak wajib "selesai" sebelum masuk. Tujuannya mengurangi gap prasyarat yang dinilai komite dan memudahkan semester pertama.</p>
        </Card>
      )}
    </div>
  )
}
