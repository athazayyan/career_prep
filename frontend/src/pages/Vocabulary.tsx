import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { BookA, Check, Pencil, Plus, Search, Trash2, Volume2, X } from 'lucide-react'
import { toast } from '../components/ui'
import { lookup, normalWord, similarWords, suggest, type LookupResult } from '../dictionary'
import { exportJSON, fmtDate, useBrowserSaveStatus, useRoute, useStore } from '../store'
import {
  addWord, deleteWord, examplesOf, findDuplicate, guessKind, saveWord, wordEntries, wordsByDay, wordStats,
  type WordDraft, type WordEntry, type WordKind,
} from '../wordbank'
import './vocabulary.css'

type Filter = 'semua' | WordKind | 'belum' | 'hafal'
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'semua', label: 'Semua' }, { id: 'kata', label: 'Kata' }, { id: 'frasa', label: 'Frasa' },
  { id: 'belum', label: 'Belum hafal' }, { id: 'hafal', label: 'Sudah hafal' },
]
const EMPTY: WordDraft = { text: '', kind: 'kata', meaning: '', example: '', examples: [''], source: '' }
const dayLabel = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const splitWords = (t: string) => t.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 12)

/** Any number of example sentences: add, edit, remove. */
function ExamplesEditor({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const list = value.length ? value : ['']
  return <div className="examples-editor" role="group" aria-label="Contoh kalimat">
    <span className="word-label">Contoh kalimat</span>
    {list.map((ex, i) => <div key={i} className="example-row">
      <textarea rows={2} maxLength={2000} lang="en" aria-label={`Contoh kalimat ${i + 1}`} placeholder="Kalimat tempat kamu menemukannya" value={ex}
        onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))} />
      {list.length > 1 && <button type="button" className="icon-btn" aria-label={`Hapus contoh kalimat ${i + 1}`} onClick={() => onChange(list.filter((_, j) => j !== i))}><X size={15} /></button>}
    </div>)}
    <button type="button" className="sm" onClick={() => onChange([...list, ''])}><Plus size={14} /> Tambah contoh kalimat</button>
  </div>
}

function WordForm({ entries, initial, editingId, onDone, onCancel }: {
  entries: WordEntry[]; initial: WordDraft; editingId?: string; onDone: (draft: WordDraft) => void; onCancel?: () => void
}) {
  const [draft, setDraft] = useState<WordDraft>({ ...initial, examples: examplesOf(initial).length ? examplesOf(initial) : [''] })
  const [similar, setSimilar] = useState((initial.synonyms ?? []).join(', '))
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
    // Left empty on a new word, the similar words are looked up automatically after saving.
    const synonyms = similar.trim() ? splitWords(similar) : editingId ? [] : undefined
    onDone({ ...draft, text: draft.text.trim(), meaning: draft.meaning.trim(), source: draft.source.trim(), synonyms })
    if (!editingId) { setDraft({ ...EMPTY, source: draft.source }); setSimilar(''); setKindTouched(false); input.focus() }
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
    <ExamplesEditor value={examplesOf(draft)} onChange={(examples) => set({ examples, example: examples[0] ?? '' })} />
    <label className="field">Kata mirip<input maxLength={400} lang="en" placeholder={editingId ? 'Pisahkan dengan koma' : 'Kosongkan, nanti terisi otomatis'} value={similar} onChange={(e) => setSimilar(e.target.value)} /></label>
    <label className="field">Sumber<input maxLength={200} list="word-sources" placeholder="Misalnya: IELTS Reading, The Economist, kuliah" value={draft.source} onChange={(e) => set({ source: e.target.value })} /></label>
    <div className="row">
      <button type="submit" className="primary">{editingId ? <><Check size={16} /> Simpan</> : <><Plus size={16} /> Tambah</>}</button>
      {onCancel && <button type="button" className="ghost" onClick={onCancel}>Batal</button>}
    </div>
  </form>
}

