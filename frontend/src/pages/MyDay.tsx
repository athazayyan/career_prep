import { useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, BookOpen, CalendarDays, Check, ChevronDown, ChevronRight, Layers, MoreHorizontal, Pause, Play, Plus, RotateCcw, Sprout, X } from 'lucide-react'
import { NotesBox, Progress, toast } from '../components/ui'
import { GrowthIllustration, OrbitIllustration } from '../components/Illustrations'
import { StudyTimer } from '../components/StudyTimer'
import { addDays, daysBetween, fmtDate, navigate, setState, todayISO, TRACKS, uid, useStore, type Task, type Track, type Priority } from '../store'
import { elapsedMs, timer, useTick, useTimer } from '../timer'
import { agenda, currentWeek, dayBlocks, mistakeIds, minutesIn, recommendations, trackLabel, weekRange, weeklyGoalHours } from '../today'
import { allReadiness } from '../readiness'
import { PATHWAYS } from '../data/pathways'
import { WEEKS } from '../data/roadmap'

function jakartaHour() { return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hourCycle: 'h23' }).format(new Date())) }
const blankTask = (): Task => ({ id: uid(), title: '', date: todayISO(), minutes: 30, track: 'ielts', priority: 'sedang', done: false })

export default function MyDay() {
  const s = useStore((v) => v)
  const t = useTimer()
  useTick(t.running)
  const today = todayISO()
  const [mon, sun] = weekRange(today)
  const [task, setTask] = useState<Task | null>(null)
  const [expandedTimer, setExpandedTimer] = useState(false)
  const [recIndex, setRecIndex] = useState(0)
  const tasks = s.tasks.filter((v) => v.date === today).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const done = tasks.filter((v) => v.done).length
  const recs = recommendations(s, today)
  const rec = recs[recIndex % Math.max(1, recs.length)]
  const blocks = dayBlocks(s)
  const block = blocks.find((b) => !s.checks[b.key])
  const focus = rec ?? { text: block?.what ?? 'Pilih langkah kecil pertamamu', why: 'Mulai dari koleksi materi yang sesuai dengan tujuanmu.', route: block?.route ?? '/math' }
  const focusTrack: Track = focus.route.includes('ielts') ? 'ielts' : focus.route.includes('math') ? 'math' : focus.route.includes('leetcode') ? 'leetcode' : block?.track ?? 'ta'
  const focusMinutes = rec ? 25 : block?.min ?? 25
  const weekMin = minutesIn(s, mon, sun)
  const weekGoal = weeklyGoalHours(s.settings.hoursMode) * 60
  const week = Math.max(1, Math.min(12, currentWeek(s.settings.roadmapStart)))
  const roadmapChecks = WEEKS.flatMap((w) => w.targets.map((v) => `rm-w${w.n}:${v.id}`))
  const roadmapDone = roadmapChecks.filter((k) => s.checks[k]).length
  const due = Object.values(s.srs).filter((v) => v.due <= today).length
  const wrong = mistakeIds(s).filter((id) => s.mistakes[id]?.status !== 'resolved').length
  const upcoming = agenda(s, today, addDays(today, 365)).filter((v) => v.kind === 'target' || v.kind === 'application').slice(0, 3)
  const ready = allReadiness(s)
  const seconds = Math.floor(elapsedMs(t) / 1000)
  const remaining = t.pomodoroMin ? Math.max(0, t.pomodoroMin * 60 - seconds) : seconds
  const timerText = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`
  const h = jakartaHour()
  const greeting = h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'
  const saveTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!task?.title.trim()) return
    setState((v) => ({ ...v, tasks: v.tasks.some((x) => x.id === task.id) ? v.tasks.map((x) => x.id === task.id ? { ...task, title: task.title.trim() } : x) : [...v.tasks, { ...task, title: task.title.trim(), order: v.tasks.length }] }))
    setTask(null); toast('Tugas disimpan')
  }
  const move = (id: string, delta: number) => {
    const ids = tasks.map((v) => v.id); const i = ids.indexOf(id); const j = i + delta
    if (j < 0 || j >= ids.length) return
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    setState((v) => ({ ...v, tasks: v.tasks.map((x) => ids.includes(x.id) ? { ...x, order: ids.indexOf(x.id) } : x) }))
  }
  const startFocus = () => {
    if (!t.running && seconds === 0) { timer.setLabel(focus.text); timer.setTrack(focusTrack); timer.start() }
    navigate(focus.route)
  }
  return <div className="today-page">
    <header className="today-heading">
      <div><div className="eyebrow">{new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())}</div>
        <h1>{greeting}, {s.settings.profile.shortName || 'Atha'}<span>.</span></h1>
        <p>{tasks.length ? `${tasks.length - done} tugas tersisa hari ini. ` : 'Pilih satu fokus untuk hari ini. Yang lain bisa menunggu.'}{due > 0 ? `${due} kartu sudah waktunya diulang.` : tasks.length ? 'Satu langkah dalam satu waktu.' : ''}</p>
      </div>
      <a className="heading-link" href="#/roadmap">Lihat roadmap <ArrowUpRight size={16} /></a>
    </header>

    <div className="today-bento">
      <section className="bento focus-card">
        <div className="eyebrow"><span className="status-dot" /> FOKUS HARI INI</div>
        <GrowthIllustration />
        <div className="focus-copy"><h2>{focus.text}</h2><p>{focus.why}</p>
          <div className="focus-meta"><BookOpen size={15} /> {trackLabel(focusTrack)} <span>·</span> {focusMinutes} menit</div>
          <div className="row"><button className="primary" onClick={startFocus}>Mulai belajar <ArrowRight size={16} /></button><button className="ghost" onClick={() => setRecIndex((v) => v + 1)} disabled={recs.length < 2}>Ganti fokus</button></div>
        </div>
        <span className="card-footnote">Berdasarkan progres dan rencana belajarmu</span>
      </section>

      <section className="bento timer-card">
        <div className="bento-title"><h2>Timer belajar</h2><button className="icon-btn" aria-label="Pengaturan timer" onClick={() => setExpandedTimer(!expandedTimer)} aria-expanded={expandedTimer}><MoreHorizontal size={20} /></button></div>
        {expandedTimer ? <StudyTimer /> : <>
          <div className="timer-modes"><button className={t.pomodoroMin ? 'selected' : ''} onClick={() => timer.setPomodoro(25)}>Pomodoro</button><button className={!t.pomodoroMin ? 'selected' : ''} onClick={() => timer.setPomodoro(0)}>Bebas</button></div>
          <div className={`timer-dial ${t.running ? 'running' : ''}`} style={{ ['--timer-progress' as string]: `${t.pomodoroMin ? Math.min(100, seconds / (t.pomodoroMin * 60) * 100) : 0}%` }}><span>{timerText}<small>{t.running ? 'sedang fokus' : seconds > 0 ? 'sesi dijeda' : 'siap saat kamu siap'}</small></span></div>
          <div className="timer-actions"><button className="icon-btn" aria-label="Reset timer" onClick={timer.reset}><RotateCcw size={16} /></button><button className="primary" onClick={t.running ? timer.pause : timer.start}>{t.running ? <Pause size={15} /> : <Play size={15} />} {t.running ? 'Jeda' : seconds ? 'Lanjutkan' : 'Mulai fokus'}</button><button className="icon-btn" aria-label="Simpan sesi" disabled={seconds < 1} onClick={() => { const min = timer.finish(); toast(min >= 1 ? `${min} menit belajar dicatat` : 'Sesi kurang dari 1 menit tidak dicatat') }}><Check size={18} /></button></div>
          <select className="timer-track" aria-label="Subjek timer" value={t.track} onChange={(e) => timer.setTrack(e.target.value as Track)}>{TRACKS.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}</select>
        </>}
      </section>

      <section className="bento agenda-card">
        <div className="bento-title"><h2>Agenda hari ini <span className="count-label">{done}/{tasks.length}</span></h2><button className="icon-btn" onClick={() => setTask(blankTask())} aria-label="Tambah tugas"><Plus size={20} /></button></div>
        {tasks.length === 0 ? <div className="agenda-empty"><CalendarDays size={30} strokeWidth={1.2} /><p>Hari ini masih terbuka.</p><span>Tambahkan satu hal yang ingin kamu selesaikan.</span><button className="ghost" onClick={() => setTask(blankTask())}><Plus size={14} /> Tambah tugas pertama</button></div> : <ul className="daily-tasks">{tasks.map((v, i) => <li key={v.id} className={v.done ? 'done' : ''}>
          <input type="checkbox" aria-label={`Selesaikan ${v.title}`} checked={v.done} onChange={() => setState((st) => ({ ...st, tasks: st.tasks.map((x) => x.id === v.id ? { ...x, done: !x.done } : x) }))} />
          <button className="task-copy" onClick={() => setTask(v)}><span>{v.title}</span><small>{trackLabel(v.track)} · {v.minutes} menit{v.priority === 'tinggi' ? ' · prioritas tinggi' : ''}</small></button>
          <span className="task-reorder"><button className="icon-btn" aria-label={`Naikkan ${v.title}`} disabled={i === 0} onClick={() => move(v.id, -1)}><ArrowUp size={12} /></button><button className="icon-btn" aria-label={`Turunkan ${v.title}`} disabled={i === tasks.length - 1} onClick={() => move(v.id, 1)}><ArrowDown size={12} /></button></span>
        </li>)}</ul>}
        <a className="card-bottom-link" href="#/planner">Buka study planner <ArrowUpRight size={15} /></a>
      </section>

      <section className="bento notes-card"><div className="bento-title"><h2>Catatan cepat</h2><span className="tiny faint">TERSIMPAN OTOMATIS</span></div><NotesBox id="quick" placeholder="Ide kecil, hal yang ingin diingat, atau rencana untuk besok…" /></section>
    </div>
    <details className="today-more">
      <summary><div><b>Ringkasan & target</b><span>Aktivitas mingguan, roadmap, tenggat, dan jalur karier</span></div><ChevronDown size={18} /></summary>
      <div className="today-secondary">
      <section className="bento activity-card">
        <div className="bento-title"><h2>Aktivitas minggu ini</h2><span className="tiny faint">MINGGU INI</span></div>
        <div className="activity-total">{Number((weekMin / 60).toFixed(1))}<span> / {weekGoal / 60} jam</span></div>
        <div className="week-bars">{Array.from({ length: 7 }, (_, i) => { const day = addDays(mon, i); const min = minutesIn(s, day, day); return <div key={day} className={day === today ? 'is-today' : ''} title={`${fmtDate(day)}: ${min} menit`}><span className="bar-column"><i style={{ height: `${Math.min(100, min / (s.settings.hoursMode * 60) * 100)}%` }} /></span><small>{['S', 'S', 'R', 'K', 'J', 'S', 'M'][i]}</small></div> })}</div>
        <div className="activity-caption"><span>{s.sessions.filter((v) => v.date >= mon && v.date <= sun).length} sesi selesai</span><a href="#/analytics">Lihat progres <ArrowUpRight size={13} /></a></div>
      </section>

      <section className="bento deadlines-card"><div className="bento-title"><h2>Tenggat terdekat</h2><CalendarDays size={18} /></div>
        {upcoming.length ? upcoming.map((v, i) => <a key={i} className="deadline-item" href={`#${v.route}`}><span className="deadline-date">{new Date(v.date + 'T12:00:00').getDate()}<small>{new Date(v.date + 'T12:00:00').toLocaleDateString('id-ID', { month: 'short' })}</small></span><span><b>{v.label}</b><small>{v.sub ?? 'Tenggat pribadi'} · {daysBetween(today, v.date)} hari lagi</small></span></a>) : <p className="muted">Belum ada tenggat. Tambahkan tanggal targetmu agar persiapan lebih terarah.</p>}
        <a className="card-bottom-link" href="#/calendar">Semua tanggal penting <ArrowUpRight size={15} /></a>
      </section>

      <section className="bento roadmap-card">
        <div className="bento-title"><h2>Roadmap 90 hari</h2><ArrowUpRight size={18} /></div><OrbitIllustration />
        <span className="eyebrow">MINGGU {week} DARI 12</span><h3>{WEEKS[week - 1].theme}</h3><p>Rencana besar, langkah yang bisa dijalani.</p>
        <Progress value={roadmapDone / Math.max(1, roadmapChecks.length) * 100} /><a className="card-bottom-link" href="#/roadmap">Jelajahi roadmap <ChevronRight size={16} /></a>
      </section>

      <section className="bento review-card"><Layers size={25} strokeWidth={1.4} /><h2>Ingat kembali</h2><p>{due || wrong ? `${due} kartu jatuh tempo dan ${wrong} soal perlu ditinjau.` : 'Belum ada materi yang jatuh tempo. Bangun ingatanmu lewat latihan singkat.'}</p><a className="card-bottom-link" href="#/flashcards">Buka kartu belajar <ArrowRight size={16} /></a></section>
      </div>
    <div className="pathways-heading"><div><span className="eyebrow">THE BIGGER PICTURE</span><h2>Tujuan karier</h2></div><a href="#/readiness">Lihat kesiapan <ArrowUpRight size={15} /></a></div>
    <div className="pathway-strip">{PATHWAYS.map((p) => <a key={p.id} href={`#${p.route}`}><span className="pathway-letter">{s.settings.priorities[p.id]}</span><b>{p.short}</b><span>{Math.round((ready.find((v) => v.id === p.id)?.value ?? 0) * 100)}%</span><ArrowUpRight size={14} /></a>)}</div>
    </details>
    <footer className="workspace-footer"><span>atha. <span>Satu langkah setiap hari.</span></span><Sprout size={17} /></footer>
    {task && <><div className="overlay" onClick={() => setTask(null)} /><form className="modal task-modal stack" role="dialog" aria-modal="true" aria-label="Edit agenda" onSubmit={saveTask} onKeyDown={(e) => { if (e.key === 'Escape') setTask(null) }}><div className="spread"><h2>{s.tasks.some((v) => v.id === task.id) ? 'Edit tugas' : 'Tambah tugas'}</h2><button type="button" className="icon-btn" aria-label="Tutup" onClick={() => setTask(null)}><X size={18} /></button></div><label>Judul<input autoFocus required maxLength={500} value={task.title} onChange={(e) => setTask({ ...task, title: e.target.value })} /></label><div className="grid g2"><label>Tanggal<input required type="date" value={task.date} onChange={(e) => setTask({ ...task, date: e.target.value })} /></label><label>Durasi (menit)<input required type="number" min={1} max={1440} value={task.minutes} onChange={(e) => setTask({ ...task, minutes: Number(e.target.value) })} /></label></div><label>Subjek<select value={task.track} onChange={(e) => setTask({ ...task, track: e.target.value as Track })}>{TRACKS.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}</select></label><label>Prioritas<select value={task.priority} onChange={(e) => setTask({ ...task, priority: e.target.value as Priority })}><option value="tinggi">Tinggi</option><option value="sedang">Sedang</option><option value="rendah">Rendah</option></select></label><div className="spread"><button type="button" className="ghost danger" onClick={() => { setState((v) => ({ ...v, tasks: v.tasks.filter((x) => x.id !== task.id) })); setTask(null) }}>Hapus tugas</button><button className="primary" type="submit">Simpan tugas</button></div></form></>}
  </div>
}
