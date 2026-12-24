import { Card, PageHead, Stat } from '../components/ui'
import { HBars, StackedBars } from '../components/Charts'
import { addDays, fmtDate, TRACKS, useStore } from '../store'
import { latestIelts, weakTopics } from '../progress'
import { BANKS } from '../data/banks'

export default function AnalyticsPage() {
  const st = useStore((s) => s)
  const { sessions, attempts } = st
  const start = st.settings.roadmapStart

  // Hours per week (12 roadmap weeks)
  const weeks = Array.from({ length: 12 }, (_, i) => {
    const ws = addDays(start, i * 7), we = addDays(ws, 6)
    const values: Record<string, number> = {}
    sessions.filter((x) => x.date >= ws && x.date <= we).forEach((x) => { values[x.track] = (values[x.track] ?? 0) + x.minutes / 60 })
    return { label: `M${i + 1}`, values }
  })
  const totalHours = sessions.reduce((a, b) => a + b.minutes, 0) / 60
  const labels = Object.fromEntries(TRACKS.map((t) => [t.id, t.label]))

  // IELTS trend

  // Tryout accuracy per bank (average of all attempts)
  const bankRows = BANKS.map((b) => {
    const as = attempts.filter((a) => a.bank === b.id)
    return { label: b.label, value: as.length ? (as.reduce((s, a) => s + a.score / a.total, 0) / as.length) * 100 : -1, sub: `${as.length}×` }
  }).filter((r) => r.value >= 0)

  const weak = weakTopics(st, 10)

  return (
    <div>
      <PageHead id="analytics" title="Progres" sub="Jam belajar, nilai tryout, dan topik yang masih lemah." />
      <div className="grid g3 mb">
        <Card><Stat v={totalHours.toFixed(1)} l="Total jam tercatat" sub={`${sessions.length} sesi`} /></Card>
        <Card><Stat v={attempts.length} l="Tryout/kuis dikerjakan" /></Card>
        <Card><Stat v={latestIelts(st) ?? '-'} l="IELTS overall terakhir" sub={`target ${st.settings.ieltsTarget}`} /></Card>
      </div>

      <div className="grid g2">
        <Card title="Jam belajar per minggu roadmap (per track)">
          {sessions.length ? <StackedBars data={weeks} keys={TRACKS.map((t) => t.id)} labels={labels} yFmt={(v) => `${+v.toFixed(2)} j`} /> : <div className="empty">Belum ada sesi. Gunakan timer di topbar, My Day, atau Study Planner untuk mencatat jam.</div>}
          <p className="tiny muted">Minggu dihitung dari tanggal mulai roadmap ({fmtDate(start)}).</p>
        </Card>
        <Card title="Akurasi rata-rata per bank soal">
          {bankRows.length ? <HBars rows={bankRows} /> : <div className="empty">Belum ada tryout.</div>}
        </Card>
        <Card title="Topik terlemah (< 70%, minimal 3 soal)">
          {weak.length ? <HBars rows={weak} /> : <div className="empty">Belum ada topik lemah terdeteksi (atau data masih sedikit).</div>}
        </Card>
      </div>
    </div>
  )
}