function WordItem({ entry, entries, editing, onEdit, onStop, onLookup }: { entry: WordEntry; entries: WordEntry[]; editing: boolean; onEdit: () => void; onStop: () => void; onLookup: (w: string) => void }) {
  if (editing) return <li className="word-item editing">
    <WordForm entries={entries} initial={entry} editingId={entry.id} onCancel={onStop} onDone={(draft) => { saveWord({ ...entry, ...draft }); onStop() }} />
  </li>
  const examples = examplesOf(entry)
  return <li className="word-item" data-learned={entry.learned}>
    <div className="word-main">
      <div className="word-title">
        <strong lang="en">{entry.text}</strong>
        <span className="tag">{entry.kind}</span>
        {entry.learned && <span className="badge b-resmi">hafal</span>}
      </div>
      {entry.meaning && <p className="word-meaning">{entry.meaning}</p>}
      {entry.synonyms && entry.synonyms.length > 0 && <p className="word-similar"><span>Mirip</span>{entry.synonyms.map((w) => <button key={w} type="button" className="sm" lang="en" onClick={() => onLookup(w)}>{w}</button>)}</p>}
      {examples.length > 0 && <ul className="word-examples" lang="en">{examples.map((x, i) => <li key={i}>“{x}”</li>)}</ul>}
      <p className="tiny faint">{entry.source || 'Tanpa sumber'}</p>
    </div>
    <div className="word-actions">
      <label className="small word-learned"><input type="checkbox" checked={entry.learned} onChange={(e) => saveWord({ ...entry, learned: e.target.checked })} /> Hafal</label>
      <button type="button" className="icon-btn" aria-label={`Ubah ${entry.text}`} title="Ubah" onClick={onEdit}><Pencil size={15} /></button>
      <button type="button" className="icon-btn" aria-label={`Hapus ${entry.text}`} title="Hapus" onClick={() => { if (window.confirm(`Hapus “${entry.text}”?`)) deleteWord(entry.id) }}><Trash2 size={15} /></button>
    </div>
  </li>
}

