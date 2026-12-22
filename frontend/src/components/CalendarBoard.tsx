import { useState } from 'react'
import { CalendarPlus, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { WEEKS } from '../data/roadmap'
import { addDays, daysBetween, fmtDate, parseISO, setState, todayISO, toggleCheck, useStore, type Task } from '../store'
import { agenda, dayBlocks, newTask, trackLabel, type AgendaItem } from '../today'
import { TaskDialog } from './TaskDialog'
import { Card } from './ui'
import './calendar-board.css'

const KIND_LABEL: Record<AgendaItem['kind'], string> = { target: 'Target', application: 'Tenggat lamaran', next: 'Aksi lamaran', task: 'Kegiatan', roadmap: 'Roadmap' }
const DOW = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const dateLabel = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const monthLabel = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' })

function downloadIcs(items: AgendaItem[]) {
  const escape = (text: string) => text.replace(/[\\;,]/g, (char) => '\\' + char).replace(/\r?\n/g, '\\n')
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ATHA Career Workspace//ID', 'CALSCALE:GREGORIAN']
  for (const item of items) {
    const start = item.date.replace(/-/g, '')
    const end = addDays(item.date, 1).replace(/-/g, '')
    lines.push('BEGIN:VEVENT', `UID:${escape(item.kind + '-' + item.id)}@atha-career`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${start}`, `DTEND;VALUE=DATE:${end}`, `SUMMARY:${escape(item.label)}`, `CATEGORIES:${KIND_LABEL[item.kind]}`)
    if (item.sub) lines.push(`DESCRIPTION:${escape(item.sub)}`)
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR', '')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }))
  link.download = `atha-kalender-${todayISO()}.ics`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 2000)
}

export function CalendarBoard({ initialDate, draftTitle, roadmap = false, onDraftClose }: {
  initialDate: string
  draftTitle?: string
  roadmap?: boolean
  onDraftClose?: (date: string) => void
}) {
  const state = useStore((s) => s)
  const today = todayISO()
  const [selected, setSelected] = useState(initialDate)
  const [task, setTask] = useState<Task | null>(() => draftTitle ? newTask(initialDate, draftTitle, 's2') : null)
  const [filter, setFilter] = useState('all')
  const month = selected.slice(0, 7)
  const first = month + '-01'
  const firstDow = (parseISO(first).getDay() + 6) % 7
  const gridStart = addDays(first, -firstDow)
  const lastDay = new Date(parseISO(first).getFullYear(), parseISO(first).getMonth() + 1, 0).getDate()
  const cells = Array.from({ length: Math.ceil((firstDow + lastDay) / 7) * 7 }, (_, index) => addDays(gridStart, index))
  const include = (item: AgendaItem) => filter === 'all'
    || (filter === 'deadlines' ? item.kind === 'target' || item.kind === 'application' || item.kind === 'next' : item.kind === filter)
  const byDate = new Map<string, AgendaItem[]>()
  for (const item of agenda(state, cells[0], cells[cells.length - 1]).filter(include)) {
    const items = byDate.get(item.date) ?? []
    items.push(item)
    byDate.set(item.date, items)
  }
  const taskById = new Map(state.tasks.map((item) => [item.id, item]))
  const week = WEEKS[Math.floor(daysBetween(state.settings.roadmapStart, selected) / 7)]
  const blocks = week ? dayBlocks(state, selected) : []
  const weekDone = week?.targets.filter((target) => state.checks[`rm-w${week.n}:${target.id}`]).length ?? 0
  const showRoadmap = !!week && (filter === 'all' || filter === 'roadmap')
  const selectedItems = (byDate.get(selected) ?? []).filter((item) => !showRoadmap || item.kind !== 'roadmap')

  function shiftMonth(change: number) {
    const date = parseISO(first)
    date.setMonth(date.getMonth() + change)
    setSelected(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`)
  }

  function closeTask(saved?: Task) {
    setTask(null)
    if (saved) {
      setSelected(saved.date)
      if (filter !== 'all' && filter !== 'task') setFilter('all')
    }
    onDraftClose?.(saved?.date ?? selected)
  }

  return <div className="calendar-board">
    <div className="calendar-toolbar">
      <select aria-label="Filter agenda" value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="all">Semua agenda</option><option value="task">Kegiatan</option><option value="roadmap">Roadmap</option><option value="deadlines">Target dan tenggat</option>
      </select>
      <div className="row">
        <button type="button" className="ghost" onClick={() => downloadIcs(agenda(state, today, addDays(today, 730)).filter(include))}><CalendarPlus size={16} /> Ekspor .ics</button>
        <button type="button" className="primary" onClick={() => setTask(newTask(selected))}><Plus size={17} /> Tambah kegiatan</button>
      </div>
    </div>

    <div className="calendar-layout">
      <Card className="month-card" title={<h2>{monthLabel.format(parseISO(first))}</h2>} right={
        <div className="row">
          <button type="button" className="icon-btn" onClick={() => shiftMonth(-1)} aria-label="Bulan sebelumnya"><ChevronLeft size={18} /></button>
          <button type="button" className="sm ghost" onClick={() => setSelected(today)}>Hari ini</button>
          <button type="button" className="icon-btn" onClick={() => shiftMonth(1)} aria-label="Bulan berikutnya"><ChevronRight size={18} /></button>
        </div>
      }>
        <div className="month-grid" role="group" aria-label="Pilih tanggal">
          {DOW.map((day) => <span className="month-day-label" key={day}>{day}</span>)}
          {cells.map((date) => {
            const items = byDate.get(date) ?? []
            return <button type="button" key={date} className="month-day" data-other={date.slice(0, 7) !== month}
              aria-label={dateLabel.format(parseISO(date)) + (items.length ? `, ${items.length} agenda` : '')}
              aria-pressed={date === selected} aria-current={date === today ? 'date' : undefined}
              onClick={() => setSelected(date)}>
              <time dateTime={date}>{Number(date.slice(8))}</time>
              <span className="month-day-items" aria-hidden="true">{items.slice(0, 2).map((item) => <span key={item.kind + item.id} style={{ borderColor: item.color }} title={item.label}>{item.label}</span>)}
                {items.length > 2 && <small>+{items.length - 2}</small>}
              </span>
            </button>
          })}
        </div>
      </Card>

      <section className="card selected-agenda" aria-label="Agenda tanggal terpilih">
        <h2><time dateTime={selected}>{dateLabel.format(parseISO(selected))}</time></h2>
        {selectedItems.length === 0 && filter !== 'roadmap' && <p className="small muted">Belum ada kegiatan atau tenggat pada tanggal ini.</p>}
        <ul className="calendar-entries">
          {selectedItems.map((item) => {
            const entry = item.kind === 'task' ? taskById.get(item.id) : undefined
            return <li key={item.kind + item.id}>
              {entry && <input type="checkbox" checked={entry.done} aria-label={`Selesaikan ${entry.title}`} onChange={(e) => {
                const done = e.target.checked
                setState((s) => ({ ...s, tasks: s.tasks.map((t) => t.id === entry.id ? { ...t, done } : t) }))
              }} />}
              <div className="calendar-entry-text">
                {entry ? <button type="button" className="calendar-entry-title" onClick={() => setTask(entry)}>{entry.title}</button>
                  : <a className="calendar-entry-title" href={`#${item.route}`}>{item.label}</a>}
                <small>{KIND_LABEL[item.kind]}{item.sub && ` · ${item.sub}`}</small>
                {entry?.note && <p className="tiny muted">{entry.note}</p>}
              </div>
            </li>
          })}
        </ul>

        {showRoadmap && <details className="calendar-week-plan" key={selected} open={roadmap ? true : undefined}>
          <summary><b>Minggu {week.n} · {week.theme}</b><small>{weekDone}/{week.targets.length} target selesai</small></summary>
          <ul className="calendar-entries">
            {week.targets.map((target) => {
              const key = `rm-w${week.n}:${target.id}`
              return <li key={key}>
                <input type="checkbox" checked={!!state.checks[key]} aria-label={target.label} onChange={() => toggleCheck(key)} />
                <div className="calendar-entry-text">{target.route ? <a href={`#${target.route}`}>{target.label}</a> : target.label}<small>{trackLabel(target.track)}</small></div>
                <button type="button" className="icon-btn" title="Jadwalkan target" aria-label={`Jadwalkan ${target.label}`} onClick={() => setTask(newTask(selected, target.label, target.track))}><Plus size={16} /></button>
              </li>
            })}
          </ul>
          <h3>Blok belajar yang disarankan</h3>
          {!blocks.length && <p className="small muted">Hari istirahat.</p>}
          <ul className="calendar-entries">
            {blocks.map((block) => <li key={block.key}>
              <div className="calendar-entry-text"><a href={`#${block.route}`}>{block.what}</a><small>{trackLabel(block.track)} · {block.min} menit</small></div>
              <button type="button" className="icon-btn" title="Jadwalkan blok belajar" aria-label={`Jadwalkan ${block.what}`} onClick={() => setTask(newTask(selected, block.what, block.track, block.min))}><Plus size={16} /></button>
            </li>)}
          </ul>
        </details>}
      </section>
    </div>

    {!roadmap && <details className="calendar-upcoming"><summary>Agenda 12 bulan ke depan</summary>
      <ul className="calendar-entries">
        {agenda(state, today, addDays(today, 365)).filter(include).map((item) => <li key={item.kind + item.id}>
          <time dateTime={item.date}>{fmtDate(item.date)}</time>
          <div className="calendar-entry-text">
            <button type="button" className="calendar-entry-title" onClick={() => setSelected(item.date)}>{item.label}</button>
            <small>{KIND_LABEL[item.kind]}{item.sub && ` · ${item.sub}`}</small>
          </div>
        </li>)}
      </ul>
    </details>}
    {task && <TaskDialog key={task.id} initial={task} onClose={closeTask} />}
  </div>
}
