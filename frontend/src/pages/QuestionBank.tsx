import { useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import { Card, K, PageHead } from '../components/ui'
import { TryoutRunner } from '../components/Tryout'
import { ALL_PRACTICE, BANKS } from '../data/banks'
import { shuffle, shuffleOptions } from '../data/shuffle'
import type { Question } from '../data/types'
import { useStore } from '../store'

const BANK_OF = new Map<string, string>()
for (const b of BANKS) for (const q of b.pool) if (!BANK_OF.has(q.id) || b.pool.length < (BANKS.find((x) => x.id === BANK_OF.get(q.id))?.pool.length ?? 1e9)) BANK_OF.set(q.id, b.id)
const SOURCES = BANKS.filter((b) => !['bi', 'ojk'].includes(b.id)) // mixed BI/OJK pools only repeat the specific banks

function QRow({ q, wrong }: { q: Question; wrong: number }) {
  const [open, setOpen] = useState(false)
  return (
    <details className="acc" onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span className="small">{q.prompt.length > 160 ? q.prompt.slice(0, 160) + '…' : q.prompt}</span>
          <span className="row tiny faint" style={{ marginTop: 4, gap: 6 }}>
            <span className="tag">{q.topic}</span>
            <span className={`badge ${q.difficulty === 'easy' ? 'b-resmi' : q.difficulty === 'medium' ? 'b-perkiraan' : 'b-tinggi'}`}>{q.difficulty}</span>
            {wrong > 0 && <span className="badge b-belum">salah {wrong}×</span>}
          </span>
        </span>
      </summary>
      {open && (
        <div className="acc-body small">
          {q.passage && <div className="callout" style={{ whiteSpace: 'pre-wrap', marginBottom: 8 }}>{q.passage}</div>}
          <p style={{ whiteSpace: 'pre-wrap' }}>{q.prompt}</p>
          <ol type="A">{q.options.map((o, i) => <li key={i} style={i === q.answer ? { fontWeight: 600, color: 'var(--good)' } : undefined}>{o}</li>)}</ol>
          <div className="explain">{q.explanation}</div>
        </div>
      )}
    </details>
  )
}

export default function QuestionBankPage() {
  const attempts = useStore((s) => s.attempts)
  const [bank, setBank] = useState('all')
  const [topic, setTopic] = useState('all')
  const [diff, setDiff] = useState('all')
  const [q, setQ] = useState('')
  const [onlyWrong, setOnlyWrong] = useState(false)
  const [run, setRun] = useState<Question[] | null>(null)
  const wrongCount = useMemo(() => {
    const m = new Map<string, number>()
    for (const a of attempts) for (const id of a.wrongIds) m.set(id, (m.get(id) ?? 0) + 1)
    return m
  }, [attempts])
  const inBank = bank === 'all' ? ALL_PRACTICE : (BANKS.find((b) => b.id === bank)?.pool ?? [])
  const topics = [...new Set(inBank.map((x) => x.topic))].sort()
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const list = inBank.filter((x) => (topic === 'all' || x.topic === topic) && (diff === 'all' || x.difficulty === diff) && (!onlyWrong || wrongCount.has(x.id))
    && words.every((w) => `${x.prompt} ${x.topic} ${x.options.join(' ')}`.toLowerCase().includes(w)))

  if (run) return <TryoutRunner questions={run} bank="questions" title="Latihan dari Question Bank" timeLimitSec={0} mode="practice" onExit={() => setRun(null)} />

  return (
    <div>
      <PageHead id="questions" title="Question Bank" sub={<>Telusuri {ALL_PRACTICE.length} soal latihan orisinal dari semua bank, lengkap dengan kunci dan pembahasan. <K k="latihan">bukan soal asli atau bocoran</K></>} />
      <Card className="mb">
        <div className="row">
          <input placeholder="Cari kata di soal…" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: '1 1 220px' }} />
          <select value={bank} onChange={(e) => { setBank(e.target.value); setTopic('all') }} aria-label="Bank">
            <option value="all">Semua bank</option>{SOURCES.map((b) => <option key={b.id} value={b.id}>{b.label} ({b.pool.length})</option>)}
          </select>
          <select value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Topik"><option value="all">Semua topik</option>{topics.map((t) => <option key={t} value={t}>{t}</option>)}</select>
          <select value={diff} onChange={(e) => setDiff(e.target.value)} aria-label="Tingkat"><option value="all">Semua tingkat</option><option value="easy">easy</option><option value="medium">medium</option><option value="hard">hard</option></select>
          <label className="small row" style={{ gap: 6 }}><input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} /> Pernah salah</label>
        </div>
        <div className="spread mt">
          <span className="small faint">{list.length} soal cocok</span>
          <button className="primary sm" disabled={!list.length} onClick={() => setRun(shuffle(list).slice(0, 20).map(shuffleOptions))}><Play size={13} /> Latih {Math.min(20, list.length)} soal acak (mode latihan)</button>
        </div>
      </Card>
      <div>
        {list.slice(0, 200).map((x) => <QRow key={x.id} q={x} wrong={wrongCount.get(x.id) ?? 0} />)}
        {list.length > 200 && <p className="small faint mt">Menampilkan 200 pertama. Persempit filter untuk melihat lainnya.</p>}
        {list.length === 0 && <div className="empty">Tidak ada soal yang cocok.</div>}
      </div>
    </div>
  )
}
