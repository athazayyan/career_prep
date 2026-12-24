import { useState, type ReactNode } from 'react'
import { ArrowRight, Briefcase, GraduationCap, Landmark, PiggyBank, RadioTower, ShieldCheck, Sparkle, type LucideIcon } from 'lucide-react'
import { bankById, programById, programQuestionCount, type Program, type ProgramId, type ProgramTile } from '../data/programs'
import { useStore } from '../store'
import { AttemptHistory, TryoutBuilder } from './Tryout'
import { Card } from './ui'

const PROGRAM_ICONS: Record<ProgramId, LucideIcon> = {
  bi: Landmark, ojk: ShieldCheck, lps: PiggyBank, telkom: RadioTower, s2: GraduationCap, industry: Briefcase,
}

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

export function ProgramCard({ program }: { program: Program }) {
  const attempts = useStore((s) => s.attempts)
  const done = attempts.filter((a) => program.packages.includes(a.bank)).length
  return <article className="program-card">
    <TileArt tile={program.tile} tag={program.tag} icon={PROGRAM_ICONS[program.id]} />
    <div className="program-card-body">
      <h3>{program.name}</h3>
      <p>{program.tagline}</p>
      <div className="program-meta"><span>{programQuestionCount(program)} soal</span><span>{program.packages.length} paket tryout</span>{done > 0 && <span>{done}× dikerjakan</span>}</div>
    </div>
    <a className="btn primary block" href={`#${program.route}`} aria-label={`Buka ${program.name}`}>Buka program <ArrowRight size={16} /></a>
  </article>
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

/** Pick a tryout package of a program, then run it with the shared builder. */
export function PracticePackages({ program: id, only, initial }: { program: ProgramId; only?: string[]; initial?: string }) {
  const program = programById(id)
  const banks = (only ?? program.packages).map(bankById).filter((b) => !!b)
  const [bankId, setBankId] = useState(initial ?? banks[0].id)
  const attempts = useStore((s) => s.attempts)
  const bank = banks.find((b) => b.id === bankId) ?? banks[0]
  return <div className="stack">
    <div className="package-grid" role="group" aria-label="Paket tryout">
      {banks.map((b, i) => {
        const n = attempts.filter((a) => a.bank === b.id).length
        return <button key={b.id} type="button" className={`package ${b.id === bank.id ? 'on' : ''}`} aria-pressed={b.id === bank.id} onClick={() => setBankId(b.id)}>
          <span className="package-k">{only ? `Paket ${i + 1}` : i === 0 ? 'Simulasi' : `Paket ${String.fromCharCode(64 + i)}`}</span>
          <b>{b.label}</b>
          <span className="package-meta">{Math.min(b.count, b.pool.length)} soal · ±{Math.round((Math.min(b.count, b.pool.length) * b.secPerQ) / 60)} menit · bank {b.pool.length}{n ? ` · ${n}× selesai` : ''}</span>
        </button>
      })}
    </div>
    <TryoutBuilder key={bank.id} pool={bank.pool} bank={bank.id} title={bank.label} defaultCount={bank.count} secPerQ={bank.secPerQ} />
    <Card title={`Riwayat: ${bank.label}`}><AttemptHistory bank={bank.id} /></Card>
  </div>
}
