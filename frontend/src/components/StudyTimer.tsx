import { useEffect } from 'react'
import { TRACKS, type Track } from '../store'
import { checkPomodoro, elapsedMs, timer, useTick, useTimer } from '../timer'
import { fmtTime } from './Tryout'
import { toast } from './ui'

function beep() {
  try {
    const ctx = new AudioContext()
    const o = ctx.createOscillator()
    o.frequency.value = 660
    o.connect(ctx.destination)
    o.start()
    setTimeout(() => { o.stop(); ctx.close() }, 400)
  } catch { /* audio blocked */ }
}

export function StudyTimer({ compact }: { compact?: boolean }) {
  const s = useTimer()
  useTick(s.running)
  const sec = Math.floor(elapsedMs(s) / 1000)
  useEffect(() => {
    checkPomodoro(() => { beep(); toast(`Pomodoro ${s.pomodoroMin} menit selesai. Istirahat 5 menit, lalu simpan sesi.`) })
  })
  const remaining = s.pomodoroMin ? Math.max(0, s.pomodoroMin * 60 - sec) : null
  const finish = () => {
    const m = timer.finish()
    toast(m >= 1 ? `Sesi ${m} menit dicatat (${TRACKS.find((x) => x.id === s.track)?.label})` : 'Sesi < 1 menit tidak dicatat')
  }

  if (compact) {
    return (
      <span className="num" title="Timer belajar">{fmtTime(sec)}</span>
    )
  }
  return (
    <div className="stack">
      <div style={{ fontSize: '2.4rem', fontWeight: 700, textAlign: 'center' }} className="num">{fmtTime(sec)}</div>
      {remaining !== null && <div className="small muted" style={{ textAlign: 'center' }}>Pomodoro: sisa {fmtTime(remaining)}</div>}
      <div className="row" style={{ justifyContent: 'center' }}>
        {s.running ? <button onClick={timer.pause}>Jeda</button> : <button className="primary" onClick={timer.start}>{sec > 0 ? 'Lanjut' : 'Mulai'}</button>}
        <button onClick={finish} disabled={sec < 1}>Selesai & simpan</button>
        <button className="ghost" onClick={timer.reset} disabled={sec < 1}>Reset</button>
      </div>
      <label className="small">Track
        <select value={s.track} onChange={(e) => timer.setTrack(e.target.value as Track)}>
          {TRACKS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      </label>
      <label className="small">Apa yang dikerjakan (opsional)
        <input value={s.label} onChange={(e) => timer.setLabel(e.target.value)} placeholder="mis. Writing Task 2, LC sliding window" />
      </label>
      <label className="small">Mode
        <select value={s.pomodoroMin} onChange={(e) => timer.setPomodoro(Number(e.target.value))}>
          <option value={0}>Stopwatch</option><option value={25}>Pomodoro 25 menit</option><option value={50}>Pomodoro 50 menit</option><option value={90}>Deep work 90 menit</option>
        </select>
      </label>
    </div>
  )
}
