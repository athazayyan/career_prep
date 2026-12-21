import { ArrowUpRight } from 'lucide-react'
import { Card, K, PageHead, Progress } from '../components/ui'
import { ReadinessBreakdown } from '../components/workspace'
import { useStore } from '../store'
import { allReadiness, COMPETENCIES, competencyScores, docsScore, topGains, WEIGHTS, type CompetencyId } from '../readiness'
import { PATHWAYS, pathwayById } from '../data/pathways'

export default function ReadinessPage() {
  const s = useStore((st) => st)
  const ready = allReadiness(s)
  const scores = competencyScores(s)
  const prio = [...PATHWAYS].sort((a, b) => s.settings.priorities[a.id].localeCompare(s.settings.priorities[b.id]))
  /* shared competencies: how many pathways use each one, and the total weight it carries */
  const shared = COMPETENCIES.filter((c) => c.id !== 'docs').map((c) => {
    const users = PATHWAYS.filter((p) => WEIGHTS[p.id][c.id] != null)
    return { c, users, total: users.reduce((a, p) => a + (WEIGHTS[p.id][c.id] ?? 0), 0), score: scores[c.id as Exclude<CompetencyId, 'docs'>] }
  }).filter((x) => x.users.length).sort((a, b) => b.total * (1 - b.score.value) - a.total * (1 - a.score.value))

  return (
    <div>
      <PageHead id="readiness" title="Readiness Assessment" sub="Seberapa siap Anda untuk tiap jalur, dihitung dari kompetensi bersama. Ini indikator persiapan berbasis aktivitas yang Anda catat, bukan peluang diterima." />
      <div className="callout small mb"><K k="rekomendasi">Metode</K> Readiness = jumlah (bobot × skor kompetensi). Bobot adalah rekomendasi berdasarkan tahapan seleksi dan persyaratan yang bersumber di halaman tiap jalur. Data yang belum ada dihitung 0. Akurasi tryout baru dihitung penuh setelah cukup banyak soal (mis. 40 soal TPD), agar satu kuis kecil tidak menipu.</div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
        {prio.map((p) => {
          const r = ready.find((x) => x.id === p.id)!
          return (
            <a key={p.id} href={`#${p.route}?tab=overview`} className="kpi path-card" style={{ ['--c' as string]: p.color }}>
              <div className="spread"><span className="l">{p.name}</span><span className="prio-badge">{s.settings.priorities[p.id]}</span></div>
              <div className="v">{Math.round(r.value * 100)}<small> %</small></div>
              <Progress value={r.value * 100} color={p.color} />
            </a>
          )
        })}
      </div>

      <div className="section-title">Kompetensi bersama</div>
      <Card>
        <p className="small muted" style={{ marginTop: 0 }}>Satu jam belajar di kompetensi yang dipakai banyak jalur menaikkan beberapa readiness sekaligus. Urutan: dampak gabungan terbesar lebih dulu.</p>
        <table className="small">
          <thead><tr><th>Kompetensi</th><th>Dipakai oleh</th><th style={{ width: '24%' }}>Skor</th><th>Bukti</th><th /></tr></thead>
          <tbody>
            {shared.map(({ c, users, score }) => (
              <tr key={c.id}>
                <td><b>{c.label}</b></td>
                <td><div className="row" style={{ gap: 4 }}>{users.map((p) => <span key={p.id} className="tag"><span className="dot" style={{ ['--c' as string]: p.color }} />{p.short}</span>)}</div></td>
                <td><div className="row" style={{ flexWrap: 'nowrap' }}><span style={{ flex: 1 }}><Progress value={score.value * 100} /></span><span className="num">{Math.round(score.value * 100)}%</span></div></td>
                <td className="faint">{score.evidence}</td>
                <td><a href={`#${c.route}`} aria-label={`Buka ${c.label}`}><ArrowUpRight size={15} /></a></td>
              </tr>
            ))}
            <tr>
              <td><b>Dokumen aplikasi</b></td>
              <td colSpan={2}><div className="row" style={{ gap: 4 }}>{PATHWAYS.filter((p) => WEIGHTS[p.id].docs).map((p) => <span key={p.id} className="tag">{p.short} <span className="num">{Math.round(docsScore(s, p.id) * 100)}%</span></span>)}</div></td>
              <td className="faint">checklist dokumen per jalur</td>
              <td><a href="#/documents" aria-label="Buka dokumen"><ArrowUpRight size={15} /></a></td>
            </tr>
          </tbody>
        </table>
      </Card>

      <div className="section-title">Rincian per jalur</div>
      <div className="stack">
        {prio.map((p) => {
          const r = ready.find((x) => x.id === p.id)!
          return (
            <Card key={p.id} title={<h2><span className="dot" style={{ ['--c' as string]: p.color, marginRight: 8 }} />{pathwayById(p.id).name} <span className="num faint">· {Math.round(r.value * 100)}%</span></h2>} right={<span className="small faint">Naikkan dulu: {topGains(r, 2).map((g) => g.label).join(', ') || '–'}</span>}>
              <ReadinessBreakdown id={p.id} />
            </Card>
          )
        })}
      </div>
    </div>
  )
}
