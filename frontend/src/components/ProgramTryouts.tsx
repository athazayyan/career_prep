import { useEffect, useMemo, useRef, useState } from 'react'
import { Clock } from 'lucide-react'
import type { Question } from '../data/types'
import type { ProgramId } from '../data/programs'
import { stageSize, TRYOUT_COUNT, tryoutFormat, tryoutId, tryoutPaper } from '../data/tryouts'
import { shuffleOptions } from '../data/shuffle'
import { addAttempt, fmtDate, uid, useStore, type Attempt } from '../store'
import { fmtTime, TryoutResult } from './Tryout'
import { Card, K, Progress } from './ui'

const LETTERS = 'ABCDE'
const mins = (m: number) => `${String(m).replace('.', ',')} menit`

type Paper = { name: string; minutes: number; questions: Question[] }[]

/** A sectioned exam like the real test: each section has its own timer, and once you move on you cannot go back. */
function SectionedExam({ paper, title, bank, onExit }: { paper: Paper; title: string; bank: string; onExit: () => void }) {
  const [sections] = useState(() => paper.map((s) => ({ ...s, questions: s.questions.map(shuffleOptions) })))
  const [sec, setSec] = useState(0)
  const [cur, setCur] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [used, setUsed] = useState<number[]>([])
  const [done, setDone] = useState(false)
  const [start, setStart] = useState(() => Date.now())
  const [now, setNow] = useState(start)
  const saved = useRef(false)

  const section = sections[sec]
  const limit = section.minutes * 60
  const remaining = limit - (now - start) / 1000
  const all = sections.flatMap((s) => s.questions)

  const advance = (spent: number) => {
    setUsed((u) => [...u, Math.min(spent, limit)])
    if (sec === sections.length - 1) { setDone(true); return }
    const t = Date.now()
    setSec(sec + 1); setCur(0); setStart(t); setNow(t)
  }
  // Each section has its own clock; when it runs out the test moves on, as in the real exam.
  useEffect(() => {
    if (done) return
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t - start >= limit * 1000) advance(limit)
    }, 500)
    return () => clearInterval(id)
  }, [done, sec, start]) // eslint-disable-line react-hooks/exhaustive-deps
  // Save once, when the last section ends.
  useEffect(() => {
    if (!done || saved.current) return
    saved.current = true
    const perTopic: Record<string, [number, number]> = {}
    const wrongIds: string[] = []
    let score = 0
    for (const q of all) {
      const ok = answers[q.id] === q.answer
      if (ok) score++; else wrongIds.push(q.id)
      const t = perTopic[q.topic] ?? [0, 0]
      perTopic[q.topic] = [t[0] + (ok ? 1 : 0), t[1] + 1]
    }
    addAttempt({ id: uid(), bank, title, date: new Date().toISOString(), score, total: all.length, durationSec: Math.round(used.reduce((x, y) => x + y, 0)), perTopic, wrongIds })
  }, [done]) // eslint-disable-line react-hooks/exhaustive-deps

  if (done) {
    const totalUsed = used.reduce((a, b) => a + b, 0)
    return <div className="stack">
      <Card title={`Hasil per bagian: ${title}`}>
        <table className="small">
          <thead><tr><th>Bagian</th><th>Benar</th><th>Akurasi</th><th>Waktu</th></tr></thead>
          <tbody>{sections.map((s, i) => {
            const c = s.questions.filter((q) => answers[q.id] === q.answer).length
            return <tr key={s.name}><td>{s.name}</td><td className="num">{c}/{s.questions.length}</td>
              <td style={{ width: '30%' }}><Progress value={(c / s.questions.length) * 100} color={c / s.questions.length < 0.6 ? 'var(--bad)' : c / s.questions.length < 0.8 ? 'var(--warn)' : 'var(--good)'} /></td>
              <td className="num">{fmtTime(used[i] ?? 0)} / {fmtTime(s.minutes * 60)}</td></tr>
          })}</tbody>
        </table>
      </Card>
      <TryoutResult questions={all} answers={answers} title={title} elapsed={totalUsed} onExit={onExit} />
    </div>
  }

  const q = section.questions[cur]
  const answered = section.questions.filter((x) => answers[x.id] !== undefined).length
  return <div className="card exam">
    <div className="exam-head">
      <div>
        <span className="exam-step">Bagian {sec + 1} dari {sections.length}</span>
        <h2>{section.name}</h2>
        <span className="small muted">{title}</span>
      </div>
      <div className="row">
        <span className={`timer ${remaining < 60 ? 'low' : ''}`} aria-live="off"><Clock size={15} /> {fmtTime(remaining)}</span>
        <button className="primary" onClick={() => {
          const left = section.questions.length - answered
          const last = sec === sections.length - 1
          if (left && !confirm(`${left} soal di bagian ini belum dijawab. ${last ? 'Kumpulkan tryout' : 'Lanjut ke bagian berikutnya'}? Bagian ini tidak bisa dibuka lagi.`)) return
          advance((Date.now() - start) / 1000)
        }}>{sec === sections.length - 1 ? 'Kumpulkan' : 'Bagian berikutnya'}</button>
        <button className="ghost" onClick={() => { if (confirm('Keluar tanpa menyimpan hasil?')) onExit() }}>Keluar</button>
      </div>
    </div>
    <Progress value={(answered / section.questions.length) * 100} />
    <div className="qnav mt">
      {section.questions.map((x, i) => <button key={x.id} className={`${answers[x.id] !== undefined ? 'ans' : ''} ${i === cur ? 'cur' : ''}`} onClick={() => setCur(i)} aria-label={`Soal ${i + 1}`}>{i + 1}</button>)}
    </div>
    <div className="q">
      <div className="row small muted mb"><span>Soal {cur + 1} dari {section.questions.length}</span></div>
      {q.passage && <div className="callout mb" style={{ whiteSpace: 'pre-wrap' }}>{q.passage}</div>}
      <div style={{ whiteSpace: 'pre-wrap', fontWeight: 500 }}>{q.prompt}</div>
      <div className="opts">
        {q.options.map((o, i) => <button key={i} className={`opt ${answers[q.id] === i ? 'sel' : ''}`} onClick={() => setAnswers({ ...answers, [q.id]: i })}>
          <span className="k">{LETTERS[i]}</span><span style={{ whiteSpace: 'pre-wrap' }}>{o}</span>
        </button>)}
      </div>
    </div>
    <div className="spread">
      <button disabled={cur === 0} onClick={() => setCur(cur - 1)}>← Sebelumnya</button>
      <button disabled={cur === section.questions.length - 1} onClick={() => setCur(cur + 1)}>Berikutnya →</button>
    </div>
  </div>
}

