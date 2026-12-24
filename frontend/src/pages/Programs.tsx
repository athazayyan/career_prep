import { useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { ProgramCard } from '../components/program'
import { PROGRAMS, programQuestionCount } from '../data/programs'
import { ALL_PRACTICE, BANKS } from '../data/banks'
import { todayISO, useStore } from '../store'
import './programs.css'

type Filter = 'semua' | 'kerja' | 'studi'

export default function Programs() {
  const attempts = useStore((s) => s.attempts)
  const [filter, setFilter] = useState<Filter>('semua')
  const shown = PROGRAMS.filter((p) => filter === 'semua' || p.category === filter)
  const count = (f: Filter) => PROGRAMS.filter((p) => f === 'semua' || p.category === f).length
  const thisMonth = todayISO().slice(0, 7)
  const monthAttempts = attempts.filter((a) => a.date.startsWith(thisMonth)).length
  const best = useMemo(() => {
    const scored = PROGRAMS.map((p) => {
      const mine = attempts.filter((a) => p.packages.includes(a.bank))
      return { p, n: mine.length }
    }).sort((a, b) => b.n - a.n)
    return scored[0]?.n ? scored[0].p : null
  }, [attempts])

  return <div className="programs-page">
    <section className="programs-hero">
      <div>
        <h1 className="display">Siapkan <span className="hl">seleksi</span> impianmu</h1>
        <p className="lead">Pilih program, pelajari materinya, lalu kerjakan tryout sampai siap. Semua soal adalah latihan orisinal.</p>
        <div className="row">
          <a className="btn primary" href={best ? `#${best.route}` : '#/bi'}>{best ? `Lanjut ${best.name}` : 'Mulai dari PCPM BI'} <ArrowRight size={16} /></a>
          <a className="btn ghost-link" href="#/tryout">Semua tryout <ArrowUpRight size={15} /></a>
        </div>
      </div>
      <div className="hero-stats" aria-label="Ringkasan">
        <div className="hero-stat plain"><span className="hero-stat-k">Program</span><b>{PROGRAMS.length}</b></div>
        <div className="hero-stat purple"><span className="hero-stat-k">Soal latihan</span><b>{ALL_PRACTICE.length}</b></div>
        <div className="hero-stat yellow"><span className="hero-stat-k">Tryout bulan ini</span><b>{monthAttempts}</b></div>
      </div>
    </section>

    <section aria-labelledby="program-list">
      <div className="programs-bar">
        <h2 id="program-list">Program seleksi</h2>
        <div className="pill-tabs" role="group" aria-label="Filter program">
          {([['semua', 'Semua'], ['kerja', 'Kerja & BUMN'], ['studi', 'Studi S2']] as const).map(([id, label]) =>
            <button key={id} type="button" className={filter === id ? 'on' : ''} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label} ({count(id)})</button>)}
        </div>
      </div>
      <div className="program-grid">{shown.map((p) => <ProgramCard key={p.id} program={p} />)}</div>
    </section>

    <section className="cta-banner" aria-labelledby="cta-title">
      <div>
        <h2 id="cta-title">Latihan <span className="hl-light">setiap hari</span>, sedikit demi sedikit</h2>
        <p>{BANKS.length} bank soal dengan pembahasan. Mode latihan menampilkan jawaban langsung, mode ujian memakai timer.</p>
        <a className="btn ink" href="#/tryout">Buka Tryout Center</a>
      </div>
      <ul className="cta-list">
        {PROGRAMS.slice(0, 4).map((p) => <li key={p.id}><a href={`#${p.route}`}><span>{p.name}</span><b>{programQuestionCount(p)} soal</b></a></li>)}
      </ul>
    </section>
  </div>
}
