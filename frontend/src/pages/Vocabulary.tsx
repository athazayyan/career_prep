import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { BookA, Check, Pencil, Plus, Search, Trash2, Volume2, X } from 'lucide-react'
import { toast } from '../components/ui'
import { lookup, normalWord, suggest, type LookupResult } from '../dictionary'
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

/** Look a word up in the online dictionaries, then save it to the word bank in one click. */
function Lookup({ entries }: { entries: WordEntry[] }) {
  const [text, setText] = useState('')
  const [typed, setTyped] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<LookupResult | null>(null)
  const [askedWord, setAskedWord] = useState('')
  const asked = useRef('')

  useEffect(() => {
    const q = text.trim()
    if (q.length < 2 || normalWord(q) === asked.current) return
    const ctrl = new AbortController()
    const t = setTimeout(() => { suggest(q, ctrl.signal).then(setTyped, () => {}) }, 250)
    return () => { clearTimeout(t); ctrl.abort() }
  }, [text])

  const run = async (word: string) => {
    const w = normalWord(word)
    if (!w) return
    asked.current = w
    setAskedWord(w); setText(w); setTyped([]); setBusy(true)
    const r = await lookup(w)
    if (asked.current === w) { setResult(r); setBusy(false) }
  }
  const entry = result?.status === 'found' ? result.entry : null
  const saved = entry ? findDuplicate(entries, entry.word) : undefined
  const save = () => {
    if (!entry) return
    const first = entry.senses[0]
    addWord({
      text: entry.word, kind: guessKind(entry.word),
      meaning: [entry.translation, first?.definition].filter(Boolean).join(' — ').slice(0, 1000),
      example: (entry.senses.find((x) => x.example)?.example ?? '').slice(0, 2000), source: 'Kamus',
    })
    toast(`“${entry.word}” disimpan`)
  }
  const chips = (words: string[]) => <span className="lookup-chips">{words.map((w) => <button key={w} type="button" className="sm" lang="en" onClick={() => void run(w)}>{w}</button>)}</span>

  return <section className="card lookup" aria-labelledby="lookup-title">
    <h2 id="lookup-title">Cari kata</h2>
    <form className="lookup-form" role="search" onSubmit={(e) => { e.preventDefault(); void run(text) }}>
      <input type="search" lang="en" autoComplete="off" spellCheck={false} aria-label="Cari kata bahasa Inggris" placeholder="Ketik kata bahasa Inggris, misalnya business" value={text}
        onChange={(e) => { setText(e.target.value); if (!e.target.value.trim()) setTyped([]) }} />
      <button className="primary" type="submit" disabled={!text.trim() || busy}><Search size={16} /> Cari</button>
    </form>
    {typed.length > 0 && !busy && normalWord(text) !== askedWord && <p className="lookup-typed">Saran: {chips(typed)}</p>}

    <div aria-live="polite">
      {busy && <p className="muted">Mencari “{askedWord}”…</p>}
      {!busy && result?.status === 'error' && <p className="callout warn small">Kamus online tidak bisa dihubungi. Periksa koneksi internet lalu coba lagi.</p>}
      {!busy && result?.status === 'notfound' && <div className="lookup-miss">
        <p className="lookup-miss-title">“<b lang="en">{result.word}</b>” tidak ditemukan di kamus.</p>
        {result.suggestions.length > 0 ? <p>Maksud kamu: {chips(result.suggestions)}</p> : <p className="small muted">Periksa ejaannya, atau tulis sendiri lewat “Tambah manual”.</p>}
      </div>}
      {!busy && entry && <article className="lookup-result" lang="en">
        <div className="lookup-head">
          <h3>{entry.word}</h3>
          {entry.phonetic && <span className="lookup-phon">{entry.phonetic}</span>}
          {entry.audio && <button type="button" className="icon-btn" aria-label={`Dengarkan pengucapan ${entry.word}`} onClick={() => { void new Audio(entry.audio).play().catch(() => {}) }}><Volume2 size={18} /></button>}
        </div>
        {entry.translation && <p className="lookup-tr" lang="id"><span>Arti</span> {entry.translation}</p>}
        {entry.senses.length > 0 && <ol className="lookup-senses">{entry.senses.map((x, i) => <li key={i}>
          <span className="lookup-pos" lang="id">{x.pos}</span> {x.definition}
          {x.example && <q>{x.example}</q>}
        </li>)}</ol>}
        {entry.synonyms.length > 0 && <p className="lookup-rel"><span lang="id">Kata lain</span> {chips(entry.synonyms)}</p>}
        {entry.antonyms.length > 0 && <p className="lookup-rel"><span lang="id">Lawan kata</span> {chips(entry.antonyms)}</p>}
        <div className="row" lang="id">
          {saved ? <span className="small muted"><Check size={15} /> Sudah ada di daftarmu</span> : <button type="button" className="primary" onClick={save}><Plus size={16} /> Simpan ke kosakata</button>}
        </div>
      </article>}
    </div>
    <p className="tiny faint lookup-note">Kata yang dicari dikirim ke Free Dictionary API, Datamuse, dan MyMemory.</p>
  </section>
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

  return <div className="vocab-page">
    <header className="vocab-heading">
      <h1>Kosakata</h1>
      <p aria-label="Statistik kosakata" role="region">{stats.total} tersimpan · {stats.kata} kata · {stats.frasa} frasa · {stats.learned} dari {stats.total} sudah hafal</p>
    </header>
    {!savedInBrowser && <p className="vocab-warning" role="status">Browser gagal menyimpan perubahan. <button className="ghost sm" type="button" onClick={exportJSON}>Unduh cadangan</button></p>}

    <Lookup entries={entries} />

    <details className="card manual-add">
      <summary>Tambah manual</summary>
      <WordForm entries={entries} initial={EMPTY} onDone={(draft) => addWord(draft)} />
      <datalist id="word-sources">{sources.map((s) => <option key={s} value={s} />)}</datalist>
    </details>

    <section className="card" aria-labelledby="word-list-title">
      <div className="card-head">
        <h2 id="word-list-title">Daftarku ({visible.length}{visible.length !== stats.total ? ` dari ${stats.total}` : ''})</h2>
      </div>
      <div className="word-toolbar">
        <div className="word-search">
          <input type="search" aria-label="Cari kosakata" placeholder="Cari di daftarku…" value={q} onChange={(e) => setQ(e.target.value)} />
          {q && <button type="button" className="icon-btn" aria-label="Hapus pencarian" onClick={() => setQ('')}><X size={14} /></button>}
        </div>
        <div className="row" role="group" aria-label="Filter kosakata">
          {FILTERS.map((f) => <button key={f.id} type="button" className={`sm ${filter === f.id ? 'on' : ''}`} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>)}
        </div>
      </div>
      {entries.length === 0
        ? <div className="vocab-empty"><BookA size={32} strokeWidth={1.5} /><h2>Belum ada kosakata</h2><p>Cari kata di atas lalu simpan, atau tulis sendiri.</p></div>
        : visible.length === 0
          ? <p className="small muted">Tidak ada yang cocok dengan pencarian atau filter ini.</p>
          : <ul className="word-list">{visible.map((e) => <WordItem key={e.id} entry={e} entries={entries} editing={editing === e.id} onEdit={() => setEditing(e.id)} onStop={() => setEditing(null)} />)}</ul>}
    </section>
  </div>
}
