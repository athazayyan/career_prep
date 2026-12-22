import { useEffect, useRef, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { getState, setState, TRACKS, type Priority, type Task, type Track } from '../store'
import { toast } from './ui'

export function TaskDialog({ initial, onClose }: { initial: Task; onClose: (saved?: Task) => void }) {
  const [task, setTask] = useState(initial)
  const [editing] = useState(() => getState().tasks.some((item) => item.id === initial.id))
  const titleField = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const element = document.activeElement
    titleField.current?.focus()
    return () => { if (element instanceof HTMLElement && element.isConnected) element.focus() }
  }, [])

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const title = task.title.trim()
    if (!title) {
      titleField.current?.setCustomValidity('Masukkan judul kegiatan.')
      titleField.current?.reportValidity()
      return
    }
    const saved = { ...task, title, note: task.note?.trim() }
    setState((state) => {
      const existing = state.tasks.find((item) => item.id === task.id)
      const tasks = existing
        ? state.tasks.map((item) => item.id === task.id ? { ...saved, done: item.done, order: item.order } : item)
        : [...state.tasks, { ...saved, order: state.tasks.length }]
      return { ...state, tasks }
    })
    onClose(saved)
    toast('Tugas disimpan')
  }

  return <>
    <div className="overlay" onClick={() => onClose()} />
    <form className="modal task-modal stack" role="dialog" aria-modal="true" aria-label="Edit agenda" onSubmit={save} onKeyDown={(e) => { if (e.key === 'Escape') onClose() }}>
      <div className="spread"><h2>{editing ? 'Rencana kegiatan' : 'Tambah kegiatan'}</h2><button type="button" className="icon-btn" aria-label="Tutup" onClick={() => onClose()}><X size={18} /></button></div>
      <label>Judul<input ref={titleField} required maxLength={500} value={task.title} onChange={(e) => { e.target.setCustomValidity(''); setTask({ ...task, title: e.target.value }) }} /></label>
      <div className="grid g2">
        <label>Tanggal<input required type="date" value={task.date} onChange={(e) => setTask({ ...task, date: e.target.value })} /></label>
        <label>Durasi (menit)<input required type="number" min={1} max={1440} value={task.minutes} onChange={(e) => setTask({ ...task, minutes: Number(e.target.value) })} /></label>
      </div>
      <div className="grid g2">
        <label>Subjek<select value={task.track} onChange={(e) => setTask({ ...task, track: e.target.value as Track })}>{TRACKS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <label>Prioritas<select value={task.priority} onChange={(e) => setTask({ ...task, priority: e.target.value as Priority })}><option value="tinggi">Tinggi</option><option value="sedang">Sedang</option><option value="rendah">Rendah</option></select></label>
      </div>
      <label>Catatan (opsional)<textarea rows={2} maxLength={5000} value={task.note ?? ''} onChange={(e) => setTask({ ...task, note: e.target.value })} /></label>
      <div className="spread">
        {editing ? <button type="button" className="ghost danger" onClick={() => {
          setState((state) => ({ ...state, tasks: state.tasks.filter((item) => item.id !== task.id) }))
          onClose()
        }}>Hapus tugas</button> : <button type="button" className="ghost" onClick={() => onClose()}>Batal</button>}
        <button className="primary" type="submit">Simpan tugas</button>
      </div>
    </form>
  </>
}
