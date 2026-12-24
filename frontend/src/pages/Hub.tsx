import { useState } from 'react'
import { Art } from '../components/Art'
import { hubById, type HubId } from '../hubs'

/** One hub: a big heading, a row of filters, and one card per destination. */
function HubPage({ id }: { id: HubId }) {
  const hub = hubById(id)
  const [filter, setFilter] = useState('semua')
  const filters = [{ id: 'semua', label: 'Semua' }, ...hub.filters]
  const items = hub.items.filter((i) => filter === 'semua' || i.filter === filter)
  const [before, word, after] = hub.heading
  return <div className="hub">
    <header className="page-intro">
      <h1 className="display">{before}<span className="hl">{word}</span>{after}</h1>
      <p>{hub.intro}</p>
    </header>
    <div className="filters" role="group" aria-label={`Filter ${hub.label}`}>
      {filters.map((f) => <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>)}
    </div>
    <div className="hub-grid">
      {items.map((i) => <a key={i.path} className="hub-card" href={`#${i.path}`}>
        <span className={`cover tone-${i.tone}`}><Art name={i.art} /></span>
        <b>{i.title}</b>
        <span className="hub-card-desc">{i.desc}</span>
      </a>)}
    </div>
  </div>
}

export const ProgramHub = () => <HubPage id="program" />
export const BelajarHub = () => <HubPage id="belajar" />
export const RencanaHub = () => <HubPage id="rencana" />
