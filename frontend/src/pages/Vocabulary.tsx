import { useMemo, useRef, useState, type FormEvent } from 'react'
import { BookA, Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import { Kpi } from '../components/workspace'
import { StackedBars } from '../components/Charts'
import { exportJSON, fmtDate, useBrowserSaveStatus, useRoute, useStore } from '../store'
import {
  addWord, deleteWord, findDuplicate, guessKind, saveWord, wordEntries, wordStats,
  type WordDraft, type WordEntry, type WordKind,
} from '../wordbank'
import './vocabulary.css'

type Filter = 'semua' | WordKind | 'belum' | 'hafal'
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'semua', label: 'Semua' }, { id: 'kata', label: 'Kata' }, { id: 'frasa', label: 'Frasa' },
  { id: 'belum', label: 'Belum hafal' }, { id: 'hafal', label: 'Sudah hafal' },
]
const EMPTY: WordDraft = { text: '', kind: 'kata', meaning: '', example: '', source: '' }
const shortDate = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })

function WordForm({ entries, initial, editingId, onDone, onCancel }: {
  entries: WordEntry[]; initial: WordDraft; editingId?: string; onDone: (draft: WordDraft) => void; onCancel?: () => void
}) {
  const [draft, setDraft] = useState(initial)
  const [kindTouched, setKindTouched] = useState(!!editingId)
  const textInput = useRef<HTMLInputElement>(null)
  const set = (patch: Partial<WordDraft>) => setDraft((d) => ({ ...d, ...patch }))
  const duplicate = draft.text.trim() ? findDuplicate(entries, draft.text, editingId) : undefined

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = textInput.current!
    if (!draft.text.trim() || duplicate) {
      input.setCustomValidity(duplicate ? `“${duplicate.text}” sudah ada di daftar.` : 'Tulis kata atau frasanya.')
      input.reportValidity()
      return
    }
    onDone({ ...draft, text: draft.text.trim(), meaning: draft.meaning.trim(), example: draft.example.trim(), source: draft.source.trim() })
    if (!editingId) { setDraft({ ...EMPTY, source: draft.source }); setKindTouched(false); input.focus() }
  }

  return <form className="word-form" onSubmit={submit} aria-label={editingId ? 'Ubah kata' : 'Tambah kata'}>
    <div className="word-form-top">
      <label className="field word-text">Kata atau frasa
        <input ref={textInput} required maxLength={200} placeholder="Misalnya: mitigate, take into account" value={draft.text}
          autoFocus={!!editingId}
          onChange={(e) => { e.target.setCustomValidity(''); set({ text: e.target.value, ...(kindTouched ? {} : { kind: guessKind(e.target.value) }) }) }} />
      </label>
      <div className="field">
        <span className="word-label">Jenis</span>
        <div className="seg" role="group" aria-label="Jenis">
          {(['kata', 'frasa'] as const).map((k) => <button key={k} type="button" className={draft.kind === k ? 'on' : ''} aria-pressed={draft.kind === k}
            onClick={() => { setKindTouched(true); set({ kind: k }) }}>{k === 'kata' ? 'Kata' : 'Frasa'}</button>)}
        </div>
      </div>
    </div>
    {duplicate && <p className="tiny word-dup" role="status">Sudah tercatat {fmtDate(duplicate.date)}{duplicate.meaning ? `: ${duplicate.meaning}` : ''}</p>}
    <label className="field">Arti / makna<input maxLength={1000} placeholder="Arti dalam bahasa Indonesia atau penjelasan singkat" value={draft.meaning} onChange={(e) => set({ meaning: e.target.value })} /></label>
    <label className="field">Contoh kalimat<textarea rows={2} maxLength={2000} placeholder="Kalimat tempat kamu menemukannya" value={draft.example} onChange={(e) => set({ example: e.target.value })} /></label>
    <label className="field">Sumber<input maxLength={200} list="word-sources" placeholder="Misalnya: IELTS Reading, The Economist, kuliah" value={draft.source} onChange={(e) => set({ source: e.target.value })} /></label>
    <div className="row">
      <button type="submit" className="primary">{editingId ? <><Check size={16} /> Simpan</> : <><Plus size={16} /> Tambah</>}</button>
      {onCancel && <button type="button" className="ghost" onClick={onCancel}>Batal</button>}
    </div>
  </form>
}

function WordItem({ entry, entries, editing, onEdit, onStop }: { entry: WordEntry; entries: WordEntry[]; editing: boolean; onEdit: () => void; onStop: () => void }) {
  if (editing) return <li className="word-item editing">
    <WordForm entries={entries} initial={entry} editingId={entry.id} onCancel={onStop} onDone={(draft) => { saveWord({ ...entry, ...draft }); onStop() }} />
  </li>
  return <li className="word-item" data-learned={entry.learned}>
    <div className="word-main">
      <div className="word-title">
        <strong lang="en">{entry.text}</strong>
        <span className="tag">{entry.kind}</span>
        {entry.learned && <span className="badge b-resmi">hafal</span>}
      </div>
      {entry.meaning && <p className="word-meaning">{entry.meaning}</p>}
      {entry.example && <p className="word-example" lang="en">“{entry.example}”</p>}
      <p className="tiny faint">{fmtDate(entry.date)}{entry.source && ` · ${entry.source}`}</p>
    </div>
    <div className="word-actions">
      <label className="small word-learned"><input type="checkbox" checked={entry.learned} onChange={(e) => saveWord({ ...entry, learned: e.target.checked })} /> Hafal</label>
      <button type="button" className="icon-btn" aria-label={`Ubah ${entry.text}`} title="Ubah" onClick={onEdit}><Pencil size={15} /></button>
      <button type="button" className="icon-btn" aria-label={`Hapus ${entry.text}`} title="Hapus" onClick={() => { if (window.confirm(`Hapus “${entry.text}”?`)) deleteWord(entry.id) }}><Trash2 size={15} /></button>
    </div>
  </li>
}

