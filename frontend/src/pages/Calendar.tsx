import { useState } from 'react'
import { CalendarPlus, ChevronLeft, ChevronRight } from 'lucide-react'
import { Card, PageHead } from '../components/ui'
import { addDays, daysBetween, fmtDate, parseISO, todayISO, useStore } from '../store'
import { agenda, type AgendaItem } from '../today'

const KIND_LABEL: Record<AgendaItem['kind'], string> = { target: 'Target', application: 'Tenggat lamaran', next: 'Aksi lamaran', task: 'Tugas', roadmap: 'Roadmap' }
const DOW = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

function downloadIcs(items: AgendaItem[]) {
  const esc = (t: string) => t.replace(/[\;,]/g, (m) => `\\${m}`).replace(/\n/g, '\\n')
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ATHA Career Workspace//ID', 'CALSCALE:GREGORIAN']
  items.forEach((it, i) => {
    const d = it.date.replace(/-/g, '')
    const next = addDays(it.date, 1).replace(/-/g, '')
    lines.push('BEGIN:VEVENT', `UID:${d}-${i}-${it.kind}@atha-career`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next}`, `SUMMARY:${esc(it.label)}`, `CATEGORIES:${KIND_LABEL[it.kind]}`, 'END:VEVENT')
  })
  lines.push('END:VCALENDAR')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }))
  a.download = `atha-deadlines-${todayISO()}.ics`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

export default function CalendarPage() {
  const s = useStore((st) => st)
  const today = todayISO()
  const [month, setMonth] = useState(today.slice(0, 7))
  const [kinds, setKinds] = useState<AgendaItem['kind'][]>(['target', 'application', 'next', 'task', 'roadmap'])
  const first = `${month}-01`
  const firstDow = (parseISO(first).getDay() + 6) % 7
  const gridStart = addDays(first, -firstDow)
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i))
  const items = agenda(s, cells[0], cells[41]).filter((x) => kinds.includes(x.kind))
  const upcoming = agenda(s, today, addDays(today, 365)).filter((x) => kinds.includes(x.kind) && x.kind !== 'roadmap')
  const shift = (n: number) => { const d = parseISO(first); d.setMonth(d.getMonth() + n); setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`) }
  const label = parseISO(first).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

  return (
    <div>
      <PageHead id="calendar" title="Important Deadlines" sub="Kalender gabungan: target pribadi dan perkiraan, tenggat dan aksi lamaran, tugas planner, serta awal minggu roadmap. Tanggal perkiraan tetap berlabel perkiraan sampai ada pengumuman resmi.">
        <button className="sm" onClick={() => downloadIcs(agenda(s, today, addDays(today, 730)).filter((x) => x.kind !== 'task' && x.kind !== 'roadmap'))} title="Unduh target & tenggat lamaran untuk Google Calendar / Apple Calendar"><CalendarPlus size={14} /> Ekspor .ics</button>
      </PageHead>

      <div className="row mb">
        {(Object.keys(KIND_LABEL) as AgendaItem['kind'][]).map((k) => (
          <button key={k} className={`sm ${kinds.includes(k) ? 'on' : ''}`} onClick={() => setKinds(kinds.includes(k) ? kinds.filter((x) => x !== k) : [...kinds, k])}>{KIND_LABEL[k]}</button>
        ))}
        <span style={{ flex: 1 }} />
        <a className="small" href="#/settings/goals">Edit target →</a>
      </div>

      <Card title={<h2 style={{ textTransform: 'capitalize' }}>{label}</h2>} right={
        <div className="row">
          <button className="icon-btn" onClick={() => shift(-1)} aria-label="Bulan sebelumnya"><ChevronLeft size={16} /></button>
          <button className="sm ghost" onClick={() => setMonth(today.slice(0, 7))}>Hari ini</button>
          <button className="icon-btn" onClick={() => shift(1)} aria-label="Bulan berikutnya"><ChevronRight size={16} /></button>
        </div>
      }>
        <div className="cal">
          {DOW.map((d) => <div key={d} className="dow">{d}</div>)}
          {cells.map((d) => {
            const ev = items.filter((x) => x.date === d)
            return (
              <div key={d} className={`${d === today ? 'today' : ''} ${d.slice(0, 7) !== month ? 'other' : ''}`}>
                <span className="d">{Number(d.slice(8))}</span>
                {ev.slice(0, 3).map((e, i) => <a key={i} href={`#${e.route}`} className="ev" style={{ ['--c' as string]: e.color, color: 'var(--text)' }} title={`${KIND_LABEL[e.kind]}: ${e.label}`}>{e.label}</a>)}
                {ev.length > 3 && <span className="tiny faint">+{ev.length - 3} lagi</span>}
              </div>
            )
          })}
        </div>
      </Card>

      <Card title="12 bulan ke depan" className="mt">
        {upcoming.length === 0 ? <div className="empty">Tidak ada agenda.</div> : (
          <table className="small">
            <thead><tr><th>Tanggal</th><th>Agenda</th><th>Jenis</th><th className="num">Sisa</th></tr></thead>
            <tbody>{upcoming.map((e, i) => (
              <tr key={i}><td className="num" style={{ whiteSpace: 'nowrap' }}>{fmtDate(e.date)}</td><td><span className="dot" style={{ ['--c' as string]: e.color, marginRight: 8 }} /><a href={`#${e.route}`}>{e.label}</a></td><td className="faint">{KIND_LABEL[e.kind]}{e.kind === 'target' && e.sub ? ` · ${e.sub}` : ''}</td><td className="num">{daysBetween(today, e.date)} hr</td></tr>
            ))}</tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