/** Three fixed tryouts for a program, in the format of the real test. */
export function ProgramTryouts({ program }: { program: ProgramId }) {
  const f = tryoutFormat(program)
  const attempts = useStore((s) => s.attempts)
  const [running, setRunning] = useState<{ t: number; s: number } | null>(null)
  const paper = useMemo(() => (running && f ? tryoutPaper(f, running.t, running.s) : null), [running, f])
  if (!f) return <p className="muted">Program ini tidak memakai tryout tertulis.</p>
  if (running && paper) {
    return <SectionedExam key={`${running.t}-${running.s}`} paper={paper} bank={tryoutId(program, running.t, running.s)}
      title={`${f.title} · Tryout ${running.t + 1} · ${f.stages[running.s].name}`} onExit={() => setRunning(null)} />
  }
  const mine = attempts.filter((a) => a.bank.startsWith(`to:${program}:`))
  const best = (id: string) => mine.filter((a) => a.bank === id).reduce<Attempt | null>((b, a) => (!b || a.score / a.total > b.score / b.total ? a : b), null)

  return <div className="stack">
    <section className="card">
      <div className="card-head"><h2>Format tes</h2><K k={f.status === 'resmi' ? 'resmi' : 'perkiraan'}>{f.status === 'resmi' ? 'Format resmi' : 'Format perkiraan'}</K></div>
      <div className="format-stages">
        {f.stages.map((st) => {
          const size = stageSize(st)
          return <div key={st.name} className="format-stage">
            <h3>{st.name}</h3>
            <ul>{st.sections.map((sec) => <li key={sec.name}><span>{sec.name}</span><span className="num">{sec.parts.reduce((a, p) => a + p.count, 0)} soal · {mins(sec.minutes)}</span></li>)}</ul>
            <p className="small"><b>Total {size.questions} soal · {mins(size.minutes)}</b></p>
          </div>
        })}
      </div>
      <p className="small muted" style={{ marginBottom: 0 }}>{f.note}</p>
    </section>

    <div className="tryout-grid">
      {Array.from({ length: TRYOUT_COUNT }, (_, t) => <article key={t} className="tryout-card">
        <h3>Tryout {t + 1}</h3>
        {f.stages.map((st, s) => {
          const b = best(tryoutId(program, t, s))
          return <div key={st.name} className="tryout-stage">
            <div>
              <b>{f.stages.length > 1 ? st.name.split(' · ')[0] : 'Tes lengkap'}</b>
              <span className="small muted">{b ? `Terbaik ${b.score}/${b.total} (${Math.round((b.score / b.total) * 100)}%)` : `${stageSize(st).questions} soal · ${mins(stageSize(st).minutes)}`}</span>
            </div>
            <button className={b ? '' : 'primary'} onClick={() => setRunning({ t, s })}>{b ? 'Ulangi' : 'Mulai'}</button>
          </div>
        })}
      </article>)}
    </div>

    <Card title="Riwayat tryout">
      {mine.length === 0 ? <p className="small muted">Belum ada tryout yang dikumpulkan.</p> : <table className="small">
        <thead><tr><th>Tanggal</th><th>Tryout</th><th>Skor</th><th>Durasi</th></tr></thead>
        <tbody>{[...mine].reverse().slice(0, 12).map((a) => <tr key={a.id}><td className="num">{fmtDate(a.date.slice(0, 10))}</td><td>{a.title.replace(`${f.title} · `, '')}</td>
          <td className="num">{a.score}/{a.total} ({Math.round((a.score / a.total) * 100)}%)</td><td className="num">{fmtTime(a.durationSec)}</td></tr>)}</tbody>
      </table>}
    </Card>
  </div>
}
