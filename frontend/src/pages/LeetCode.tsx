import { StudyModule } from '../components/StudyModule'
import { FOUNDATIONS } from '../data/study/foundations'
import { useState } from 'react'
import { Card, Code, Hints, K, NotesBox, PageHead, Progress, Stat, Tabs, useTab } from '../components/ui'
import { AttemptHistory, TryoutBuilder } from '../components/Tryout'
import { LC_TOPICS, qLC, type LCProblem } from '../data/leetcode'
import { fmtDate, reviewSrs, setState, todayISO, useStore } from '../store'

const ALL_PROBLEMS = LC_TOPICS.flatMap((t) => t.problems.map((p) => ({ ...p, topic: t.title })))

function logAttempt(slug: string, rating: 0 | 1 | 2 | 3) {
  setState((s) => {
    const cur = s.lcLog[slug] ?? { solved: false, attempts: 0 }
    return { ...s, lcLog: { ...s.lcLog, [slug]: { solved: cur.solved || rating >= 2, attempts: cur.attempts + 1, lastRating: ['lupa', 'sulit', 'bisa', 'mudah'][rating] } } }
  })
  reviewSrs(`lc:${slug}`, rating)
}

function ProblemRow({ p }: { p: LCProblem & { topic?: string } }) {
  const log = useStore((s) => s.lcLog[p.slug])
  const srs = useStore((s) => s.srs[`lc:${p.slug}`])
  return (
    <tr>
      <td>
        <a href={`https://leetcode.com/problems/${p.slug}/`} target="_blank" rel="noreferrer">{p.title}</a>
        {p.topic && <div className="tiny muted">{p.topic}</div>}
      </td>
      <td><span className={`badge ${p.diff === 'Easy' ? 'b-resmi' : 'b-perkiraan'}`}>{p.diff}</span></td>
      <td className="small">{log?.solved ? '✅' : log ? '…' : ''} {log ? `${log.attempts}× (${log.lastRating})` : '-'}</td>
      <td className="small num">{srs ? fmtDate(srs.due) : '-'}</td>
      <td>
        <div className="row" style={{ gap: 4 }}>
          <button className="sm" title="Tidak bisa / lihat solusi" onClick={() => logAttempt(p.slug, 0)}>Gagal</button>
          <button className="sm" title="Bisa dengan susah payah / hint" onClick={() => logAttempt(p.slug, 1)}>Sulit</button>
          <button className="sm" title="Bisa mandiri" onClick={() => logAttempt(p.slug, 2)}>Bisa</button>
          <button className="sm" title="Lancar < 15 menit" onClick={() => logAttempt(p.slug, 3)}>Mudah</button>
        </div>
      </td>
    </tr>
  )
}

