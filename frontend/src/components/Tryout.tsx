import { useEffect, useMemo, useRef, useState } from 'react'
import type { Question } from '../data/types'
import { addAttempt, fmtDate, uid, useStore, type Attempt } from '../store'
import { K, Progress } from './ui'
import { LineChart } from './Charts'
import { shuffle, shuffleOptions } from '../data/shuffle'


export function fmtTime(sec: number) {
  const s = Math.max(0, Math.floor(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  return (h ? `${h}:` : '') + `${String(m).padStart(h ? 2 : 1, '0')}:${String(r).padStart(2, '0')}`
}

const LETTERS = 'ABCDE'

/* ------------------------------------------------------------------ */
/* Runner                                                              */
/* ------------------------------------------------------------------ */

export function TryoutRunner({
  questions,
  title,
  bank,
  timeLimitSec,
  mode,
  onExit,
}: {
  questions: Question[]
  title: string
  bank: string
  timeLimitSec: number
  mode: 'exam' | 'practice'
  onExit: () => void
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [cur, setCur] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const startRef = useRef(Date.now())
  const savedRef = useRef(false)

  useEffect(() => {
    if (submitted) return
    const t = setInterval(() => setElapsed((Date.now() - startRef.current) / 1000), 500)
    return () => clearInterval(t)
  }, [submitted])

  const remaining = timeLimitSec ? timeLimitSec - elapsed : 0

  const submit = () => {
    if (savedRef.current) return
    savedRef.current = true
    setSubmitted(true)
    const perTopic: Record<string, [number, number]> = {}
    let score = 0
    const wrongIds: string[] = []
    for (const q of questions) {
      const ok = answers[q.id] === q.answer
      if (ok) score++
      else wrongIds.push(q.id)
      const t = perTopic[q.topic] ?? [0, 0]
      perTopic[q.topic] = [t[0] + (ok ? 1 : 0), t[1] + 1]
    }
    const a: Attempt = {
      id: uid(),
      bank,
      title,
      date: new Date().toISOString(),
      score,
      total: questions.length,
      durationSec: Math.round((Date.now() - startRef.current) / 1000),
      perTopic,
      wrongIds,
    }
    addAttempt(a)
  }

  useEffect(() => {
    if (timeLimitSec && remaining <= 0 && !submitted) submit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, timeLimitSec, submitted])

  const answeredCount = Object.keys(answers).length
  const q = questions[cur]

  if (!questions.length) return <div className="empty">Tidak ada soal yang cocok dengan filter.</div>

  if (submitted) {
    return <TryoutResult questions={questions} answers={answers} title={title} elapsed={elapsed} onExit={onExit} />
  }

  const pick = (i: number) => {
    if (mode === 'practice' && answers[q.id] !== undefined) return
    setAnswers({ ...answers, [q.id]: i })
  }
  const showFeedback = mode === 'practice' && answers[q.id] !== undefined

  return (
    <div className="card">
      <div className="spread mb">
        <div>
          <h2 style={{ margin: 0 }}>{title}</h2>
          <div className="small muted">
            {mode === 'exam' ? 'Tryout: pembahasan muncul setelah dikumpulkan.' : 'Latihan: pembahasan langsung setelah menjawab.'} <K k="latihan">Soal latihan orisinal, bukan soal asli</K>
          </div>
        </div>
        <div className="row">
          {timeLimitSec ? (
            <span className={`timer ${remaining < 60 ? 'low' : ''}`} aria-live="polite">{fmtTime(remaining)}</span>
          ) : (
            <span className="timer">{fmtTime(elapsed)}</span>
          )}
          <button className="primary" onClick={() => { if (answeredCount < questions.length && !confirm(`Masih ada ${questions.length - answeredCount} soal kosong. Selesaikan sekarang?`)) return; submit() }}>
            {mode === 'exam' ? 'Kumpulkan' : 'Selesai'}
          </button>
          <button className="ghost" onClick={() => { if (confirm('Keluar tanpa menyimpan hasil?')) onExit() }}>Keluar</button>
        </div>
      </div>
      <Progress value={(answeredCount / questions.length) * 100} />
      <div className="qnav mt">
        {questions.map((qq, i) => (
          <button key={qq.id} className={`${answers[qq.id] !== undefined ? 'ans' : ''} ${i === cur ? 'cur' : ''}`} onClick={() => setCur(i)} aria-label={`Soal ${i + 1}`}>
            {i + 1}
          </button>
        ))}
      </div>
      <div className="q">
        <div className="row small muted mb">
          <span>Soal {cur + 1} dari {questions.length}</span>
          <span className="tag">{q.topic}</span>
          <span className="tag">{q.difficulty}</span>
        </div>
        {q.passage && <div className="callout mb" style={{ whiteSpace: 'pre-wrap' }}>{q.passage}</div>}
        <div style={{ whiteSpace: 'pre-wrap', fontWeight: 500 }}>{q.prompt}</div>
        <div className="opts">
          {q.options.map((o, i) => {
            let cls = answers[q.id] === i ? 'sel' : ''
            if (showFeedback) {
              if (i === q.answer) cls = 'right'
              else if (answers[q.id] === i) cls = 'wrong'
            }
            return (
              <button key={i} className={`opt ${cls}`} onClick={() => pick(i)}>
                <span className="k">{LETTERS[i]}</span>
                <span style={{ whiteSpace: 'pre-wrap' }}>{o}</span>
              </button>
            )
          })}
        </div>
        {showFeedback && (
          <div className="explain">
            <b>{answers[q.id] === q.answer ? '✓ Benar.' : `✗ Kurang tepat. Jawaban: ${LETTERS[q.answer]}.`}</b> {q.explanation}
          </div>
        )}
      </div>
      <div className="spread">
        <button disabled={cur === 0} onClick={() => setCur(cur - 1)}>← Sebelumnya</button>
        <button disabled={cur === questions.length - 1} onClick={() => setCur(cur + 1)}>Berikutnya →</button>
      </div>
    </div>
  )
}

function TryoutResult({ questions, answers, title, elapsed, onExit }: { questions: Question[]; answers: Record<string, number>; title: string; elapsed: number; onExit: () => void }) {
  const [filter, setFilter] = useState<'all' | 'wrong'>('wrong')
  const score = questions.filter((q) => answers[q.id] === q.answer).length
  const pct = Math.round((score / questions.length) * 100)
  const topics = useMemo(() => {
    const m: Record<string, [number, number]> = {}
    for (const q of questions) {
      const t = m[q.topic] ?? [0, 0]
      m[q.topic] = [t[0] + (answers[q.id] === q.answer ? 1 : 0), t[1] + 1]
    }
    return Object.entries(m).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])
  }, [questions, answers])
  const shown = filter === 'wrong' ? questions.filter((q) => answers[q.id] !== q.answer) : questions
  return (
    <div className="card">
      <div className="spread">
        <div>
          <h2 style={{ margin: 0 }}>Hasil: {title}</h2>
          <div className="small muted">Durasi {fmtTime(elapsed)} · tersimpan ke riwayat nilai</div>
        </div>
        <button className="primary" onClick={onExit}>Selesai</button>
      </div>
      <div className="grid g3 mt">
        <div className="card"><div className="stat"><span className="v num">{score}/{questions.length}</span><span className="l">Benar</span></div></div>
        <div className="card"><div className="stat"><span className="v num">{pct}%</span><span className="l">Akurasi</span></div></div>
        <div className="card"><div className="stat"><span className="v num">{Math.round(elapsed / questions.length)} dtk</span><span className="l">Rata-rata per soal</span></div></div>
      </div>
      <h3 className="mt">Per topik (terlemah di atas)</h3>
      <table>
        <tbody>
          {topics.map(([t, [c, n]]) => (
            <tr key={t}>
              <td>{t}</td>
              <td style={{ width: '45%' }}><Progress value={(c / n) * 100} color={c / n < 0.6 ? 'var(--bad)' : c / n < 0.8 ? 'var(--warn)' : 'var(--good)'} /></td>
              <td className="num">{c}/{n}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="spread mt">
        <h3 style={{ margin: 0 }}>Pembahasan</h3>
        <div className="row">
          <button className={`sm ${filter === 'wrong' ? 'on' : ''}`} onClick={() => setFilter('wrong')}>Hanya yang salah/kosong</button>
          <button className={`sm ${filter === 'all' ? 'on' : ''}`} onClick={() => setFilter('all')}>Semua</button>
        </div>
      </div>
      {shown.length === 0 && <div className="empty">Semua jawaban benar.</div>}
      {shown.map((q) => (
        <div className="q" key={q.id}>
          <div className="row small muted"><span className="tag">{q.topic}</span><span className="tag">{q.difficulty}</span></div>
          {q.passage && <div className="callout mb mt small" style={{ whiteSpace: 'pre-wrap' }}>{q.passage}</div>}
          <div style={{ whiteSpace: 'pre-wrap', fontWeight: 500, marginTop: 6 }}>{q.prompt}</div>
          <div className="opts">
            {q.options.map((o, i) => (
              <div key={i} className={`opt ${i === q.answer ? 'right' : answers[q.id] === i ? 'wrong' : ''}`}>
                <span className="k">{LETTERS[i]}</span>
                <span style={{ whiteSpace: 'pre-wrap' }}>{o}</span>
              </div>
            ))}
          </div>
          <div className="explain">
            {answers[q.id] === undefined ? <b>Tidak dijawab. </b> : null}
            <b>Jawaban: {LETTERS[q.answer]}.</b> {q.explanation}
          </div>
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Builder                                                             */
/* ------------------------------------------------------------------ */

export function TryoutBuilder({
  pool,
  bank,
  title,
  defaultCount = 15,
  secPerQ = 60,
}: {
  pool: Question[]
  bank: string
  title: string
  defaultCount?: number
  secPerQ?: number
}) {
  const topics = useMemo(() => [...new Set(pool.map((q) => q.topic))], [pool])
  const [selTopics, setSelTopics] = useState<string[]>([])
  const [diff, setDiff] = useState<'all' | 'easy' | 'medium' | 'hard'>('all')
  const [count, setCount] = useState(Math.min(defaultCount, pool.length))
  const [minutes, setMinutes] = useState(Math.round((Math.min(defaultCount, pool.length) * secPerQ) / 60))
  const [mode, setMode] = useState<'exam' | 'practice'>('exam')
  const [onlyWrong, setOnlyWrong] = useState(false)
  const [running, setRunning] = useState<Question[] | null>(null)
  const attempts = useStore((s) => s.attempts)

  const wrongSet = useMemo(() => {
    const s = new Set<string>()
    attempts.filter((a) => a.bank === bank).forEach((a) => a.wrongIds.forEach((id) => s.add(id)))
    return s
  }, [attempts, bank])

  const filtered = pool.filter(
    (q) => (selTopics.length === 0 || selTopics.includes(q.topic)) && (diff === 'all' || q.difficulty === diff) && (!onlyWrong || wrongSet.has(q.id)),
  )

  if (running) {
    return (
      <TryoutRunner
        questions={running}
        bank={bank}
        title={onlyWrong ? `${title} (ulang soal salah)` : title}
        timeLimitSec={mode === 'exam' ? minutes * 60 : 0}
        mode={mode}
        onExit={() => setRunning(null)}
      />
    )
  }

  return (
    <div className="card">
      <div className="card-head">
        <h2>Susun tryout: {title}</h2>
        <span className="small muted">{pool.length} soal di bank · {filtered.length} cocok filter</span>
      </div>
      <div className="small muted mb">Topik (kosongkan = semua):</div>
      <div className="row mb">
        {topics.map((t) => (
          <button key={t} className={`sm ${selTopics.includes(t) ? 'on' : ''}`} onClick={() => setSelTopics(selTopics.includes(t) ? selTopics.filter((x) => x !== t) : [...selTopics, t])}>
            {t}
          </button>
        ))}
      </div>
      <div className="row" style={{ gap: 14 }}>
        <label className="field">Kesulitan
          <select value={diff} onChange={(e) => setDiff(e.target.value as typeof diff)}>
            <option value="all">Semua</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
          </select>
        </label>
        <label className="field">Jumlah soal
          <input type="number" min={1} max={filtered.length || 1} value={count} onChange={(e) => setCount(Number(e.target.value))} style={{ width: 90 }} />
        </label>
        <label className="field">Waktu (menit)
          <input type="number" min={1} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} style={{ width: 90 }} />
        </label>
        <label className="field">Mode
          <select value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
            <option value="exam">Ujian (timer, pembahasan di akhir)</option>
            <option value="practice">Latihan (tanpa timer, pembahasan langsung)</option>
          </select>
        </label>
        <label className="row small" style={{ gap: 6, marginTop: 18 }}>
          <input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} /> Hanya soal yang pernah salah ({wrongSet.size})
        </label>
      </div>
      <div className="row mt">
        <button className="primary" disabled={!filtered.length} onClick={() => setRunning(shuffle(filtered).slice(0, Math.max(1, Math.min(count, filtered.length))).map(shuffleOptions))}>
          Mulai tryout
        </button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Tryout (exam simulation) and Latihan soal (practice), kept apart     */
/* ------------------------------------------------------------------ */

/** Tryout: a fixed package like the real test. Timer runs, answers are reviewed at the end. */
export function ExamStart({ pool, bank, title, count, secPerQ }: { pool: Question[]; bank: string; title: string; count: number; secPerQ: number }) {
  const [running, setRunning] = useState<Question[] | null>(null)
  const n = Math.min(count, pool.length)
  const minutes = Math.max(1, Math.round((n * secPerQ) / 60))
  if (running) return <TryoutRunner questions={running} bank={bank} title={`Tryout: ${title}`} timeLimitSec={minutes * 60} mode="exam" onExit={() => setRunning(null)} />
  return <div className="card exam-start">
    <div>
      <h2>Tryout {title}</h2>
      <p className="muted">{n} soal acak dari {pool.length} soal · {minutes} menit · seperti tes sungguhan: timer berjalan, pembahasan muncul setelah selesai.</p>
    </div>
    <button className="primary" disabled={!n} onClick={() => setRunning(shuffle(pool).slice(0, n).map(shuffleOptions))}>Mulai tryout</button>
  </div>
}

/** Latihan soal: pick topics, answer at your own pace, see the explanation right away. */
const topicGroup = (topic: string) => topic.split(':')[0].trim()

export function PracticeBuilder({ pool, bank, title }: { pool: Question[]; bank: string; title: string }) {
  const topics = useMemo(() => [...new Set(pool.map((q) => topicGroup(q.topic)))], [pool])
  const [selTopics, setSelTopics] = useState<string[]>([])
  const [count, setCount] = useState(10)
  const [onlyWrong, setOnlyWrong] = useState(false)
  const [running, setRunning] = useState<Question[] | null>(null)
  const attempts = useStore((s) => s.attempts)
  const wrongSet = useMemo(() => {
    const s = new Set<string>()
    attempts.forEach((a) => a.wrongIds.forEach((id) => s.add(id)))
    return s
  }, [attempts])
  const filtered = pool.filter((q) => (selTopics.length === 0 || selTopics.includes(topicGroup(q.topic))) && (!onlyWrong || wrongSet.has(q.id)))
  const wrongHere = pool.filter((q) => wrongSet.has(q.id)).length

  if (running) return <TryoutRunner questions={running} bank={bank} title={`Latihan: ${title}`} timeLimitSec={0} mode="practice" onExit={() => setRunning(null)} />
  return <div className="card">
    <div className="card-head"><h2>Latihan soal {title}</h2><span className="small muted">{filtered.length} soal tersedia</span></div>
    <p className="small muted" style={{ marginTop: 0 }}>Tanpa timer. Pembahasan muncul setiap kali kamu menjawab.</p>
    <div className="topic-chips" role="group" aria-label="Topik">
      <button type="button" className={`sm ${selTopics.length === 0 ? 'on' : ''}`} aria-pressed={selTopics.length === 0} onClick={() => setSelTopics([])}>Semua topik</button>
      {topics.map((t) => <button key={t} type="button" className={`sm ${selTopics.includes(t) ? 'on' : ''}`} aria-pressed={selTopics.includes(t)}
        onClick={() => setSelTopics(selTopics.includes(t) ? selTopics.filter((x) => x !== t) : [...selTopics, t])}>{t}</button>)}
    </div>
    <div className="row mt" style={{ gap: 14, alignItems: 'end' }}>
      <label className="field">Jumlah soal
        <select value={count} onChange={(e) => setCount(Number(e.target.value))}>{[5, 10, 20, 30, 50].map((v) => <option key={v} value={v}>{v}</option>)}</select>
      </label>
      {wrongHere > 0 && <label className="row small" style={{ gap: 6 }}><input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} /> Ulangi soal yang pernah salah ({wrongHere})</label>}
      <button className="primary" disabled={!filtered.length} onClick={() => setRunning(shuffle(filtered).slice(0, Math.min(count, filtered.length)).map(shuffleOptions))}>Mulai latihan</button>
    </div>
  </div>
}

/* ------------------------------------------------------------------ */
/* History + weakness                                                  */
/* ------------------------------------------------------------------ */

export function AttemptHistory({ bank, recommendations }: { bank: string; recommendations?: Record<string, string> }) {
  const all = useStore((s) => s.attempts)
  const attempts = all.filter((a) => a.bank === bank)
  const agg = useMemo(() => {
    const m: Record<string, [number, number]> = {}
    for (const a of attempts) for (const [t, [c, n]] of Object.entries(a.perTopic)) {
      const cur = m[t] ?? [0, 0]
      m[t] = [cur[0] + c, cur[1] + n]
    }
    return Object.entries(m).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])
  }, [attempts])

  if (!attempts.length) return <div className="empty">Belum ada riwayat. Kerjakan tryout pertama untuk melihat nilai dan analisis kelemahan.</div>

  const points = attempts.map((a, i) => ({ x: i + 1, y: Math.round((a.score / a.total) * 100), label: `${fmtDate(a.date.slice(0, 10))} · ${a.title}` }))

  return (
    <div className="grid g2">
      <div>
        <h3>Tren akurasi (%)</h3>
        <LineChart series={[{ name: 'Akurasi', points }]} yMax={100} xLabel="Percobaan ke-" />
        <table className="mt">
          <thead><tr><th>Tanggal</th><th>Tryout</th><th>Skor</th><th>Durasi</th></tr></thead>
          <tbody>
            {[...attempts].reverse().slice(0, 10).map((a) => (
              <tr key={a.id}>
                <td className="num">{fmtDate(a.date.slice(0, 10))}</td>
                <td>{a.title}</td>
                <td className="num">{a.score}/{a.total} ({Math.round((a.score / a.total) * 100)}%)</td>
                <td className="num">{fmtTime(a.durationSec)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div>
        <h3>Analisis kelemahan (kumulatif)</h3>
        <table>
          <tbody>
            {agg.map(([t, [c, n]]) => {
              const r = c / n
              return (
                <tr key={t}>
                  <td>
                    {t}
                    {r < 0.7 && recommendations?.[t] && <div className="tiny muted">→ {recommendations[t]}</div>}
                  </td>
                  <td style={{ width: '35%' }}><Progress value={r * 100} color={r < 0.6 ? 'var(--bad)' : r < 0.8 ? 'var(--warn)' : 'var(--good)'} /></td>
                  <td className="num small">{Math.round(r * 100)}% ({c}/{n})</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="small muted mt">Aturan: topik &lt;60% = prioritas utama minggu ini; 60 to 80% = latihan campuran; &gt;80% = cukup diulang lewat spaced repetition.</p>
      </div>
    </div>
  )
}