export default function Vocabulary() {
  const notes = useStore((s) => s.notes)
  const savedInBrowser = useBrowserSaveStatus()
  const entries = useMemo(() => wordEntries(notes), [notes])
  const stats = useMemo(() => wordStats(entries), [entries])
  const sources = useMemo(() => [...new Set(entries.map((e) => e.source.trim()).filter(Boolean))], [entries])
  const routeQuery = new URLSearchParams(useRoute().split('?')[1]).get('q') ?? ''
  const [q, setQ] = useState(routeQuery)
  const [filter, setFilter] = useState<Filter>('semua')
  // Follow a new ?q= from global search even when this page is already open, and show it whatever the filter.
  const [prevRouteQuery, setPrevRouteQuery] = useState(routeQuery)
  if (prevRouteQuery !== routeQuery) { setPrevRouteQuery(routeQuery); setQ(routeQuery); setFilter('semua') }
  const [editing, setEditing] = useState<string | null>(null)

  const visible = useMemo(() => {
    const words = q.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
    return entries.filter((e) => {
      if (filter === 'kata' || filter === 'frasa') { if (e.kind !== filter) return false }
      else if (filter === 'hafal' && !e.learned) return false
      else if (filter === 'belum' && e.learned) return false
      const hay = `${e.text} ${e.meaning} ${e.example} ${e.source}`.toLocaleLowerCase()
      return words.every((w) => hay.includes(w))
    })
  }, [entries, q, filter])

  const learnedPct = stats.total ? Math.round((stats.learned / stats.total) * 100) : 0
  const chart = stats.perWeek.map((w) => ({ label: shortDate(w.start), values: { kata: w.kata, frasa: w.frasa } }))

  return <div className="vocab-page">
    <header className="vocab-heading">
      <div><h1>Kosakata</h1><p>Catat kata dan frasa baru yang kamu temukan saat membaca, mendengar, atau belajar.</p></div>
    </header>
    {!savedInBrowser && <p className="vocab-warning" role="status">Browser gagal menyimpan perubahan. <button className="ghost sm" type="button" onClick={exportJSON}>Unduh cadangan</button></p>}

    <section aria-label="Statistik kosakata" className="grid g4 mb">
      <Kpi label="Total temuan" value={stats.total} sub={`${stats.kata} kata · ${stats.frasa} frasa`} />
      <Kpi label="Minggu ini" value={stats.thisWeek} unit="baru" sub={`Hari ini ${stats.today}`} />
      <Kpi label="Sudah hafal" value={learnedPct} unit="%" sub={`${stats.learned} dari ${stats.total}`} />
      <Kpi label="Beruntun" value={stats.streak} unit="hari" sub={stats.streak ? 'hari berturut-turut menambah' : 'tambah satu hari ini'} />
    </section>

    <div className="grid g-main mb">
      <section className="card" aria-labelledby="word-add-title">
        <div className="card-head"><h2 id="word-add-title">Tambah temuan baru</h2></div>
        <WordForm entries={entries} initial={EMPTY} onDone={(draft) => addWord(draft)} />
        <datalist id="word-sources">{sources.map((s) => <option key={s} value={s} />)}</datalist>
      </section>
      <section className="card" aria-labelledby="word-chart-title">
        <div className="card-head"><h2 id="word-chart-title">Temuan per minggu</h2><span className="tiny faint">8 minggu terakhir</span></div>
        {stats.total
          ? <StackedBars data={chart} keys={['kata', 'frasa']} labels={{ kata: 'Kata', frasa: 'Frasa' }} height={180} />
          : <div className="empty">Belum ada data. Grafik muncul setelah kamu menambah kata pertama.</div>}
        {stats.topSources.length > 0 && <div className="word-sources">
          <b className="small">Sumber terbanyak</b>
          <ul>{stats.topSources.map(([s, n]) => <li key={s}><span>{s}</span><span className="num">{n}</span></li>)}</ul>
        </div>}
      </section>
    </div>

    <section className="card" aria-labelledby="word-list-title">
      <div className="card-head">
        <h2 id="word-list-title">Daftar ({visible.length}{visible.length !== stats.total ? ` dari ${stats.total}` : ''})</h2>
      </div>
      <div className="word-toolbar">
        <div className="word-search">
          <input type="search" aria-label="Cari kosakata" placeholder="Cari kata, arti, contoh, atau sumber…" value={q} onChange={(e) => setQ(e.target.value)} />
          {q && <button type="button" className="icon-btn" aria-label="Hapus pencarian" onClick={() => setQ('')}><X size={14} /></button>}
        </div>
        <div className="row" role="group" aria-label="Filter kosakata">
          {FILTERS.map((f) => <button key={f.id} type="button" className={`sm ${filter === f.id ? 'on' : ''}`} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>)}
        </div>
      </div>
      {entries.length === 0
        ? <div className="vocab-empty"><BookA size={32} strokeWidth={1.5} /><h2>Belum ada kosakata</h2><p>Tulis kata atau frasa pertama di formulir di atas.</p></div>
        : visible.length === 0
          ? <p className="small muted">Tidak ada yang cocok dengan pencarian atau filter ini.</p>
          : <ul className="word-list">{visible.map((e) => <WordItem key={e.id} entry={e} entries={entries} editing={editing === e.id} onEdit={() => setEditing(e.id)} onStop={() => setEditing(null)} />)}</ul>}
    </section>
  </div>
}
