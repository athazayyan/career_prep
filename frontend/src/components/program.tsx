import { useState, type ReactNode } from 'react'
import { Sparkle, type LucideIcon } from 'lucide-react'
import { bankById, programById, type ProgramId, type ProgramTile } from '../data/programs'
import { useStore } from '../store'
import { AttemptHistory, ExamStart, PracticeBuilder } from './Tryout'
import { Card } from './ui'
import '../pages/programs.css'

/** A flat, colored tile with a label pill and one large icon: the catalog's "illustration". */
export function TileArt({ tile, tag, icon: Icon, small }: { tile: ProgramTile; tag: string; icon: LucideIcon; small?: boolean }) {
  return <div className={`tile-art tile-${tile} ${small ? 'tile-sm' : ''}`} aria-hidden="true">
    <span className="tile-pill">{tag}</span>
    <Sparkle className="tile-spark s1" size={small ? 14 : 20} />
    <Sparkle className="tile-spark s2" size={small ? 10 : 14} />
    <span className="tile-blob" />
    <Icon className="tile-icon" size={small ? 40 : 64} strokeWidth={1.4} />
  </div>
}

/** Page header shared by program pages: crumbs, big title with one highlighted word, and a short line. */
export function ProgramHero({ title, highlight, sub, aside }: { title: string; highlight: string; sub: ReactNode; aside?: ReactNode }) {
  const [before, after] = title.split(highlight)
  return <header className="program-hero">
    <div>
      <div className="crumbs"><a href="#/program">Program</a><span>›</span><span>{title}</span></div>
      <h1 className="display">{before}<span className="hl">{highlight}</span>{after}</h1>
      <p className="lead">{sub}</p>
    </div>
    {aside && <div className="program-hero-aside">{aside}</div>}
  </header>
}

/** Fact tiles in the hero: a small label and a value, colored like the catalog stats. */
export function FactTiles({ items }: { items: { label: string; value: ReactNode; tone?: 'purple' | 'yellow' | 'plain' }[] }) {
  return <div className="fact-tiles">{items.map((f) => <div key={f.label} className={`fact-tile ${f.tone ?? 'plain'}`}><span className="fact-label">{f.label}</span><span className="fact-value">{f.value}</span></div>)}</div>
}

/** Pick a package of a program, then run it as a Tryout (exam) or as Latihan soal (practice). */
export function PracticePackages({ program: id, only, initial, mode }: { program: ProgramId; only?: string[]; initial?: string; mode: 'exam' | 'practice' }) {
  const program = programById(id)
  const banks = (only ?? program.packages).map(bankById).filter((b) => !!b)
  const [bankId, setBankId] = useState(initial ?? banks[0].id)
  const attempts = useStore((s) => s.attempts)
  const bank = banks.find((b) => b.id === bankId) ?? banks[0]
  return <div className="stack">
    {banks.length > 1 && <div className="package-grid" role="group" aria-label="Paket soal">
      {banks.map((b) => {
        const n = attempts.filter((a) => a.bank === b.id).length
        const size = Math.min(b.count, b.pool.length)
        return <button key={b.id} type="button" className={`package ${b.id === bank.id ? 'on' : ''}`} aria-pressed={b.id === bank.id} onClick={() => setBankId(b.id)}>
          <b>{b.label}</b>
          <span className="package-meta">{mode === 'exam' ? `${size} soal · ±${Math.round((size * b.secPerQ) / 60)} menit` : `${b.pool.length} soal`}{n ? ` · ${n}× dikerjakan` : ''}</span>
        </button>
      })}
    </div>}
    {mode === 'exam'
      ? <ExamStart key={bank.id} pool={bank.pool} bank={bank.id} title={bank.label} count={bank.count} secPerQ={bank.secPerQ} />
      : <PracticeBuilder key={bank.id} pool={bank.pool} bank={bank.id} title={bank.label} />}
    {mode === 'exam' && <Card title={`Riwayat: ${bank.label}`}><AttemptHistory bank={bank.id} /></Card>}
  </div>
}
