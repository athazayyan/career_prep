import { Card, PageHead, Stat } from '../components/ui'
import { HBars, LineChart, StackedBars } from '../components/Charts'
import { addDays, fmtDate, TRACKS, useStore } from '../store'
import { LC_ALL, latestIelts, weakTopics } from '../progress'
import { allReadiness, COMPETENCIES, competencyScores, type CompetencyId } from '../readiness'
import { pathwayById } from '../data/pathways'
import { ieltsOverall } from '../data/ielts'
import { BANKS } from '../data/banks'

export default function AnalyticsPage() {
  const st = useStore((s) => s)
  const { sessions, attempts, ieltsScores: scores } = st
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
  const full = [...scores].filter((x) => x.listening != null && x.reading != null && x.writing != null && x.speaking != null).sort((a, b) => a.date.localeCompare(b.date))
  const ieltsSeries = [{ name: 'Overall', points: full.map((x, i) => ({ x: i + 1, y: ieltsOverall(x.listening!, x.reading!, x.writing!, x.speaking!) })) }]

  // Tryout accuracy per bank (average of all attempts)
  const bankRows = BANKS.map((b) => {
    const as = attempts.filter((a) => a.bank === b.id)
    return { label: b.label, value: as.length ? (as.reduce((s, a) => s + a.score / a.total, 0) / as.length) * 100 : -1, sub: `${as.length}×` }
  }).filter((r) => r.value >= 0)

  const ready = allReadiness(st)
  const comp = competencyScores(st)
  const weak = weakTopics(st, 10)
  const lcSolved = LC_ALL.filter((p) => st.lcLog[p.slug]?.solved).length

  return (
    <div>
      <PageHead id="analytics" title="Progress Analytics" sub="Ringkasan jam belajar, skor tryout, IELTS, LeetCode, checklist, dan topik lemah. Semua dihitung dari data yang Anda catat." />
      <div className="grid g4 mb">
        <Card><Stat v={totalHours.toFixed(1)} l="Total jam tercatat" sub={`${sessions.length} sesi`} /></Card>
        <Card><Stat v={attempts.length} l="Tryout/kuis dikerjakan" /></Card>
        <Card><Stat v={latestIelts(st) ?? '-'} l="IELTS overall terakhir" sub={`target ${st.settings.ieltsTarget}`} /></Card>
        <Card><Stat v={`${lcSolved}/${LC_ALL.length}`} l="Soal LeetCode roadmap selesai" /></Card>
      </div>

      <div className="grid g2">
        <Card title="Jam belajar per minggu roadmap (per track)">
          {sessions.length ? <StackedBars data={weeks} keys={TRACKS.map((t) => t.id)} labels={labels} yFmt={(v) => `${+v.toFixed(2)} j`} /> : <div className="empty">Belum ada sesi. Gunakan timer di topbar, My Day, atau Study Planner untuk mencatat jam.</div>}
          <p className="tiny muted">Minggu dihitung dari tanggal mulai roadmap ({fmtDate(start)}).</p>
        </Card>
        <Card title="Tren IELTS overall (mock & resmi)">
          {full.length ? <LineChart series={ieltsSeries} yMin={3} yMax={9} xLabel="Tes ke-" /> : <div className="empty">Belum ada skor lengkap 4 komponen. Input di IELTS → Log skor.</div>}
        </Card>
        <Card title="Readiness per jalur" right={<a className="small" href="#/readiness">Detail →</a>}>
          <HBars rows={ready.map((r) => ({ label: pathwayById(r.id).name, value: r.value * 100 }))} />
          <p className="tiny muted mt">Indikator persiapan dari kompetensi bersama, bukan peluang diterima.</p>
        </Card>
        <Card title="Skor kompetensi">
          <HBars rows={COMPETENCIES.filter((c) => c.id !== 'docs').map((c) => ({ label: c.label, value: comp[c.id as Exclude<CompetencyId, 'docs'>].value * 100 }))} />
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
