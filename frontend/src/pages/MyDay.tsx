import { useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, Check, ChevronLeft, ChevronRight, Pause, Play, Plus, RotateCcw } from 'lucide-react'
import { NotesBox, toast } from '../components/ui'
import { Art } from '../components/Art'
import { TaskDialog } from '../components/TaskDialog'
import { addDays, daysBetween, fmtDate, navigate, parseISO, setState, todayISO, useStore, type Task, type Track } from '../store'
import { elapsedMs, timer, useTick, useTimer } from '../timer'
import { agenda, dayBlocks, newTask, recommendations, trackLabel, weekRange } from '../today'

/* Today is one decision (what to focus on), one timer, and one agenda. Everything else lives in the hubs. */

function jakartaHour() { return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hourCycle: 'h23' }).format(new Date())) }
const longDate = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const monthLabel = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' })
const dayLabels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const mmss = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`

export default function MyDay() {
  const s = useStore((v) => v)
  const t = useTimer()
  useTick(t.running)
  const today = todayISO()
  const [pickedDate, setPickedDate] = useState<string | null>(null)
  const selectedDate = pickedDate ?? today
  const [monday] = weekRange(selectedDate)
  const plannedDates = new Set(s.tasks.map((item) => item.date))
  const [task, setTask] = useState<Task | null>(null)
  const [recIndex, setRecIndex] = useState(0)
  const tasks = s.tasks.filter((v) => v.date === selectedDate).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const done = tasks.filter((v) => v.done).length

  const recs = recommendations(s, today)
  const rec = recs[recIndex % Math.max(1, recs.length)]
  const block = dayBlocks(s).find((b) => !s.checks[b.key])
  const focus = rec ?? { text: block?.what ?? 'Pilih langkah kecil pertamamu', why: 'Mulai dari materi yang paling dekat dengan tujuanmu.', route: block?.route ?? '/belajar' }
  const focusTrack: Track = focus.route.includes('ielts') ? 'ielts' : focus.route.includes('math') ? 'math' : focus.route.includes('leetcode') ? 'leetcode' : block?.track ?? 'ta'
  const focusMinutes = rec ? 25 : block?.min ?? 25
  const upcoming = agenda(s, today, addDays(today, 365)).filter((v) => v.kind === 'target' || v.kind === 'application').slice(0, 3)

  const seconds = Math.floor(elapsedMs(t) / 1000)
  const shown = t.pomodoroMin ? Math.max(0, t.pomodoroMin * 60 - seconds) : seconds
  const h = jakartaHour()
  const greeting = h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'

  const move = (id: string, delta: number) => {
    const ids = tasks.map((v) => v.id); const i = ids.indexOf(id); const j = i + delta
    if (j < 0 || j >= ids.length) return
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    setState((v) => ({ ...v, tasks: v.tasks.map((x) => ids.includes(x.id) ? { ...x, order: ids.indexOf(x.id) } : x) }))
  }
  const toggleTimer = () => {
    if (t.running) return timer.pause()
    if (seconds === 0) { timer.setLabel(focus.text); timer.setTrack(focusTrack) }
    timer.start()
  }
  const save = () => { const min = timer.finish(); toast(min >= 1 ? `${min} menit belajar dicatat` : 'Sesi kurang dari 1 menit tidak dicatat') }

  return <div className="today">
    <header className="page-intro">
      <h1 className="display">{greeting}, <span className="hl">{s.settings.profile.shortName || 'Atha'}</span>.</h1>
      <p><time dateTime={today}>{longDate.format(parseISO(today))}</time></p>
    </header>

    <div className="today-grid">
      <section className="panel focus" aria-labelledby="focus-title">
        <span className="cover tone-lavender"><Art name="focus" /></span>
        <div className="focus-body">
          <span className="label">Fokus hari ini</span>
          <h2 id="focus-title">{focus.text}</h2>
          <p>{focus.why}</p>
          <p className="meta">{trackLabel(focusTrack)} · {focusMinutes} menit</p>

          <div className={`timer-row ${t.running ? 'running' : ''}`}>
            <div className="timer-face">
              <span className="timer-digits" aria-live="off">{mmss(shown)}</span>
              <span className="timer-state">{t.running ? 'Sedang fokus' : seconds > 0 ? 'Dijeda' : t.pomodoroMin ? `Pomodoro ${t.pomodoroMin} menit` : 'Stopwatch'}</span>
            </div>
            <div className="seg-toggle" role="group" aria-label="Mode timer">
              <button type="button" aria-pressed={!!t.pomodoroMin} onClick={() => timer.setPomodoro(25)}>Pomodoro</button>
              <button type="button" aria-pressed={!t.pomodoroMin} onClick={() => timer.setPomodoro(0)}>Bebas</button>
            </div>
          </div>

          <div className="focus-actions">
            <button className="primary" onClick={toggleTimer}>{t.running ? <Pause size={16} /> : <Play size={16} />} {t.running ? 'Jeda' : seconds ? 'Lanjutkan' : 'Mulai fokus'}</button>
            <button onClick={() => navigate(focus.route)}>Buka materi <ArrowRight size={16} /></button>
            {seconds > 0 && <>
              <button className="icon-btn" aria-label="Simpan sesi" title="Simpan sesi" onClick={save}><Check size={18} /></button>
              <button className="icon-btn" aria-label="Reset timer" title="Reset timer" onClick={timer.reset}><RotateCcw size={16} /></button>
            </>}
            {recs.length > 1 && <button className="text-btn" onClick={() => setRecIndex((v) => v + 1)}>Ganti fokus</button>}
          </div>
        </div>
      </section>

      <section className="panel agenda" aria-labelledby="agenda-title">
        <div className="panel-head">
          <h2 id="agenda-title">Agenda <span className="count-label">{done}/{tasks.length}</span></h2>
          <div className="week-nav">
            <button type="button" className="icon-btn" aria-label="Minggu sebelumnya" onClick={() => setPickedDate(addDays(selectedDate, -7))}><ChevronLeft size={18} /></button>
            <span>{monthLabel.format(parseISO(selectedDate))}</span>
            <button type="button" className="icon-btn" aria-label="Minggu berikutnya" onClick={() => setPickedDate(addDays(selectedDate, 7))}><ChevronRight size={18} /></button>
          </div>
        </div>
        <div className="week" role="group" aria-label="Kalender mingguan">
          {dayLabels.map((label, index) => {
            const day = addDays(monday, index)
            const has = plannedDates.has(day)
            return <button key={day} type="button" aria-label={longDate.format(parseISO(day)) + (has ? ', ada tugas' : '')} aria-pressed={day === selectedDate} aria-current={day === today ? 'date' : undefined} onClick={() => setPickedDate(day === today ? null : day)}>
              <span>{label}</span><time dateTime={day}>{parseISO(day).getDate()}</time><i data-planned={has} aria-hidden="true" />
            </button>
          })}
        </div>
        <p className="agenda-date">{selectedDate === today ? 'Hari ini' : fmtDate(selectedDate)}{selectedDate !== today && <> · <button type="button" className="text-btn" onClick={() => setPickedDate(null)}>Kembali ke hari ini</button></>}</p>
        {tasks.length === 0 ? <p className="agenda-empty">Belum ada tugas untuk hari ini.</p> : <ul className="daily-tasks">{tasks.map((v, i) => <li key={v.id} className={v.done ? 'done' : ''}>
          <input type="checkbox" aria-label={`Selesaikan ${v.title}`} checked={v.done} onChange={() => setState((st) => ({ ...st, tasks: st.tasks.map((x) => x.id === v.id ? { ...x, done: !x.done } : x) }))} />
          <button className="task-copy" onClick={() => setTask(v)}><span>{v.title}</span><small>{trackLabel(v.track)} · {v.minutes} menit{v.priority === 'tinggi' ? ' · prioritas tinggi' : ''}</small></button>
          {tasks.length > 1 && <span className="task-reorder"><button className="icon-btn" aria-label={`Naikkan ${v.title}`} disabled={i === 0} onClick={() => move(v.id, -1)}><ArrowUp size={13} /></button><button className="icon-btn" aria-label={`Turunkan ${v.title}`} disabled={i === tasks.length - 1} onClick={() => move(v.id, 1)}><ArrowDown size={13} /></button></span>}
        </li>)}</ul>}
        <button className="add-task" onClick={() => setTask(newTask(selectedDate))} aria-label="Tambah tugas"><Plus size={17} /> Tambah tugas</button>
      </section>

      <section className={`panel notes ${upcoming.length ? '' : 'wide'}`} aria-labelledby="notes-title">
        <h2 id="notes-title">Catatan cepat</h2>
        <NotesBox id="quick" placeholder="Ide kecil atau hal yang ingin diingat…" />
      </section>

      {upcoming.length > 0 && <section className="panel deadlines" aria-labelledby="deadline-title">
        <h2 id="deadline-title">Tenggat terdekat</h2>
        <ul>{upcoming.map((v, i) => <li key={i}><a href={`#${v.route}`}>
          <span className="deadline-day">{parseISO(v.date).getDate()}<small>{parseISO(v.date).toLocaleDateString('id-ID', { month: 'short' })}</small></span>
          <span><b>{v.label}</b><small>{daysBetween(today, v.date)} hari lagi</small></span>
        </a></li>)}</ul>
      </section>}
    </div>
    {task && <TaskDialog initial={task} onClose={(saved) => { setTask(null); if (saved) setPickedDate(saved.date === today ? null : saved.date) }} />}
  </div>
}
