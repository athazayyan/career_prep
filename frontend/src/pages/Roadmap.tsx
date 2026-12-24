import { useState } from 'react'
import { CalendarBoard } from '../components/CalendarBoard'
import { calendarDate } from '../today'
import { Card, Checklist, K, PageHead, Progress, Tabs, toast, useTab } from '../components/ui'
import { ALLOC, WEEKS, type Week } from '../data/roadmap'
import { addDays, daysBetween, fmtDate, setState, todayISO, TRACKS, useRoute, useStore, type AppState, type WeekEval } from '../store'

export function currentWeek(start: string): number {
  return Math.floor(daysBetween(start, todayISO()) / 7) + 1
}

const trackLabel = (t: string) => TRACKS.find((x) => x.id === t)?.label ?? t

export function weekProgress(checks: AppState['checks'], w: Week) {
  const done = w.targets.filter((t) => checks[`rm-w${w.n}:${t.id}`]).length
  return { done, total: w.targets.length }
}

export function WeekCard({ w, start, current }: { w: Week; start: string; current: boolean }) {
  const ws = addDays(start, (w.n - 1) * 7)
  return (
    <Card
      title={<span>Minggu {w.n}: {w.theme}</span>}
      right={<span className="small muted">{fmtDate(ws)} to {fmtDate(addDays(ws, 6))} {current && <span className="badge b-rekomendasi">minggu ini</span>}</span>}
    >
      {w.note && <div className="callout warn small mb">{w.note}</div>}
      <Checklist
        prefix={`rm-w${w.n}`}
        items={w.targets.map((t) => ({
          id: t.id,
          label: <span><span className="tag">{trackLabel(t.track)}</span> {t.label}</span>,
          hint: t.route ? <a href={`#${t.route}`}>Buka halaman terkait →</a> : undefined,
        }))}
      />
    </Card>
  )
}

