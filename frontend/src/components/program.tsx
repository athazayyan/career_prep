import type { ReactNode } from 'react'
import { Sparkle, type LucideIcon } from 'lucide-react'
import type { ProgramTile } from '../data/programs'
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
