import { useState } from 'react'
import { Card, PageHead, PriorityBadge, toast } from '../components/ui'
import { StudyTimer } from '../components/StudyTimer'
import { addDays, fmtDate, logSession, setState, todayISO, TRACKS, uid, useStore, type Priority, type Task, type Track } from '../store'

const empty = (): Omit<Task, 'id'> => ({ title: '', date: todayISO(), minutes: 60, track: 'ielts', priority: 'sedang', done: false, note: '' })
const PRIO_ORDER: Record<Priority, number> = { tinggi: 0, sedang: 1, rendah: 2 }

export default function PlannerPage() {
  const tasks = useStore((s) => s.tasks)
  const sessions = useStore((s) => s.sessions)
  const [f, setF] = useState(empty())
  const [editing, setEditing] = useState<string | null>(null)
  const [range, setRange] = useState<'hari' | 'minggu' | 'telat' | 'semua' | 'selesai'>('hari')
  const [prio, setPrio] = useState<'all' | Priority>('all')
  const [track, setTrack] = useState<'all' | Track>('all')
  const today = todayISO()
  const weekEnd = addDays(today, 6)

  const save = () => {
    if (!f.title.trim()) { toast('Judul tugas wajib diisi'); return }
    setState((s) => ({
      ...s,
      tasks: editing ? s.tasks.map((t) => (t.id === editing ? { ...t, ...f } : t)) : [...s.tasks, { ...f, id: uid() }],
    }))
    toast(editing ? 'Tugas diperbarui' : 'Tugas ditambahkan')
    setF(empty()); setEditing(null)
  }
  const toggle = (t: Task) => {
    setState((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) }))
    if (!t.done && confirm(`Catat ${t.minutes} menit belajar (${TRACKS.find((x) => x.id === t.track)?.label}) untuk tugas ini?`)) logSession(t.minutes, t.track, t.title)
  }
  const del = (id: string) => { if (confirm('Hapus tugas ini?')) setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) })) }
  const moveTomorrow = (t: Task) => setState((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === t.id ? { ...x, date: addDays(today, 1) } : x)) }))

  const list = tasks
    .filter((t) => {
      if (range === 'hari') return t.date === today && !t.done
      if (range === 'minggu') return t.date >= today && t.date <= weekEnd && !t.done
      if (range === 'telat') return t.date < today && !t.done
      if (range === 'selesai') return t.done
      return true
    })
    .filter((t) => (prio === 'all' || t.priority === prio) && (track === 'all' || t.track === track))
    .sort((a, b) => a.date.localeCompare(b.date) || PRIO_ORDER[a.priority] - PRIO_ORDER[b.priority])

  const overdue = tasks.filter((t) => t.date < today && !t.done).length
  const todayMin = sessions.filter((s) => s.date === today).reduce((a, b) => a + b.minutes, 0)
  const recent = [...sessions].reverse().slice(0, 8)

  return (
    <div>
      <PageHead id="planner" title="Study Planner" sub="Tugas harian dengan prioritas & track, timer belajar/pomodoro yang mencatat jam ke Analytics." />
      <div className="two-col">
        <div className="stack">
          <Card title={editing ? 'Edit tugas' : 'Tambah tugas'}>
            <div className="stack">
              <input placeholder="Judul tugas, mis. Writing Task 2 topik transportasi" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && save()} />
              <div className="row">
                <input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
                <label className="small">Menit <input type="number" min={5} step={5} style={{ width: 80 }} value={f.minutes} onChange={(e) => setF({ ...f, minutes: Number(e.target.value) })} /></label>
                <select value={f.track} onChange={(e) => setF({ ...f, track: e.target.value as Track })}>{TRACKS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select>
                <select value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value as Priority })}>
                  <option value="tinggi">Prioritas tinggi</option><option value="sedang">Sedang</option><option value="rendah">Rendah</option>
                </select>
              </div>
              <input placeholder="Catatan (opsional)" value={f.note ?? ''} onChange={(e) => setF({ ...f, note: e.target.value })} />
              <div className="row">
                <button className="primary" onClick={save}>{editing ? 'Simpan perubahan' : 'Tambah'}</button>
                {editing && <button className="ghost" onClick={() => { setEditing(null); setF(empty()) }}>Batal</button>}
              </div>
            </div>
          </Card>

          <Card title="Daftar tugas" right={overdue > 0 ? <span className="badge b-tinggi">{overdue} terlambat</span> : undefined}>
            <div className="row mb">
              {([['hari', 'Hari ini'], ['minggu', '7 hari'], ['telat', 'Terlambat'], ['semua', 'Semua'], ['selesai', 'Selesai']] as const).map(([id, l]) => (
                <button key={id} className={`sm ${range === id ? 'on' : ''}`} onClick={() => setRange(id)}>{l}</button>
              ))}
              <select value={prio} onChange={(e) => setPrio(e.target.value as typeof prio)}><option value="all">Semua prioritas</option><option value="tinggi">Tinggi</option><option value="sedang">Sedang</option><option value="rendah">Rendah</option></select>
              <select value={track} onChange={(e) => setTrack(e.target.value as typeof track)}><option value="all">Semua track</option>{TRACKS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select>
            </div>
            {list.length === 0 ? <div className="empty">Tidak ada tugas di filter ini.</div> : (
              <ul className="checklist">
                {list.map((t) => (
                  <li key={t.id} className={t.done ? 'done' : ''}>
                    <input type="checkbox" checked={t.done} onChange={() => toggle(t)} aria-label={`Selesai: ${t.title}`} />
                    <div style={{ flex: 1 }}>
                      <div className="spread">
                        <span className="ct">{t.title}</span>
                        <span className="row" style={{ gap: 4 }}>
                          <PriorityBadge p={t.priority} />
                          <button className="sm ghost" onClick={() => { setEditing(t.id); setF({ title: t.title, date: t.date, minutes: t.minutes, track: t.track, priority: t.priority, done: t.done, note: t.note }) }}>Edit</button>
                          {!t.done && t.date <= today && <button className="sm ghost" onClick={() => moveTomorrow(t)} title="Pindah ke besok">→ Besok</button>}
                          <button className="sm ghost danger" onClick={() => del(t.id)}>Hapus</button>
                        </span>
                      </div>
                      <span className="hint">{fmtDate(t.date)} · {t.minutes} mnt · {TRACKS.find((x) => x.id === t.track)?.label}{t.note ? ` · ${t.note}` : ''}{t.date < today && !t.done ? ' · terlambat' : ''}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="stack">
          <Card title="Timer belajar"><StudyTimer /></Card>
          <Card title="Sesi terakhir" right={<span className="small muted">Hari ini: {todayMin} mnt</span>}>
            {recent.length === 0 ? <div className="empty">Belum ada sesi tercatat.</div> : (
              <table className="small">
                <tbody>
                  {recent.map((s) => (
                    <tr key={s.id}>
                      <td className="num">{fmtDate(s.date)}</td><td>{TRACKS.find((x) => x.id === s.track)?.label}</td><td className="num">{s.minutes} mnt</td>
                      <td><button className="sm ghost danger" title="Hapus sesi" onClick={() => setState((st) => ({ ...st, sessions: st.sessions.filter((x) => x.id !== s.id) }))}>×</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <ManualLog />
          </Card>
        </div>
      </div>
    </div>
  )
}

function ManualLog() {
  const [m, setM] = useState(30)
  const [t, setT] = useState<Track>('ta')
  return (
    <div className="row mt small">
      Catat manual:
      <input type="number" min={5} step={5} value={m} style={{ width: 70 }} onChange={(e) => setM(Number(e.target.value))} /> mnt
      <select value={t} onChange={(e) => setT(e.target.value as Track)}>{TRACKS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select>
      <button className="sm" onClick={() => { logSession(m, t, 'manual'); toast('Sesi dicatat') }}>Catat</button>
    </div>
  )
}
