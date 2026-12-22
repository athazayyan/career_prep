import { useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, BookOpen, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Languages, Layers, MoreHorizontal, NotebookPen, Pause, Play, Plus, RotateCcw, Sigma } from 'lucide-react'
import { NotesBox, Progress, toast } from '../components/ui'
import { TaskDialog } from '../components/TaskDialog'
import { StudyTimer } from '../components/StudyTimer'
import { addDays, daysBetween, fmtDate, navigate, parseISO, setState, todayISO, TRACKS, useStore, type Task, type Track } from '../store'
import { elapsedMs, timer, useTick, useTimer } from '../timer'
import { agenda, currentWeek, dayBlocks, mistakeIds, minutesIn, newTask, recommendations, trackLabel, weekRange, weeklyGoalHours } from '../today'
import { allReadiness } from '../readiness'
import { PATHWAYS } from '../data/pathways'
import { WEEKS } from '../data/roadmap'

function jakartaHour() { return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hourCycle: 'h23' }).format(new Date())) }
const shortcuts = [
  { route: '/ielts', title: 'IELTS', sub: 'Practice all four skills', icon: Languages, tone: 'lilac' },
  { route: '/math', title: 'Matematika', sub: 'Konsep, contoh, dan latihan', icon: Sigma, tone: 'mint' },
  { route: '/notes', title: 'Catatan', sub: 'Teks dan tulisan tangan', icon: NotebookPen, tone: 'butter' },
]
const longDate = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const monthLabel = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' })
const dayLabels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

