import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, NotebookPen, PenLine, Plus, Trash2, Type } from 'lucide-react'
import { InkPad } from '../components/InkPad'
import {
  createCategory, createNote, deleteNote, notebookCategories, notebookPages, notebookStrokes,
  noteRoute, noteText, saveNotePage, saveNoteText, type NotePage,
} from '../notebook'
import { exportJSON, fmtDate, navigate, useBrowserSaveStatus, useRoute, useStore } from '../store'
import './notebook.css'

const UNCATEGORIZED = 'Tanpa kategori'
const titleOf = (note: NotePage) => note.title.trim() || 'Catatan tanpa judul'

function NoteEditor({ note, onNewCategory }: { note: NotePage; onNewCategory: () => void }) {
  const notes = useStore((state) => state.notes)
  const theme = useStore((state) => state.theme)
  const categories = useMemo(() => notebookCategories(notes), [notes])
  const strokes = useMemo(() => notebookStrokes(notes, note.id), [notes, note.id])
  const body = noteText(notes, note.id)
  const [mode, setMode] = useState<'text' | 'ink'>(() => strokes.length && !body ? 'ink' : 'text')

  return <section className="note-editor" aria-label="Editor catatan">
    <div className="note-title-row">
      <input className="note-title" aria-label="Judul catatan" placeholder="Judul catatan" maxLength={160} value={note.title} onChange={(e) => saveNotePage({ ...note, title: e.target.value })} />
      <button type="button" className="icon-btn" aria-label="Hapus catatan" title="Hapus catatan" onClick={() => {
        if (window.confirm(`Hapus “${titleOf(note)}” beserta teks dan tulisan tangannya?`)) {
          deleteNote(note.id)
          navigate('/notes')
        }
      }}><Trash2 size={17} /></button>
    </div>
    <div className="note-fields">
      <label>Kategori
        <select value={note.category} onChange={(e) => {
          if (e.target.value === '+') onNewCategory()
          else saveNotePage({ ...note, category: e.target.value })
        }}>
          <option value="">{UNCATEGORIZED}</option>
          {note.category && !categories.some(({ id }) => id === note.category) && <option value={note.category}>{UNCATEGORIZED}</option>}
          {categories.map(({ id, value }) => <option key={id} value={id}>{value}</option>)}
          <option value="+">+ Buat kategori</option>
        </select>
      </label>
      <label>Tanggal<input type="date" value={note.date} onChange={(e) => { if (e.target.value) saveNotePage({ ...note, date: e.target.value }) }} /></label>
    </div>
    <div className="note-modes">
      <div className="note-mode-buttons" role="group" aria-label="Cara menulis">
        <button type="button" aria-pressed={mode === 'text'} onClick={() => setMode('text')}><Type size={17} /> Teks</button>
        <button type="button" aria-pressed={mode === 'ink'} onClick={() => setMode('ink')}><PenLine size={17} /> Tulis tangan</button>
      </div>
      <span className="tiny muted">Simpan otomatis</span>
    </div>
    {mode === 'text'
      ? <textarea className="note-body" aria-label="Isi catatan" placeholder="Tulis ringkasan, pertanyaan, atau hal yang ingin diingat…" value={body} maxLength={60_000} onChange={(e) => saveNoteText(note.id, e.target.value)} />
      : <InkPad noteId={note.id} strokes={strokes} theme={theme} />}
  </section>
}

export default function Notebook() {
  const notes = useStore((state) => state.notes)
  const savedInBrowser = useBrowserSaveStatus()
  const route = useRoute()
  const categories = useMemo(() => notebookCategories(notes), [notes])
  const pages = useMemo(() => notebookPages(notes), [notes])
  const [filter, setFilter] = useState('*')
  const [categoryForm, setCategoryForm] = useState<'list' | 'editor' | null>(null)
  const categoryName = useRef<HTMLInputElement>(null)
  const selectedId = new URLSearchParams(route.split('?')[1]).get('id')
  useEffect(() => { window.scrollTo(0, 0) }, [selectedId])
  const selected = pages.find((note) => note.id === selectedId)
  const visiblePages = pages.filter((note) => filter === '*' || note.category === filter)

  function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = categoryName.current
    if (!input) return
    const name = input.value.trim()
    if (!name || name.toLocaleLowerCase('id') === UNCATEGORIZED.toLocaleLowerCase('id')
      || categories.some(({ value }) => value.toLocaleLowerCase('id') === name.toLocaleLowerCase('id'))) {
      input.setCustomValidity(name ? 'Nama kategori sudah dipakai.' : 'Masukkan nama kategori.')
      input.reportValidity()
      return
    }
    const id = createCategory(name)
    if (categoryForm === 'editor' && selected) saveNotePage({ ...selected, category: id })
    setFilter(id)
    setCategoryForm(null)
  }

  return <div className="notebook-page">
    <header className="notebook-heading">
      <div><h1>Catatan</h1><p>Simpan rangkuman, ide, dan tulisan tanganmu.</p></div>
      <button type="button" className="primary" onClick={() => navigate(noteRoute(createNote(filter === '*' ? '' : filter)))}><Plus size={17} /> Catatan baru</button>
    </header>
    {!savedInBrowser && <p className="note-save-warning" role="status">Browser gagal menyimpan perubahan. <button className="ghost sm" type="button" onClick={exportJSON}>Unduh cadangan</button></p>}
    {categoryForm && <form className="category-form" onSubmit={addCategory}>
      <label>Nama kategori<input ref={categoryName} autoFocus required maxLength={60} placeholder="Misalnya IELTS" onChange={(e) => e.target.setCustomValidity('')} /></label>
      <button className="primary" type="submit">Simpan kategori</button>
      <button className="ghost" type="button" onClick={() => setCategoryForm(null)}>Batal</button>
    </form>}
    {selected && <a className="notes-back" href="#/notes"><ArrowLeft size={17} /> Daftar catatan</a>}
    <div className="notebook-layout" data-editing={!!selected}>
      <aside className="note-list" aria-label="Daftar catatan">
        <div className="note-filter">
          <select aria-label="Filter kategori" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="*">Semua kategori</option>
            <option value="">{UNCATEGORIZED}</option>
            {categories.map(({ id, value }) => <option key={id} value={id}>{value}</option>)}
          </select>
          <button type="button" className="icon-btn" aria-label="Tambah kategori" title="Tambah kategori" onClick={() => setCategoryForm('list')}><Plus size={19} /></button>
        </div>
        {visiblePages.length === 0 && <p className="small muted">{pages.length ? 'Belum ada catatan di kategori ini.' : 'Belum ada catatan.'}</p>}
        <ul className="note-entries">{visiblePages.map((note) => <li key={note.id}>
          <a href={`#${noteRoute(note.id)}`} aria-current={note.id === selectedId ? 'page' : undefined}>
            <strong>{titleOf(note)}</strong>
            <time dateTime={note.date}>{fmtDate(note.date)}</time>
          </a>
        </li>)}</ul>
      </aside>
      {selected
        ? <NoteEditor key={selected.id} note={selected} onNewCategory={() => setCategoryForm('editor')} />
        : <section className="notebook-empty"><NotebookPen size={32} strokeWidth={1.5} /><h2>{selectedId ? 'Catatan tidak ditemukan' : pages.length ? 'Pilih catatan' : 'Buat catatan pertamamu'}</h2><p>{pages.length ? 'Pilih dari daftar atau mulai catatan baru.' : 'Kamu bisa mengetik dan menulis tangan di catatan yang sama.'}</p></section>}
    </div>
  </div>
}