export default function LeetCodePage() {
  const [tab, setTab] = useTab<'roadmap' | 'review' | 'quiz' | 'metode'>('roadmap')
  const lcLog = useStore((s) => s.lcLog)
  const srs = useStore((s) => s.srs)
  const today = todayISO()
  const solvedEasy = ALL_PROBLEMS.filter((p) => p.diff === 'Easy' && lcLog[p.slug]?.solved).length
  const solvedMed = ALL_PROBLEMS.filter((p) => p.diff === 'Medium' && lcLog[p.slug]?.solved).length
  const totalEasy = ALL_PROBLEMS.filter((p) => p.diff === 'Easy').length
  const totalMed = ALL_PROBLEMS.filter((p) => p.diff === 'Medium').length
  const due = ALL_PROBLEMS.filter((p) => srs[`lc:${p.slug}`] && srs[`lc:${p.slug}`].due <= today)
  const [open, setOpen] = useState<string>(LC_TOPICS[0].id)
  const [diffF, setDiffF] = useState<'all' | 'Easy' | 'Medium'>('all')

  return (
    <div>
      <PageHead id="leetcode" title="LeetCode: dasar → intermediate" sub="Roadmap 11 minggu dengan spaced repetition. Target 90 hari: percaya diri mengerjakan Easy, dan mampu menyelesaikan sebagian Medium dalam ≤ 30 menit." />
      <div className="grid g4 mb">
        <Card><Stat v={`${solvedEasy}/${totalEasy}`} l="Easy di roadmap terselesaikan" /></Card>
        <Card><Stat v={`${solvedMed}/${totalMed}`} l="Medium di roadmap terselesaikan" /></Card>
        <Card><Stat v={due.length} l="Soal jatuh tempo diulang hari ini" /></Card>
        <Card><Stat v={Object.values(lcLog).reduce((a, b) => a + b.attempts, 0)} l="Total percobaan tercatat" /></Card>
      </div>
      <StudyModule module={FOUNDATIONS.leetcode} />
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'roadmap', label: 'Roadmap per topik' },
        { id: 'review', label: `Pengulangan (${due.length})` },
        { id: 'quiz', label: 'Quiz konsep & SQL' },
        { id: 'metode', label: 'Metode & target' },
      ]} />

      {tab === 'roadmap' && (
        <div className="stack">
          <div className="row">
            <span className="small muted">Filter soal:</span>
            {(['all', 'Easy', 'Medium'] as const).map((d) => <button key={d} className={`sm ${diffF === d ? 'on' : ''}`} onClick={() => setDiffF(d)}>{d === 'all' ? 'Semua' : d}</button>)}
          </div>
          {LC_TOPICS.map((t) => {
            const solved = t.problems.filter((p) => lcLog[p.slug]?.solved).length
            return (
              <details key={t.id} className="acc" open={open === t.id} onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && setOpen(t.id)}>
                <summary>
                  <span className="row" style={{ gap: 10 }}>
                    <span className="tag">Minggu {t.week}</span> {t.title}
                    {t.problems.length > 0 && <span className="small muted num">{solved}/{t.problems.length}</span>}
                  </span>
                </summary>
                <div className="acc-body">
                  {t.problems.length > 0 && <div style={{ maxWidth: 280 }} className="mb"><Progress value={(solved / t.problems.length) * 100} /></div>}
                  <p className="muted">{t.why}</p>
                  <h4>Penjelasan</h4>
                  <ul>{t.idea.map((x) => <li key={x}>{x}</li>)}</ul>
                  <h4>Contoh Python: {t.example.title}</h4>
                  <Code>{t.example.code}</Code>
                  <p className="small"><b>Kompleksitas:</b> {t.example.complexity}</p>
                  <div className="card" style={{ background: 'var(--surface-2)' }}>
                    <h4>Latihan orisinal: {t.exercise.title} <K k="latihan" /></h4>
                    <pre style={{ whiteSpace: 'pre-wrap' }}>{t.exercise.prompt}</pre>
                    <Hints hints={t.exercise.hints} solution={<><Code>{t.exercise.solution}</Code><p className="small"><b>Analisis:</b> {t.exercise.complexity}</p></>} />
                  </div>
                  {t.problems.length > 0 && (
                    <>
                      <h4 className="mt">Soal LeetCode (tautan ke leetcode.com)</h4>
                      <p className="tiny muted">Setelah mencoba, klik penilaian diri. Sistem menjadwalkan pengulangan (1 → 3 → 7 → 14 → 30 hari, disesuaikan dengan rating).</p>
                      <div style={{ overflowX: 'auto' }}>
                        <table>
                          <thead><tr><th>Soal</th><th>Level</th><th>Riwayat</th><th>Ulang berikutnya</th><th>Hasil percobaan hari ini</th></tr></thead>
                          <tbody>{t.problems.filter((p) => diffF === 'all' || p.diff === diffF).map((p) => <ProblemRow key={p.slug} p={p} />)}</tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>
              </details>
            )
          })}
        </div>
      )}

      {tab === 'review' && (
        <Card title="Soal yang perlu diulang hari ini">
          {due.length === 0 ? <div className="empty">Tidak ada soal jatuh tempo. Lanjutkan topik roadmap minggu ini.</div> : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr><th>Soal</th><th>Level</th><th>Riwayat</th><th>Jatuh tempo</th><th>Hasil</th></tr></thead>
                <tbody>{due.map((p) => <ProblemRow key={p.slug} p={p} />)}</tbody>
              </table>
            </div>
          )}
          <p className="small muted mt">Cara mengulang: tulis ulang solusi dari nol tanpa melihat kode lama. Jelaskan kompleksitas dengan suara keras (latihan wawancara).</p>
        </Card>
      )}

      {tab === 'quiz' && (
        <div className="stack">
          <TryoutBuilder pool={qLC} bank="lc" title="Quiz konsep algoritma & SQL" defaultCount={12} secPerQ={60} />
          <Card title="Riwayat quiz"><AttemptHistory bank="lc" /></Card>
        </div>
      )}

      {tab === 'metode' && (
        <div className="stack">
          <Card title={<h2>Metode 4 langkah per soal <K k="rekomendasi" /></h2>}>
            <ol>
              <li><b>Pahami (5 menit):</b> tulis ulang soal, contoh input/output, edge case, dan batas n.</li>
              <li><b>Rancang (5 sampai 10 menit):</b> brute force dulu, lalu cari pola (lihat tab Roadmap). Tentukan kompleksitas target.</li>
              <li><b>Kode (15 menit):</b> tulis di editor LeetCode tanpa autocomplete AI.</li>
              <li><b>Refleksi (5 menit):</b> jika gagal setelah 30 sampai 40 menit, baca solusi, pahami, lalu tulis ulang besoknya (rating "Gagal" otomatis menjadwalkan besok).</li>
            </ol>
          </Card>
          <Card title="Target terukur 12 minggu">
            <table>
              <thead><tr><th>Minggu</th><th>Target</th></tr></thead>
              <tbody>
                <tr><td>1 to 2</td><td>Complexity, arrays, hashing: 10 Easy</td></tr>
                <tr><td>3 to 5</td><td>Two pointers, sliding window, stack: 8 Easy + 4 Medium</td></tr>
                <tr><td>6 to 8</td><td>Linked list, binary search, trees/heaps: 8 Easy + 6 Medium</td></tr>
                <tr><td>9 to 11</td><td>Graph, backtracking, DP: 3 Easy + 10 Medium</td></tr>
                <tr><td>12</td><td>Mock interview: 2 soal acak (1 Easy + 1 Medium) dalam 45 menit, 3 kali</td></tr>
              </tbody>
            </table>
            <p className="small muted mt">Indikator "percaya diri Easy": ≥ 80% soal Easy baru selesai dalam ≤ 20 menit tanpa hint. "Sebagian Medium": ≥ 50% soal Medium dari topik yang sudah dipelajari selesai dalam ≤ 35 menit.</p>
          </Card>
          <Card title="Catatan LeetCode"><NotesBox id="leetcode" /></Card>
        </div>
      )}
    </div>
  )
}