export default function MyDay() {
  const s = useStore((v) => v)
  const t = useTimer()
  useTick(t.running)
  const today = todayISO()
  const [mon, sun] = weekRange(today)
  const [pickedDate, setPickedDate] = useState<string | null>(null)
  const selectedDate = pickedDate ?? today
  const [selectedMonday] = weekRange(selectedDate)
  const plannedDates = new Set(s.tasks.map((item) => item.date))
  const [task, setTask] = useState<Task | null>(null)
  const [expandedTimer, setExpandedTimer] = useState(false)
  const [recIndex, setRecIndex] = useState(0)
  const tasks = s.tasks.filter((v) => v.date === selectedDate).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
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
      <div>
        <h1>{greeting}, {s.settings.profile.shortName || 'Atha'}.</h1>
        <time className="dashboard-today" dateTime={today}><CalendarDays size={16} /> {longDate.format(parseISO(today))}</time>
      </div>
      <a className="heading-link" href="#/roadmap">Lihat roadmap <ArrowUpRight size={16} /></a>
    </header>

    <div className="today-bento">
      <div className="dashboard-shortcuts" aria-label="Pintasan belajar">
        {shortcuts.map(({ route, title, sub, icon: Icon, tone }) => <a key={route} href={`#${route}`} className="dashboard-shortcut" data-tone={tone}>
          <span className="shortcut-icon"><Icon size={21} strokeWidth={1.8} /></span>
          <ArrowUpRight className="shortcut-arrow" size={17} />
          <strong>{title}</strong><span>{sub}</span>
        </a>)}
      </div>

      <section className="bento focus-card">
        <div className="eyebrow">Fokus hari ini</div>
        <div className="focus-copy"><h2>{focus.text}</h2><p>{focus.why}</p>
          <div className="focus-meta"><BookOpen size={15} /> {trackLabel(focusTrack)} <span>·</span> {focusMinutes} menit</div>
          <div className="row"><button className="primary" onClick={startFocus}>Mulai belajar <ArrowRight size={16} /></button><button className="ghost" onClick={() => setRecIndex((v) => v + 1)} disabled={recs.length < 2}>Ganti fokus</button></div>
        </div>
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

      <aside className="dashboard-rail" aria-label="Kalender dan agenda">
        <section className="bento dashboard-calendar" aria-label="Kalender mingguan">
          <div className="bento-title"><h2>Kalender</h2>{selectedDate !== today && <button type="button" className="calendar-today" onClick={() => setPickedDate(null)}>Hari ini</button>}</div>
          <div className="calendar-week-nav">
            <button type="button" className="icon-btn" aria-label="Minggu sebelumnya" onClick={() => setPickedDate(addDays(selectedDate, -7))}><ChevronLeft size={18} /></button>
            <strong>{monthLabel.format(parseISO(selectedDate))}</strong>
            <button type="button" className="icon-btn" aria-label="Minggu berikutnya" onClick={() => setPickedDate(addDays(selectedDate, 7))}><ChevronRight size={18} /></button>
          </div>
          <div className="calendar-week">
            {dayLabels.map((label, index) => {
              const day = addDays(selectedMonday, index)
              const hasTasks = plannedDates.has(day)
              return <button key={day} type="button" aria-label={longDate.format(parseISO(day)) + (hasTasks ? ', ada tugas' : '')} aria-pressed={day === selectedDate} aria-current={day === today ? 'date' : undefined} onClick={() => setPickedDate(day)}>
                <span>{label}</span><time dateTime={day}>{parseISO(day).getDate()}</time><i data-planned={hasTasks} aria-hidden="true" />
              </button>
            })}
          </div>
          <a className="card-bottom-link" href={`#/calendar?date=${selectedDate}`}>Kalender bulanan <ArrowUpRight size={15} /></a>
        </section>

        <section className="bento agenda-card">
          <div className="bento-title"><h2>Agenda <span className="count-label">{done}/{tasks.length}</span></h2><button className="icon-btn" onClick={() => setTask(newTask(selectedDate))} aria-label="Tambah tugas"><Plus size={20} /></button></div>
          <time className="agenda-date" dateTime={selectedDate}>{selectedDate === today ? 'Hari ini' : fmtDate(selectedDate)}</time>
          {tasks.length === 0 ? <div className="agenda-empty"><p>Belum ada tugas.</p><button className="ghost" onClick={() => setTask(newTask(selectedDate))}><Plus size={14} /> Tambah tugas pertama</button></div> : <ul className="daily-tasks">{tasks.map((v, i) => <li key={v.id} className={v.done ? 'done' : ''}>
            <input type="checkbox" aria-label={`Selesaikan ${v.title}`} checked={v.done} onChange={() => setState((st) => ({ ...st, tasks: st.tasks.map((x) => x.id === v.id ? { ...x, done: !x.done } : x) }))} />
            <button className="task-copy" onClick={() => setTask(v)}><span>{v.title}</span><small>{trackLabel(v.track)} · {v.minutes} menit{v.priority === 'tinggi' ? ' · prioritas tinggi' : ''}</small></button>
            <span className="task-reorder"><button className="icon-btn" aria-label={`Naikkan ${v.title}`} disabled={i === 0} onClick={() => move(v.id, -1)}><ArrowUp size={12} /></button><button className="icon-btn" aria-label={`Turunkan ${v.title}`} disabled={i === tasks.length - 1} onClick={() => move(v.id, 1)}><ArrowDown size={12} /></button></span>
          </li>)}</ul>}
          <a className="card-bottom-link" href="#/planner">Buka rencana belajar <ArrowUpRight size={15} /></a>
        </section>
      </aside>

      <section className="bento notes-card"><div className="bento-title"><h2>Catatan cepat</h2><a className="heading-link" href="#/notes">Buka buku catatan <ArrowUpRight size={15} /></a></div><NotesBox id="quick" placeholder="Ide kecil atau hal yang ingin diingat…" /></section>
    </div>
    <details className="today-more">
      <summary><div><b>Ringkasan & target</b><span>Aktivitas mingguan, roadmap, tenggat, dan jalur karier</span></div><ChevronDown size={18} /></summary>
      <div className="today-secondary">
      <section className="bento activity-card">
        <div className="bento-title"><h2>Aktivitas minggu ini</h2></div>
        <div className="activity-total">{Number((weekMin / 60).toFixed(1))}<span> / {weekGoal / 60} jam</span></div>
        <div className="week-bars">{Array.from({ length: 7 }, (_, i) => { const day = addDays(mon, i); const min = minutesIn(s, day, day); return <div key={day} className={day === today ? 'is-today' : ''} title={`${fmtDate(day)}: ${min} menit`}><span className="bar-column"><i style={{ height: `${Math.min(100, min / (s.settings.hoursMode * 60) * 100)}%` }} /></span><small>{['S', 'S', 'R', 'K', 'J', 'S', 'M'][i]}</small></div> })}</div>
        <div className="activity-caption"><span>{s.sessions.filter((v) => v.date >= mon && v.date <= sun).length} sesi selesai</span><a href="#/analytics">Lihat progres <ArrowUpRight size={13} /></a></div>
      </section>

      <section className="bento deadlines-card"><div className="bento-title"><h2>Tenggat terdekat</h2><CalendarDays size={18} /></div>
        {upcoming.length ? upcoming.map((v, i) => <a key={i} className="deadline-item" href={`#${v.route}`}><span className="deadline-date">{new Date(v.date + 'T12:00:00').getDate()}<small>{new Date(v.date + 'T12:00:00').toLocaleDateString('id-ID', { month: 'short' })}</small></span><span><b>{v.label}</b><small>{v.sub ?? 'Tenggat pribadi'} · {daysBetween(today, v.date)} hari lagi</small></span></a>) : <p className="muted">Belum ada tenggat. Tambahkan tanggal targetmu agar persiapan lebih terarah.</p>}
        <a className="card-bottom-link" href="#/calendar">Semua tanggal penting <ArrowUpRight size={15} /></a>
      </section>

      <section className="bento roadmap-card">
        <div className="bento-title"><h2>Roadmap 90 hari</h2><ArrowUpRight size={18} /></div>
        <span className="eyebrow">MINGGU {week} DARI 12</span><h3>{WEEKS[week - 1].theme}</h3><p>Rencana besar, langkah yang bisa dijalani.</p>
        <Progress value={roadmapDone / Math.max(1, roadmapChecks.length) * 100} /><a className="card-bottom-link" href="#/roadmap">Jelajahi roadmap <ChevronRight size={16} /></a>
      </section>

      <section className="bento review-card"><Layers size={25} strokeWidth={1.4} /><h2>Ingat kembali</h2><p>{due || wrong ? `${due} kartu jatuh tempo dan ${wrong} soal perlu ditinjau.` : 'Belum ada materi yang jatuh tempo. Bangun ingatanmu lewat latihan singkat.'}</p><a className="card-bottom-link" href="#/flashcards">Buka kartu belajar <ArrowRight size={16} /></a></section>
      </div>
    <div className="pathways-heading"><h2>Tujuan karier</h2><a href="#/readiness">Lihat kesiapan <ArrowUpRight size={15} /></a></div>
    <div className="pathway-strip">{PATHWAYS.map((p) => <a key={p.id} href={`#${p.route}`}><span className="pathway-letter">{s.settings.priorities[p.id]}</span><b>{p.short}</b><span>{Math.round((ready.find((v) => v.id === p.id)?.value ?? 0) * 100)}%</span><ArrowUpRight size={14} /></a>)}</div>
    </details>
    {task && <TaskDialog initial={task} onClose={(saved) => { setTask(null); if (saved) setPickedDate(saved.date) }} />}
  </div>
}
