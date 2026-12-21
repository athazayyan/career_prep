import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useStore } from '../store'
import { Acc, DraftBox, K } from './ui'
import { fmtTime } from './Tryout'

/* ---------- countdown timer (reusable) ---------- */
export function CountdownTimer({ seconds, label, onDone }: { seconds: number; label?: string; onDone?: () => void }) {
  const [left, setLeft] = useState(seconds)
  const [running, setRunning] = useState(false)
  const endRef = useRef(0)
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      const l = Math.max(0, (endRef.current - Date.now()) / 1000)
      setLeft(l)
      if (l <= 0) {
        setRunning(false)
        onDone?.()
        try {
          const ctx = new AudioContext()
          const o = ctx.createOscillator()
          o.connect(ctx.destination)
          o.frequency.value = 880
          o.start()
          setTimeout(() => { o.stop(); ctx.close() }, 300)
        } catch { /* no audio */ }
      }
    }, 250)
    return () => clearInterval(t)
  }, [running, onDone])
  return (
    <span className="row">
      {label && <span className="small muted">{label}</span>}
      <span className={`timer ${left < 15 && running ? 'low' : ''}`}>{fmtTime(left)}</span>
      {!running ? (
        <button className="sm" onClick={() => { endRef.current = Date.now() + left * 1000; setRunning(true) }}>{left === seconds ? 'Mulai' : 'Lanjut'}</button>
      ) : (
        <button className="sm" onClick={() => setRunning(false)}>Jeda</button>
      )}
      <button className="sm ghost" onClick={() => { setRunning(false); setLeft(seconds) }}>Reset</button>
    </span>
  )
}

/* ---------- interview practice ---------- */
export interface InterviewQ {
  id: string
  cat: string
  q: string
  tip: string
}

export function InterviewPractice({ prefix, items, intro }: { prefix: string; items: InterviewQ[]; intro?: ReactNode }) {
  const cats = [...new Set(items.map((i) => i.cat))]
  const [cat, setCat] = useState<string>('Semua')
  const [rand, setRand] = useState<InterviewQ | null>(null)
  const texts = useStore((s) => s.texts)
  const shown = items.filter((i) => cat === 'Semua' || i.cat === cat)
  const drafted = items.filter((i) => (texts[`${prefix}:${i.id}`] ?? '').trim().length > 40).length
  return (
    <div className="stack">
      {intro}
      <div className="spread">
        <div className="row">
          {['Semua', ...cats].map((c) => (
            <button key={c} className={`sm ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
        <div className="row small muted">
          <span>{drafted}/{items.length} jawaban sudah didraf</span>
          <button className="sm primary" onClick={() => setRand(shown[Math.floor(Math.random() * shown.length)])}>Simulasi acak</button>
        </div>
      </div>
      {rand && (
        <div className="card" style={{ borderColor: 'var(--accent)' }}>
          <div className="spread">
            <b>Simulasi: jawab lisan dalam 2 menit, lalu tulis poin perbaikannya.</b>
            <button className="sm ghost" onClick={() => setRand(null)}>Tutup</button>
          </div>
          <p style={{ fontSize: '1.05rem', marginTop: 8 }}>“{rand.q}”</p>
          <CountdownTimer seconds={120} label="Waktu bicara" />
          <p className="small muted mt">Tip: {rand.tip}</p>
        </div>
      )}
      {shown.map((i) => (
        <Acc key={i.id} title={<span>{i.q}</span>} right={<span className="tag">{i.cat}</span>}>
          <p className="small muted">Tips: {i.tip}</p>
          <DraftBox id={`${prefix}:${i.id}`} rows={5} placeholder="Draf jawaban (STAR: Situation, Task, Action, Result). Tulis poin, bukan naskah hafalan." showCount />
        </Acc>
      ))}
    </div>
  )
}

/* ---------- case study ---------- */
export interface CaseStudyDef {
  id: string
  title: string
  context: ReactNode
  tasks: string[]
  model: string[]
  minutes: number
}

export function CaseStudy({ c, prefix }: { c: CaseStudyDef; prefix: string }) {
  const [reveal, setReveal] = useState(false)
  const draft = useStore((s) => s.texts[`${prefix}:${c.id}`] ?? '')
  return (
    <Acc title={c.title} right={<K k="latihan">Simulasi buatan</K>}>
      <div className="callout mb">{c.context}</div>
      <b className="small">Tugas Anda:</b>
      <ol className="small">{c.tasks.map((t) => <li key={t}>{t}</li>)}</ol>
      <div className="row mb"><CountdownTimer seconds={c.minutes * 60} label="Timer analisis" /></div>
      <DraftBox id={`${prefix}:${c.id}`} rows={8} placeholder="Tulis analisis dan rekomendasi Anda di sini." showCount />
      <div className="row mt">
        <button className="sm" disabled={draft.trim().length < 80} onClick={() => setReveal(!reveal)}>
          {reveal ? 'Sembunyikan' : 'Bandingkan dengan poin model'} {draft.trim().length < 80 ? '(tulis ≥80 karakter dulu)' : ''}
        </button>
      </div>
      {reveal && (
        <div className="explain">
          <b>Poin yang idealnya muncul (bukan satu-satunya jawaban benar):</b>
          <ul>{c.model.map((m) => <li key={m}>{m}</li>)}</ul>
        </div>
      )}
    </Acc>
  )
}
