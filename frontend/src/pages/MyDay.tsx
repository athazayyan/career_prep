import { useMemo, useState } from 'react'
import { ArrowRight, Check, Pause, Play, RotateCcw } from 'lucide-react'
import { NotesBox, Progress, toast } from '../components/ui'
import { Art } from '../components/Art'
import { CalendarBoard } from '../components/CalendarBoard'
import { navigate, parseISO, todayISO, useRoute, useStore, type Track } from '../store'
import { elapsedMs, timer, useTick, useTimer } from '../timer'
import { calendarDate, dayBlocks, recommendations, trackLabel } from '../today'
import { wordEntries, wordStats } from '../wordbank'

/* Today: one focus with its timer, vocabulary progress, the month calendar with its agenda, and quick notes. */

function jakartaHour() { return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hourCycle: 'h23' }).format(new Date())) }
const longDate = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const shortWeek = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const mmss = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`

function VocabProgress() {
  const notes = useStore((s) => s.notes)
  const entries = useMemo(() => wordEntries(notes), [notes])
  const st = useMemo(() => wordStats(entries), [entries])
  const learnedPct = st.total ? Math.round((st.learned / st.total) * 100) : 0
  const peak = Math.max(1, ...st.perWeek.map((w) => w.kata + w.frasa))
  return <section className="panel vocab-progress" aria-labelledby="vocab-title">
    <div className="panel-head"><h2 id="vocab-title">Kosakata</h2><a className="text-btn" href="#/kosakata">Buka</a></div>
    <div className="vocab-numbers">
      <div><b>{st.total}</b><span>tersimpan</span></div>
      <div><b>{st.thisWeek}</b><span>minggu ini</span></div>
      <div><b>{st.streak}</b><span>hari beruntun</span></div>
    </div>
    <p className="small vocab-learned"><span>Sudah hafal</span><b>{st.learned} dari {st.total} ({learnedPct}%)</b></p>
    <Progress value={learnedPct} />
    <div className="vocab-weeks" aria-label="Kata baru per minggu, 8 minggu terakhir">
      {st.perWeek.map((w) => <span key={w.start} title={`Minggu ${shortWeek(w.start)}: ${w.kata + w.frasa}`}><i style={{ height: `${((w.kata + w.frasa) / peak) * 100}%` }} /></span>)}
    </div>
    {entries.length > 0
      ? <p className="small vocab-recent">Terbaru: {entries.slice(0, 4).map((e) => <a key={e.id} href={`#/kosakata?q=${encodeURIComponent(e.text)}`} lang="en">{e.text}</a>)}</p>
      : <p className="small muted">Belum ada kata. Cari kata pertama di halaman Kosakata.</p>}
  </section>
}

export default function MyDay() {
  const s = useStore((v) => v)
  const t = useTimer()
  useTick(t.running)
  const today = todayISO()
  const route = useRoute()
  const params = new URLSearchParams(route.split('?')[1])
  const date = calendarDate(params.get('date')) ?? today
  const draft = params.get('rencana')?.trim().slice(0, 500)
  const [recIndex, setRecIndex] = useState(0)

  const recs = recommendations(s, today)
  const rec = recs[recIndex % Math.max(1, recs.length)]
  const block = dayBlocks(s).find((b) => !s.checks[b.key])
  const focus = rec ?? { text: block?.what ?? 'Pilih langkah kecil pertamamu', why: 'Mulai dari materi yang paling dekat dengan tujuanmu.', route: block?.route ?? '/program' }
  const focusTrack: Track = focus.route.includes('ielts') ? 'ielts' : focus.route.includes('math') ? 'math' : focus.route.includes('leetcode') ? 'leetcode' : block?.track ?? 'ta'
  const focusMinutes = rec ? 25 : block?.min ?? 25

  const seconds = Math.floor(elapsedMs(t) / 1000)
  const shown = t.pomodoroMin ? Math.max(0, t.pomodoroMin * 60 - seconds) : seconds
  const h = jakartaHour()
  const greeting = h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'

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
              <span className="timer-digits">{mmss(shown)}</span>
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
      <VocabProgress />
    </div>

    <section className="today-calendar" aria-labelledby="calendar-title">
      <h2 id="calendar-title">Kalender</h2>
      <CalendarBoard key={route} initialDate={date} draftTitle={draft} onDraftClose={draft ? ((day) => navigate(`/today?date=${day}`)) : undefined} />
    </section>

    <section className="panel notes" aria-labelledby="notes-title">
      <h2 id="notes-title">Catatan cepat</h2>
      <NotesBox id="quick" placeholder="Ide kecil atau hal yang ingin diingat…" />
    </section>
  </div>
}
