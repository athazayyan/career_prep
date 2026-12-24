import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Card, K, PageHead, Progress, toast } from '../components/ui'
import { Kpi } from '../components/workspace'
import { weekProgress } from './Roadmap'
import { WEEKS } from '../data/roadmap'
import { addDays, daysBetween, fmtDate, setState, todayISO, TRACKS, useStore, type WeekEval } from '../store'
import { minutesIn, weekRange, weeklyGoalHours } from '../today'

function EvalForm({ k, defaults }: { k: string; defaults: Partial<WeekEval> }) {
  const saved = useStore((s) => s.weekly[k])
  const [f, setF] = useState<WeekEval>(saved ?? defaults)
  const [forKey, setForKey] = useState(k)
  if (forKey !== k) { setForKey(k); setF(saved ?? defaults) }
  const save = () => {
    setState((s) => ({ ...s, weekly: { ...s.weekly, [k]: { ...f, savedAt: new Date().toISOString() } } }))
    toast('Weekly review tersimpan')
  }
  return (
    <div className="stack">
      <div className="grid g2">
        <label className="small">Jam belajar efektif (perkiraan Anda)
          <input type="number" min={0} step={0.5} value={f.hours ?? ''} onChange={(e) => setF({ ...f, hours: e.target.value === '' ? undefined : Number(e.target.value) })} />
        </label>
        <label className="small">Energi / kesehatan (1–5)
          <select value={f.energy ?? ''} onChange={(e) => setF({ ...f, energy: e.target.value ? Number(e.target.value) : undefined })}>
            <option value="">-</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </div>
      <label className="small">Apa yang berhasil?<textarea rows={3} value={f.wins ?? ''} onChange={(e) => setF({ ...f, wins: e.target.value })} /></label>
      <label className="small">Apa yang menghambat?<textarea rows={3} value={f.blockers ?? ''} onChange={(e) => setF({ ...f, blockers: e.target.value })} /></label>
      <label className="small">Penyesuaian minggu depan (mode jam, prioritas, target yang dipindah)<textarea rows={3} value={f.adjust ?? ''} onChange={(e) => setF({ ...f, adjust: e.target.value })} /></label>
      <div className="row"><button className="primary" onClick={save}>Simpan review</button>{saved?.savedAt && <span className="small muted">Disimpan {fmtDate(saved.savedAt.slice(0, 10))}</span>}</div>
    </div>
  )
}

export default function ReviewPage() {
  const s = useStore((st) => st)
  const [offset, setOffset] = useState(0)
  const [mon, sun] = weekRange(addDays(todayISO(), offset * 7))
  const key = `cal:${mon}`
  const mins = minutesIn(s, mon, sun)
  const goal = weeklyGoalHours(s.settings.hoursMode)
  const tasks = s.tasks.filter((t) => t.date >= mon && t.date <= sun)
  const attempts = s.attempts.filter((a) => a.date.slice(0, 10) >= mon && a.date.slice(0, 10) <= sun)
  const acc = attempts.length ? attempts.reduce((a, x) => a + x.score / x.total, 0) / attempts.length : null
  const rmWeek = Math.floor(daysBetween(s.settings.roadmapStart, mon) / 7) + 1
  const rw = rmWeek >= 1 && rmWeek <= 12 ? WEEKS[rmWeek - 1] : null
  const rp = rw ? weekProgress(s.checks, rw) : null
  const byTrack = TRACKS.map((t) => ({ t, m: minutesIn(s, mon, sun, t.id) })).filter((x) => x.m > 0)
  const history = Object.entries(s.weekly).filter(([k2, v]) => v.savedAt && (k2.startsWith('cal:') || k2.startsWith('w'))).sort((a, b) => (b[1].savedAt ?? '').localeCompare(a[1].savedAt ?? ''))

  return (
    <div>
      <PageHead id="review" title="Review mingguan" sub="Apa yang berhasil, apa yang menghambat, dan apa yang diubah minggu depan.">
        <div className="row">
          <button className="icon-btn" onClick={() => setOffset(offset - 1)} aria-label="Minggu sebelumnya"><ChevronLeft size={16} /></button>
          <span className="small num">{fmtDate(mon)} – {fmtDate(sun)}</span>
          <button className="icon-btn" onClick={() => setOffset(Math.min(0, offset + 1))} disabled={offset >= 0} aria-label="Minggu berikutnya"><ChevronRight size={16} /></button>
        </div>
      </PageHead>

      <div className="grid g4 mb">
        <Kpi label="Jam tercatat" value={(mins / 60).toFixed(1)} unit={`/ ${goal} jam`}><Progress value={(mins / 60 / goal) * 100} /></Kpi>
        <Kpi label="Tugas planner" value={`${tasks.filter((t) => t.done).length}/${tasks.length}`} sub="selesai / terjadwal" />
        <Kpi label="Tryout & kuis" value={attempts.length} sub={acc != null ? `akurasi rata-rata ${Math.round(acc * 100)}%` : 'belum ada'} />
        <Kpi label="Target roadmap" value={rp ? `${rp.done}/${rp.total}` : '–'} sub={rw ? `minggu ${rw.n}: ${rw.theme}` : 'di luar 12 minggu roadmap'} />
      </div>

      <div className="grid g-main">
        <Card title="Refleksi minggu ini"><EvalForm k={key} defaults={{ hours: +(mins / 60).toFixed(1) }} /></Card>
        <div className="stack">
          <Card title="Jam per track">
            {byTrack.length === 0 ? <p className="small faint">Belum ada sesi minggu ini.</p> : (
              <table className="small"><tbody>{byTrack.map(({ t, m }) => <tr key={t.id}><td><span className="dot" style={{ ['--c' as string]: `var(--t-${t.id})`, marginRight: 8 }} />{t.label}</td><td className="num">{(m / 60).toFixed(1)} j</td></tr>)}</tbody></table>
            )}
          </Card>
        </div>
      </div>

      <Card title="Riwayat review" className="mt" right={<K k="rekomendasi">tinjau tiap 4 minggu</K>}>
        {history.length === 0 ? <p className="small faint">Belum ada review tersimpan.</p> : (
          <table className="small">
            <thead><tr><th>Minggu</th><th className="num">Jam</th><th className="num">Energi</th><th>Berhasil</th><th>Penyesuaian</th></tr></thead>
            <tbody>
              {history.map(([k2, v]) => (
                <tr key={k2}>
                  <td className="num" style={{ whiteSpace: 'nowrap' }}>{k2.startsWith('cal:') ? fmtDate(k2.slice(4)) : `Roadmap ${k2.slice(1)}`}</td>
                  <td className="num">{v.hours ?? '-'}</td><td className="num">{v.energy ?? '-'}</td>
                  <td>{(v.wins ?? '').slice(0, 120)}</td><td>{(v.adjust ?? '').slice(0, 120)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