/** Look a word up in the online dictionaries, then save it to the word bank in one click. */
function Lookup({ entries, controlRef }: { entries: WordEntry[]; controlRef: { current: ((w: string) => void) | null } }) {
  const [text, setText] = useState('')
  const [typed, setTyped] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<LookupResult | null>(null)
  const [askedWord, setAskedWord] = useState('')
  const [sense, setSense] = useState(0)
  const [examples, setExamples] = useState<string[]>([''])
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
    if (asked.current !== w) return
    setResult(r); setBusy(false); setSense(0)
    setExamples(r.status === 'found' && r.entry.examples.length ? [r.entry.examples[0]] : [''])
  }
  useEffect(() => { controlRef.current = (w) => { void run(w) } })

  const entry = result?.status === 'found' ? result.entry : null
  const saved = entry ? findDuplicate(entries, entry.word) : undefined
  const save = () => {
    if (!entry) return
    const chosen = entry.senses[sense]
    addWord({
      text: entry.word, kind: guessKind(entry.word),
      meaning: [entry.translation, chosen?.definition].filter(Boolean).join(' — ').slice(0, 1000),
      example: examples[0] ?? '', examples, synonyms: entry.similar, source: 'Kamus',
    })
    toast(`“${entry.word}” disimpan`)
  }
  const addExample = (x: string) => setExamples((list) => [...list.filter((v) => v.trim()), x].filter((v, i, a) => a.indexOf(v) === i))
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
        {entry.senses.length > 0 && <fieldset className="lookup-senses">
          <legend className="small muted" lang="id">Pilih arti yang disimpan</legend>
          {entry.senses.map((x, i) => <label key={i} className="lookup-sense">
            <input type="radio" name="sense" checked={sense === i} onChange={() => setSense(i)} />
            <span><span className="lookup-pos" lang="id">{x.pos}</span> {x.definition}</span>
          </label>)}
        </fieldset>}
        {entry.similar.length > 0 && <p className="lookup-rel"><span lang="id">Mirip</span> {chips(entry.similar)}</p>}
        {entry.synonyms.length > 0 && <p className="lookup-rel"><span lang="id">Kata lain</span> {chips(entry.synonyms)}</p>}
        {entry.antonyms.length > 0 && <p className="lookup-rel"><span lang="id">Lawan kata</span> {chips(entry.antonyms)}</p>}
        {entry.examples.length > 0 && <div className="lookup-examples">
          <span className="small muted" lang="id">Contoh dari kamus</span>
          <ul>{entry.examples.map((x) => <li key={x}><q>{x}</q> {!examples.includes(x) && <button type="button" className="text-btn" lang="id" onClick={() => addExample(x)}>+ pakai</button>}</li>)}</ul>
        </div>}
        {!saved && <ExamplesEditor value={examples} onChange={setExamples} />}
        <div className="row" lang="id">
          {saved ? <span className="small muted"><Check size={15} /> Sudah ada di daftarmu. Tambah contoh lewat tombol ubah di daftar.</span> : <button type="button" className="primary" onClick={save}><Plus size={16} /> Simpan ke kosakata</button>}
        </div>
      </article>}
    </div>
    <p className="tiny faint lookup-note">Kata yang dicari, juga kata yang kamu simpan (untuk mencari kata mirip), dikirim ke Free Dictionary API, Datamuse, dan MyMemory.</p>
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
  const lookupControl = useRef<((w: string) => void) | null>(null)
  const lookupWord = (w: string) => { lookupControl.current?.(w); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  // Similar words are filled in automatically, also for words saved before this existed (one request at a time).
  const tried = useRef(new Set<string>())
  useEffect(() => {
    const next = entries.find((e) => e.synonyms === undefined && !tried.current.has(e.id))
    if (!next || !navigator.onLine) return
    tried.current.add(next.id)
    const ctrl = new AbortController()
    similarWords(next.text, ctrl.signal).then((synonyms) => saveWord({ ...next, synonyms }), () => {})
    return () => ctrl.abort()
  }, [entries])

  const visible = useMemo(() => {
    const words = q.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
    return entries.filter((e) => {
      if (filter === 'kata' || filter === 'frasa') { if (e.kind !== filter) return false }
      else if (filter === 'hafal' && !e.learned) return false
      else if (filter === 'belum' && e.learned) return false
      const hay = `${e.text} ${e.meaning} ${examplesOf(e).join(' ')} ${(e.synonyms ?? []).join(' ')} ${e.source}`.toLocaleLowerCase()
      return words.every((w) => hay.includes(w))
    })
  }, [entries, q, filter])

  return <div className="vocab-page">
    <header className="vocab-heading">
      <h1>Kosakata</h1>
      <p aria-label="Statistik kosakata" role="region">{stats.total} tersimpan · {stats.kata} kata · {stats.frasa} frasa · {stats.learned} dari {stats.total} sudah hafal</p>
    </header>
    {!savedInBrowser && <p className="vocab-warning" role="status">Browser gagal menyimpan perubahan. <button className="ghost sm" type="button" onClick={exportJSON}>Unduh cadangan</button></p>}

    <Lookup entries={entries} controlRef={lookupControl} />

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
          : wordsByDay(visible).map(([day, list]) => <section key={day} className="word-day" aria-label={dayLabel.format(new Date(day + 'T12:00:00'))}>
            <h3><time dateTime={day}>{dayLabel.format(new Date(day + 'T12:00:00'))}</time><span>{list.length} {list.length === 1 ? 'entri' : 'entri'}</span></h3>
            <ul className="word-list">{list.map((e) => <WordItem key={e.id} entry={e} entries={entries} editing={editing === e.id} onEdit={() => setEditing(e.id)} onStop={() => setEditing(null)} onLookup={lookupWord} />)}</ul>
          </section>)}
    </section>
  </div>
}