export function HoursThisWeek({ start, week, mode }: { start: string; week: number; mode: 2 | 4 | 6 }) {
  const sessions = useStore((s) => s.sessions)
  const ws = addDays(start, (week - 1) * 7)
  const we = addDays(ws, 6)
  const inWeek = sessions.filter((x) => x.date >= ws && x.date <= we)
  const byTrack = (t: string) => inWeek.filter((x) => (t === 'bi' ? x.track === 'bi' || x.track === 'ojk' : x.track === t)).reduce((a, b) => a + b.minutes, 0) / 60
  return (
    <table>
      <thead><tr><th>Track</th><th>Target jam/minggu</th><th>Tercatat</th><th style={{ width: '35%' }}>Progres</th></tr></thead>
      <tbody>
        {ALLOC[mode].map((a) => {
          const h = byTrack(a.track)
          return (
            <tr key={a.track}>
              <td>{a.label}</td><td className="num">{a.hours}</td><td className="num">{h.toFixed(1)}</td>
              <td><Progress value={(h / a.hours) * 100} /></td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export function WeeklyEval({ week }: { week: number }) {
  const saved = useStore((s) => s.weekly[`w${week}`])
  const [f, setF] = useState<WeekEval>(saved ?? {})
  const [forWeek, setForWeek] = useState(week)
  if (forWeek !== week) { setForWeek(week); setF(saved ?? {}) }
  const save = () => {
    setState((s) => ({ ...s, weekly: { ...s.weekly, [`w${week}`]: { ...f, savedAt: new Date().toISOString() } } }))
    toast(`Evaluasi minggu ${week} tersimpan`)
  }
  return (
    <div className="stack">
      <div className="grid g2">
        <label className="small">Jam belajar efektif minggu ini
          <input type="number" min={0} step={0.5} value={f.hours ?? ''} onChange={(e) => setF({ ...f, hours: e.target.value === '' ? undefined : Number(e.target.value) })} />
        </label>
        <label className="small">Energi / kesehatan (1–5)
          <select value={f.energy ?? ''} onChange={(e) => setF({ ...f, energy: e.target.value ? Number(e.target.value) : undefined })}>
            <option value="">-</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </div>
      <label className="small">Apa yang berhasil? (target tercapai, skor naik)<textarea rows={3} value={f.wins ?? ''} onChange={(e) => setF({ ...f, wins: e.target.value })} /></label>
      <label className="small">Apa yang menghambat?<textarea rows={3} value={f.blockers ?? ''} onChange={(e) => setF({ ...f, blockers: e.target.value })} /></label>
      <label className="small">Penyesuaian minggu depan (mode jam, prioritas, target yang dipindah)<textarea rows={3} value={f.adjust ?? ''} onChange={(e) => setF({ ...f, adjust: e.target.value })} /></label>
      <div className="row"><button className="primary" onClick={save}>Simpan evaluasi</button>{saved?.savedAt && <span className="small muted">Terakhir disimpan {fmtDate(saved.savedAt.slice(0, 10))}</span>}</div>
    </div>
  )
}

export default function RoadmapPage() {
  const [tab, setTab] = useTab<'minggu' | 'kalender' | 'catchup'>('minggu')
  const route = useRoute()
  const settings = useStore((s) => s.settings)
  const checks = useStore((s) => s.checks)
  const cw = currentWeek(settings.roadmapStart)
  const cwClamped = Math.min(Math.max(cw, 1), 12)
  const [showAll, setShowAll] = useState(false)
  const mode = settings.hoursMode
  const calendarDay = calendarDate(new URLSearchParams(route.split('?')[1]).get('date'))
    ?? (cw >= 1 && cw <= WEEKS.length ? todayISO() : settings.roadmapStart)

  const setMode = (m: 2 | 4 | 6) => setState((s) => ({ ...s, settings: { ...s.settings, hoursMode: m } }))
  const setStart = (d: string) => d && setState((s) => ({ ...s, settings: { ...s.settings, roadmapStart: d } }))

  const totalDone = WEEKS.reduce((a, w) => a + weekProgress(checks, w).done, 0)
  const total = WEEKS.reduce((a, w) => a + w.targets.length, 0)
  const backlog = WEEKS.filter((w) => w.n < cw).flatMap((w) => w.targets.filter((t) => !checks[`rm-w${w.n}:${t.id}`]).map((t) => ({ w, t })))
  const visibleWeeks = showAll ? WEEKS : WEEKS.filter((w) => w.n >= cwClamped - 1 && w.n <= cwClamped + 1)

  const overview = (
    <div className="grid g3 mb">
      <Card>
        <div className="small muted">Status</div>
        <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{cw < 1 ? `Mulai ${fmtDate(settings.roadmapStart)}` : cw > 12 ? 'Roadmap selesai' : `Minggu ${cw} dari 12`}</div>
        <Progress value={(totalDone / total) * 100} /><div className="small muted mt num">{totalDone}/{total} target tercapai</div>
      </Card>
      <Card>
        <div className="small muted mb">Mode jam belajar per hari</div>
        <div className="row">{([2, 4, 6] as const).map((m) => <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{m} jam</button>)}</div>
        <div className="small muted mt">{ALLOC[mode].reduce((a, b) => a + b.hours, 0)} jam/minggu, 6 hari kerja + 1 hari istirahat</div>
      </Card>
      <Card>
        <label className="small muted">Tanggal mulai roadmap (Senin)
          <input type="date" value={settings.roadmapStart} onChange={(e) => setStart(e.target.value)} />
        </label>
        <div className="small muted mt">Backlog: <b>{backlog.length}</b> target dari minggu lalu</div>
      </Card>
    </div>
  )

  return (
    <div>
      <PageHead id="roadmap" title="Roadmap 90 Hari" sub="Atur target mingguan, pilih tanggal belajar, dan pantau progresmu selama 12 minggu." />
      {tab !== 'kalender' && overview}

      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'minggu', label: 'Target mingguan' }, { id: 'kalender', label: 'Kalender roadmap' }, { id: 'catchup', label: `Tertunda (${backlog.length})` },
      ]} />

      {tab === 'minggu' && (
        <div className="stack">
          <div className="callout small"><K k="rekomendasi" /> Target disusun dari kebutuhan Anda: IELTS sebelum ±20 Mar 2027 (target pribadi, bisa diubah di Settings → Goals), TA menuju sidang, dan fondasi BI/OJK sebelum perkiraan pembukaan PCPM 42 (Agt 2027, belum diumumkan).</div>
          <div className="row"><button className="sm" onClick={() => setShowAll(!showAll)}>{showAll ? 'Tampilkan sekitar minggu ini' : 'Tampilkan 12 minggu'}</button></div>
          {visibleWeeks.map((w) => <WeekCard key={w.n} w={w} start={settings.roadmapStart} current={w.n === cw} />)}
        </div>
      )}

      {tab === 'kalender' && <>
        <details className="calendar-upcoming"><summary>Pengaturan dan progres roadmap</summary>{overview}</details>
        <CalendarBoard key={calendarDay} initialDate={calendarDay} roadmap />
      </>}

      {tab === 'catchup' && (
        <div className="stack">
          <p className="small muted">Kejar maksimal 2 target tertunda per minggu. Yang tertunda lebih dari 2 minggu: kecilkan atau hapus.</p>
          <Card title={`Target tertunda (${backlog.length})`}>
            {backlog.length === 0 && <p className="small muted">Tidak ada backlog. Bagus!</p>}
            {backlog.length > 0 && (
              <ul className="checklist">
                {backlog.map(({ w, t }) => {
                  const key = `rm-w${w.n}:${t.id}`
                  return (
                    <li key={key}>
                      <input type="checkbox" id={`cu-${key}`} checked={false} onChange={() => setState((s) => ({ ...s, checks: { ...s.checks, [key]: true } }))} />
                      <label htmlFor={`cu-${key}`}><span className="ct"><span className="tag">M{w.n}</span> <span className="tag">{trackLabel(t.track)}</span> {t.label}</span>
                        {t.route && <span className="hint"><a href={`#${t.route}`}>Buka →</a></span>}
                      </label>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>
        </div>
      )}

    </div>
  )
}
