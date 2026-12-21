import { useMemo, useState } from 'react'
import { CircleCheck, Play, RotateCcw } from 'lucide-react'
import { Card, K, PageHead } from '../components/ui'
import { Kpi } from '../components/workspace'
import { TryoutRunner } from '../components/Tryout'
import { bankLabel, questionById } from '../data/banks'
import { shuffle, shuffleOptions } from '../data/shuffle'
import type { Question } from '../data/types'
import { fmtDate, getState, setState, todayISO, useStore, type AppState } from '../store'

interface Row { q: Question; times: number; last: string; bank: string; open: boolean; note: string; retries: number }

function buildRows(s: AppState): Row[] {
  const m = new Map<string, { times: number; last: string; bank: string }>()
  for (const a of s.attempts) for (const id of a.wrongIds) {
    const cur = m.get(id)
    m.set(id, { times: (cur?.times ?? 0) + 1, last: a.date > (cur?.last ?? '') ? a.date : cur!.last, bank: a.bank })
  }
  const rows: Row[] = []
  for (const [id, v] of m) {
    const q = questionById(id)
    if (!q) continue
    const st = s.mistakes[id]
    const open = !(st?.status === 'resolved' && (st.resolvedAt ?? '') >= v.last.slice(0, 10))
    rows.push({ q, ...v, open, note: st?.note ?? '', retries: st?.retries ?? 0 })
  }
  return rows.sort((a, b) => Number(b.open) - Number(a.open) || b.last.localeCompare(a.last))
}

function patch(id: string, p: Partial<AppState['mistakes'][string]>) {
  setState((s) => ({ ...s, mistakes: { ...s.mistakes, [id]: { ...(s.mistakes[id] ?? { status: 'open' as const }), ...p } } }))
}

function MistakeCard({ r }: { r: Row }) {
  const [show, setShow] = useState(false)
  const [note, setNote] = useState(r.note)
  return (
    <div className="card" style={{ opacity: r.open ? 1 : 0.7 }}>
      <div className="spread">
        <div className="row tiny" style={{ gap: 6 }}>
          <span className="tag">{bankLabel(r.bank)}</span><span className="tag">{r.q.topic}</span>
          <span className="badge b-belum">salah {r.times}×</span>
          <span className="faint">terakhir {fmtDate(r.last.slice(0, 10))}</span>
          {r.retries > 0 && <span className="faint">· benar saat diulang {r.retries}×</span>}
        </div>
        {r.open
          ? <button className="sm" onClick={() => patch(r.q.id, { status: 'resolved', resolvedAt: todayISO(), note })}><CircleCheck size={14} /> Sudah paham</button>
          : <button className="sm ghost" onClick={() => patch(r.q.id, { status: 'open', resolvedAt: undefined })}><RotateCcw size={13} /> Buka lagi</button>}
      </div>
      {r.q.passage && <details className="small mt"><summary>Teks bacaan</summary><div style={{ whiteSpace: 'pre-wrap' }}>{r.q.passage}</div></details>}
      <p className="mt" style={{ whiteSpace: 'pre-wrap' }}>{r.q.prompt}</p>
      {show ? (
        <>
          <ol type="A" className="small">{r.q.options.map((o, i) => <li key={i} style={i === r.q.answer ? { fontWeight: 600, color: 'var(--good)' } : undefined}>{o}</li>)}</ol>
          <div className="explain">{r.q.explanation}</div>
        </>
      ) : <button className="sm ghost" onClick={() => setShow(true)}>Coba jawab dulu dalam kepala, lalu tampilkan kunci</button>}
      <label className="small mt" style={{ display: 'block' }}>Kenapa salah? (konsep, salah baca, hitungan, waktu)
        <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => note !== r.note && patch(r.q.id, { note })} />
      </label>
    </div>
  )
}

export default function MistakesPage() {
  const s = useStore((st) => st)
  const rows = useMemo(() => buildRows(s), [s])
  const [filter, setFilter] = useState<'open' | 'resolved' | 'all'>('open')
  const [run, setRun] = useState<{ qs: Question[]; started: string } | null>(null)
  const list = rows.filter((r) => filter === 'all' || (filter === 'open' ? r.open : !r.open))
  const open = rows.filter((r) => r.open)
  const topics = Object.entries(open.reduce<Record<string, number>>((a, r) => { a[r.q.topic] = (a[r.q.topic] ?? 0) + 1; return a }, {})).sort((a, b) => b[1] - a[1]).slice(0, 5)

  const exitRun = () => {
    if (run) {
      const attempt = [...getState().attempts].reverse().find((a) => a.bank === 'mistakes' && a.date >= run.started)
      if (attempt) {
        const right = run.qs.filter((q) => !attempt.wrongIds.includes(q.id)).map((q) => q.id)
        setState((st) => {
          const mistakes = { ...st.mistakes }
          for (const id of right) mistakes[id] = { ...mistakes[id], status: 'resolved', resolvedAt: todayISO(), retries: (mistakes[id]?.retries ?? 0) + 1 }
          return { ...st, mistakes }
        })
      }
    }
    setRun(null)
  }

  if (run) return <TryoutRunner questions={run.qs} bank="mistakes" title="Ulang soal yang pernah salah" timeLimitSec={0} mode="practice" onExit={exitRun} />

  return (
    <div>
      <PageHead id="mistakes" title="Mistake Notebook" sub="Setiap soal yang pernah salah di tryout, kuis, atau Question Bank terkumpul di sini. Ulangi, catat penyebabnya, lalu tandai paham. Soal yang benar saat diulang otomatis ditandai paham; jika salah lagi di tryout berikutnya, soal terbuka kembali.">
        <button className="primary" disabled={!open.length} onClick={() => setRun({ qs: shuffle(open.map((r) => r.q)).slice(0, 15).map(shuffleOptions), started: new Date().toISOString() })}><Play size={14} /> Ulang {Math.min(15, open.length)} soal</button>
      </PageHead>
      <div className="grid g4 mb">
        <Kpi label="Terbuka" value={open.length} />
        <Kpi label="Sudah paham" value={rows.length - open.length} />
        <Kpi label="Total pernah salah" value={rows.length} />
        <div className="kpi"><div className="l">Topik terbanyak</div><div className="s" style={{ marginTop: 6 }}>{topics.length ? topics.map(([t, n]) => <div key={t}>{t} <span className="num faint">({n})</span></div>) : '–'}</div></div>
      </div>
      <div className="row mb">
        <div className="seg">{(['open', 'resolved', 'all'] as const).map((f) => <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{f === 'open' ? 'Terbuka' : f === 'resolved' ? 'Sudah paham' : 'Semua'}</button>)}</div>
        <K k="latihan">soal latihan orisinal</K>
      </div>
      {list.length === 0 ? <Card><div className="empty">{rows.length ? 'Tidak ada soal di filter ini.' : 'Belum ada soal salah. Kerjakan tryout di Tryout atau Question Bank.'}</div></Card> : (
        <div className="stack">{list.slice(0, 100).map((r) => <MistakeCard key={r.q.id} r={r} />)}</div>
      )}
    </div>
  )
}
