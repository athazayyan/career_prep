import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Star } from 'lucide-react'
import { setNote, toggleBookmark, toggleCheck, useStore, setText, fmtDate } from '../store'

/* ---------- info labels ---------- */
export type Kind = 'resmi' | 'historis' | 'perkiraan' | 'rekomendasi' | 'latihan'

const KIND_LABEL: Record<Kind, string> = {
  resmi: 'Fakta resmi',
  historis: 'Historis (bersumber)',
  perkiraan: 'Perkiraan',
  rekomendasi: 'Rekomendasi pribadi',
  latihan: 'Latihan buatan',
}

export function K({ k, children }: { k: Kind; children?: ReactNode }) {
  return <span className={`badge b-${k}`}>{children ?? KIND_LABEL[k]}</span>
}

export function KindLegend() {
  return (
    <div className="row small" style={{ gap: 6 }}>
      <K k="resmi" /> <K k="historis" /> <K k="perkiraan" /> <K k="rekomendasi" /> <K k="latihan" />
    </div>
  )
}

/* ---------- source references ---------- */
export interface Src {
  label: string
  url: string
  checked: string // YYYY-MM-DD
  type?: 'resmi' | 'media' | 'pihak-ketiga'
}

export function Sources({ items, title = 'Sumber' }: { items: Src[]; title?: string }) {
  return (
    <div className="small mt">
      <div className="muted" style={{ fontWeight: 600, marginBottom: 4 }}>{title}</div>
      <ul style={{ margin: 0 }}>
        {items.map((s) => (
          <li key={s.url + s.label}>
            <a href={s.url} target="_blank" rel="noreferrer">{s.label}</a>{' '}
            <span className="tiny muted">
              ({s.type === 'resmi' ? 'resmi' : s.type === 'media' ? 'media' : s.type === 'pihak-ketiga' ? 'pihak ketiga, perlu verifikasi' : 'sumber'}; dicek {fmtDate(s.checked)})
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------- layout bits ---------- */
/** True when a page is shown inside another page (for example inside Studi S2): its title becomes an h2. */
export const EmbeddedPage = createContext(false)

export function PageHead({ title, sub, children, id }: { title: string; sub?: ReactNode; children?: ReactNode; id?: string }) {
  const embedded = useContext(EmbeddedPage)
  const Title = embedded ? 'h2' : 'h1'
  return (
    <div className="page-head">
      <div className="spread">
        <Title>{title}</Title>
        <div className="row">
          {children}
          {id && !embedded && <BookmarkBtn id={`page:${id}`} title={title} route={window.location.hash.slice(1)} />}
        </div>
      </div>
      {sub && <p>{sub}</p>}
    </div>
  )
}

export function Card({ title, right, children, className = '', id }: { title?: ReactNode; right?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section className={`card ${className}`} id={id}>
      {(title || right) && (
        <div className="card-head">
          {typeof title === 'string' ? <h2>{title}</h2> : title}
          {right}
        </div>
      )}
      {children}
    </section>
  )
}

export function Acc({ title, children, open, right }: { title: ReactNode; children: ReactNode; open?: boolean; right?: ReactNode }) {
  return (
    <details className="acc" open={open}>
      <summary>
        <span className="row" style={{ gap: 8 }}>{title}{right}</span>
      </summary>
      <div className="acc-body">{children}</div>
    </details>
  )
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} className={value === t.id ? 'active' : ''} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  )
}

/** Tabs whose selection is remembered in the URL query (?tab=) so reload / bookmark keeps place */
/** Which URL parameter page tabs use. A page embedded inside a program page uses `sub`,
    so it keeps its own tab without overwriting the program's `tab`. */
export const TabParam = createContext<'tab' | 'sub'>('tab')

/** Write one tab parameter to the hash. A program-level `tab` change starts clean;
    an embedded `sub` change keeps the program's `tab` and `materi`. */
export function writeTabParam(key: 'tab' | 'sub' | 'materi', value: string) {
  const [path, query] = window.location.hash.slice(1).split('?')
  const old = new URLSearchParams(query)
  const next = new URLSearchParams()
  if (key !== 'tab') for (const k of key === 'sub' ? ['tab', 'materi'] : ['tab']) { const v = old.get(k); if (v) next.set(k, v) }
  next.set(key, value)
  window.history.replaceState(null, '', `#${path}?${next}`)
}
export const readTabParam = (key: string) => new URLSearchParams(window.location.hash.split('?')[1]).get(key)

export function useTab<T extends string>(def: T): [T, (t: T) => void] {
  const key = useContext(TabParam)
  const read = () => (readTabParam(key) as T) || def
  const [tab, setTab] = useState<T>(read)
  useEffect(() => {
    const on = () => setTab(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const change = (t: T) => { writeTabParam(key, t); setTab(t) }
  return [tab, change]
}

export function Progress({ value, color }: { value: number; color?: string }) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className="bar" role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${v}%`, background: color }} />
    </div>
  )
}

/* ---------- checklist ---------- */
export interface CheckItem {
  id: string
  label: ReactNode
  hint?: ReactNode
}

export function useChecklistProgress(prefix: string, items: { id: string }[]) {
  const checks = useStore((s) => s.checks)
  const done = items.filter((i) => checks[`${prefix}:${i.id}`]).length
  return { done, total: items.length, pct: items.length ? (done / items.length) * 100 : 0 }
}

export function Checklist({ prefix, items, showProgress = true }: { prefix: string; items: CheckItem[]; showProgress?: boolean }) {
  const checks = useStore((s) => s.checks)
  const done = items.filter((i) => checks[`${prefix}:${i.id}`]).length
  return (
    <div>
      {showProgress && (
        <div className="row small muted mb" style={{ gap: 10 }}>
          <div style={{ flex: 1 }}><Progress value={(done / Math.max(1, items.length)) * 100} /></div>
          <span className="num">{done}/{items.length}</span>
        </div>
      )}
      <ul className="checklist">
        {items.map((i) => {
          const key = `${prefix}:${i.id}`
          const on = !!checks[key]
          return (
            <li key={i.id} className={on ? 'done' : ''}>
              <input type="checkbox" id={key} checked={on} onChange={() => toggleCheck(key)} />
              <label htmlFor={key} style={{ cursor: 'pointer' }}>
                <span className="ct">{i.label}</span>
                {i.hint && <span className="hint">{i.hint}</span>}
              </label>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ---------- notes ---------- */
export function NotesBox({ id, placeholder = 'Catatan pribadi untuk halaman ini. Tersimpan otomatis di browser.' }: { id: string; placeholder?: string }) {
  const value = useStore((s) => s.notes[id] ?? '')
  return <textarea rows={5} value={value} placeholder={placeholder} onChange={(e) => setNote(id, e.target.value)} />
}

/** Local persistence is synchronous; network sync is debounced separately. */
export function DraftBox({ id, rows = 6, placeholder, showCount }: { id: string; rows?: number; placeholder?: string; showCount?: boolean }) {
  const value = useStore((s) => s.texts[id] ?? '')
  const words = value.trim() ? value.trim().split(/\s+/).length : 0
  return <div><textarea rows={rows} value={value} placeholder={placeholder} onChange={(e) => setText(id, e.target.value)} />
    {showCount && <div className="tiny muted num">{words} kata</div>}
  </div>
}

/* ---------- bookmark ---------- */
export function BookmarkBtn({ id, title, route }: { id: string; title: string; route: string }) {
  const on = useStore((s) => s.bookmarks.some((b) => b.id === id))
  return (
    <button className={`sm ${on ? 'on' : ''}`} title={on ? 'Hapus bookmark' : 'Bookmark'} onClick={() => toggleBookmark({ id, title, route })}>
      <Star size={14} fill={on ? 'currentColor' : 'none'} /> <span className="hide-sm">{on ? 'Tersimpan' : 'Bookmark'}</span>
    </button>
  )
}

/* ---------- stepwise hints ---------- */
export function Hints({ hints, solution }: { hints: ReactNode[]; solution?: ReactNode }) {
  const [n, setN] = useState(0)
  const [tried, setTried] = useState(false)
  const [showSol, setShowSol] = useState(false)
  return (
    <div className="mt">
      {hints.slice(0, n).map((h, i) => (
        <div key={i} className="callout info small" style={{ marginBottom: 6 }}>
          <b>Petunjuk {i + 1}:</b> {h}
        </div>
      ))}
      <div className="row">
        {n < hints.length && (
          <button className="sm" onClick={() => setN(n + 1)}>Tampilkan petunjuk {n + 1}/{hints.length}</button>
        )}
        {solution && !showSol && (
          <>
            <label className="row small" style={{ gap: 6 }}>
              <input type="checkbox" checked={tried} onChange={(e) => setTried(e.target.checked)} /> Saya sudah mencoba sendiri
            </label>
            <button className="sm" disabled={!tried} onClick={() => setShowSol(true)}>Lihat solusi</button>
          </>
        )}
      </div>
      {showSol && <div className="mt">{solution}</div>}
    </div>
  )
}

/* ---------- toast ---------- */
let toastSetter: ((s: string | null) => void) | null = null
export function toast(msg: string) {
  toastSetter?.(msg)
}
export function ToastHost() {
  const [msg, setMsg] = useState<string | null>(null)
  useEffect(() => {
    toastSetter = setMsg
    return () => {
      toastSetter = null
    }
  }, [])
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(null), 2600)
    return () => clearTimeout(t)
  }, [msg])
  return msg ? <div className="toast" role="status">{msg}</div> : null
}

export function Stat({ v, l, sub }: { v: ReactNode; l: ReactNode; sub?: ReactNode }) {
  return (
    <div className="stat">
      <span className="v num">{v}</span>
      <span className="l">{l}</span>
      {sub && <span className="tiny muted">{sub}</span>}
    </div>
  )
}

export function Code({ children }: { children: string }) {
  return (
    <pre>
      <code>{children.replace(/^\n/, '')}</code>
    </pre>
  )
}

export function PriorityBadge({ p }: { p: 'tinggi' | 'sedang' | 'rendah' }) {
  return <span className={`badge b-${p}`}>{p}</span>
}
