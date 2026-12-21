import { AlertTriangle, ArrowRight, CircleAlert, Info, Play } from 'lucide-react'
import { Card, K, Progress } from '../components/ui'
import { Kpi } from '../components/workspace'
import { StackedBars } from '../components/Charts'
import { addDays, daysBetween, fmtDate, navigate, todayISO, TRACKS, useStore } from '../store'
import { latestIelts } from '../progress'
import { allReadiness, topGains } from '../readiness'
import { PATHWAYS, pathwayById } from '../data/pathways'
import { agenda, attention, currentWeek, DAYS, dayBlocks, daysSinceExport, minutesIn, recommendations, weekRange, weeklyGoalHours } from '../today'
import { useSync } from '../sync'
import { timer } from '../timer'

function greeting() {
  const h = new Date().getHours()
  return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'
}

const LEVEL_ICON = { bad: CircleAlert, warn: AlertTriangle, info: Info }

export default function Overview() {
  const s = useStore((st) => st)
  const sync = useSync()
  const today = todayISO()
  const [mon, sun] = weekRange(today)
  const week = currentWeek(s.settings.roadmapStart)
  const weekMin = minutesIn(s, mon, sun)
  const todayMin = minutesIn(s, today, today)
  const goal = weeklyGoalHours(s.settings.hoursMode)
  const ielts = latestIelts(s)
  const ready = allReadiness(s)
  const prioSorted = [...PATHWAYS].sort((a, b) => s.settings.priorities[a.id].localeCompare(s.settings.priorities[b.id]))
  const top = ready.find((r) => r.id === prioSorted[0].id)!
  const blocks = dayBlocks(s, today)
  const recs = recommendations(s, today).slice(0, 3)
  const upcoming = agenda(s, today, addDays(today, 180)).filter((a) => a.kind !== 'roadmap' && !(a.kind === 'task' && a.sub === 'selesai')).slice(0, 7)
  const needs = attention(s, today)
  const exportAge = daysSinceExport()
  if (sync.mode === 'local' && (exportAge == null || exportAge > 14)) needs.unshift({ text: exportAge == null ? 'Data hanya di browser ini dan belum pernah diekspor' : `Ekspor terakhir ${exportAge} hari lalu (mode lokal)`, route: '/settings/backup', level: 'warn' })
  if (sync.mode === 'offline' && sync.pending) needs.unshift({ text: `${sync.pending} perubahan menunggu sinkron ke server`, route: '/settings/backup', level: 'info' })

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(mon, i)
    const values: Record<string, number> = {}
    s.sessions.filter((x) => x.date === d).forEach((x) => { values[x.track] = (values[x.track] ?? 0) + x.minutes / 60 })
    return { label: DAYS[(i + 1) % 7].slice(0, 3), values }
  })
  const labels = Object.fromEntries(TRACKS.map((t) => [t.id, t.label]))
  const doneToday = s.tasks.filter((t) => t.date === today && t.done).length

  return (
    <div>
      <div className="page-head">
        <h1>{greeting()}, {s.settings.profile.shortName || 'Atha'}</h1>
        <p>{DAYS[new Date().getDay()]}, {fmtDate(today)} · {week < 1 ? `Roadmap mulai ${fmtDate(s.settings.roadmapStart)}` : week > 12 ? 'Roadmap 90 hari selesai' : `Roadmap minggu ${week}/12`} · mode {s.settings.hoursMode} jam/hari</p>
      </div>

      <div className="grid g4 mb">
        <Kpi label="Jam belajar minggu ini" value={(weekMin / 60).toFixed(1)} unit="jam" sub={`Hari ini ${todayMin} menit`} href="/analytics" />
        <Kpi label="Target mingguan" value={Math.round((weekMin / 60 / goal) * 100)} unit="%" sub={`dari ${goal} jam (mode ${s.settings.hoursMode} jam/hari)`} href="/review">
          <Progress value={(weekMin / 60 / goal) * 100} />
        </Kpi>
        <Kpi label="IELTS" value={ielts ?? '–'} unit={`/ ${s.settings.ieltsTarget}`} sub={ielts ? 'skor lengkap terakhir' : 'belum ada skor lengkap'} href="/ielts?tab=skor" />
        <Kpi label={`Readiness · ${prioSorted[0].short}`} value={Math.round(top.value * 100)} unit="%" sub={`Prioritas ${s.settings.priorities[top.id]}: ${pathwayById(top.id).name}`} href="/readiness">
          <Progress value={top.value * 100} color={pathwayById(top.id).color} />
        </Kpi>
      </div>

      <div className="grid g-main">
        <Card title="Fokus hari ini" right={<div className="row"><button className="sm" onClick={() => navigate('/today')}>Buka My Day</button></div>}>
          {blocks.length === 0 ? <p className="small muted">Hari Minggu: istirahat. Jika ingin, 15 menit flashcard ringan.</p> : (
            <ul className="timeline">
              {blocks.slice(0, 4).map((b) => (
                <li key={b.key} className={s.checks[b.key] ? 'done' : ''}>
                  <span className="t">{b.start}–{b.end}</span>
                  <span className="dot" style={{ ['--c' as string]: `var(--t-${b.track})`, marginTop: 6 }} />
                  <span className="what"><b>{b.what}</b><span>{labels[b.track]} · {b.min} menit</span></span>
                  <button className="sm ghost" title="Mulai sesi fokus untuk blok ini" onClick={() => { timer.setTrack(b.track); timer.setLabel(b.what); timer.start(); navigate('/today') }}><Play size={13} /></button>
                </li>
              ))}
            </ul>
          )}
          {recs.length > 0 && (
            <>
              <div className="section-title" style={{ marginTop: 16 }}>Langkah berikutnya <K k="rekomendasi">aturan otomatis</K></div>
              {recs.map((r) => (
                <a key={r.text} href={`#${r.route}`} className="link-row small">
                  <span style={{ flex: 1 }}><b>{r.text}</b><span className="tiny faint" style={{ display: 'block' }}>{r.why}</span></span>
                  <ArrowRight size={14} />
                </a>
              ))}
            </>
          )}
          <p className="tiny faint mt">{doneToday} tugas planner selesai hari ini.</p>
        </Card>

        <Card title="Tenggat & agenda terdekat" right={<a className="small" href="#/calendar">Kalender →</a>}>
          {upcoming.length === 0 ? <p className="small faint">Tidak ada agenda 6 bulan ke depan. Tambahkan target di Settings → Goals atau tenggat di Application Tracker.</p> : (
            <div>
              {upcoming.map((a, i) => {
                const d = daysBetween(today, a.date)
                return (
                  <a key={i} href={`#${a.route}`} className="link-row small">
                    <span className="dot" style={{ ['--c' as string]: a.color }} />
                    <span style={{ flex: 1, minWidth: 0 }}>{a.label}{a.sub && a.kind === 'target' && <> <K k={a.sub === 'pribadi' ? 'rekomendasi' : a.sub as 'resmi' | 'perkiraan'}>{a.sub}</K></>}</span>
                    <span className="num faint" style={{ whiteSpace: 'nowrap' }}>{d === 0 ? 'hari ini' : `${d} hr`}</span>
                  </a>
                )
              })}
            </div>
          )}
        </Card>
      </div>

      <div className="section-title">Career pathways</div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
        {prioSorted.map((p) => {
          const r = ready.find((x) => x.id === p.id)!
          const g = topGains(r, 1)[0]
          return (
            <a key={p.id} href={`#${p.route}`} className="card path-card" style={{ ['--c' as string]: p.color }}>
              <div className="spread"><b>{p.name}</b><span className="prio-badge">{s.settings.priorities[p.id]}</span></div>
              <div className="row mt" style={{ gap: 8, flexWrap: 'nowrap' }}><span style={{ flex: 1 }}><Progress value={r.value * 100} color={p.color} /></span><span className="num small">{Math.round(r.value * 100)}%</span></div>
              <p className="tiny faint" style={{ margin: '8px 0 0' }}>{g ? `Naikkan: ${g.label}` : 'Semua komponen penuh'}</p>
            </a>
          )
        })}
      </div>

      <div className="grid g-main mt" style={{ marginTop: 16 }}>
        <Card title="Jam belajar minggu ini" right={<span className="small faint">{fmtDate(mon)} – {fmtDate(sun)}</span>}>
          {weekMin > 0 ? <StackedBars data={days} keys={TRACKS.map((t) => t.id)} labels={labels} yFmt={(v) => `${+v.toFixed(1)} j`} height={200} /> : <div className="empty">Belum ada sesi minggu ini. Mulai timer dari My Day atau topbar.</div>}
        </Card>
        <Card title="Perlu perhatian">
          {needs.length === 0 ? <p className="small faint">Tidak ada yang mendesak.</p> : (
            <div>
              {needs.map((n, i) => {
                const Icon = LEVEL_ICON[n.level]
                return (
                  <a key={i} href={`#${n.route}`} className="link-row small">
                    <Icon size={15} color={n.level === 'bad' ? 'var(--bad)' : n.level === 'warn' ? 'var(--warn)' : 'var(--text-3)'} />
                    <span style={{ flex: 1 }}>{n.text}</span><ArrowRight size={14} />
                  </a>
                )
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
