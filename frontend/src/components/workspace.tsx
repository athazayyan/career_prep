import { useContext, useEffect, useState, type ReactNode } from 'react'
import { ArrowUpRight, ChevronRight, ExternalLink, RotateCcw } from 'lucide-react'
import { BookmarkBtn, Card, EmbeddedPage, K, NotesBox, Progress } from './ui'
import {
  daysBetween, fmtDate, MASTERY_LABELS, setMastery, setState, todayISO, useStore,
  type AppState, type Mastery, type PathwayId, type PriorityLetter,
} from '../store'
import { pathwayById, type SourceKey } from '../data/pathways'
import { S } from '../data/profile'
import { readiness, topGains } from '../readiness'

/* ------------------------------------------------------------------ */
/* Mastery                                                             */
/* ------------------------------------------------------------------ */

export function MasteryDots({ level, color }: { level: number; color?: string }) {
  return (
    <span className="mastery-dots" style={{ ['--c' as string]: color }} title={`Mastery ${level}/4: ${MASTERY_LABELS[level]}`} aria-label={`Mastery ${level} dari 4: ${MASTERY_LABELS[level]}`}>
      {[1, 2, 3, 4].map((i) => <i key={i} className={i <= level ? 'f' : ''} />)}
    </span>
  )
}

/** Five-level self-assessment (0 Belum mulai … 4 Menguasai), stored in state.mastery[key]. */
export function MasteryPicker({ k, compact }: { k: string; compact?: boolean }) {
  const level = useStore((s) => s.mastery[k] ?? 0)
  if (compact) {
    return (
      <select aria-label="Level mastery" value={level} onChange={(e) => setMastery(k, Number(e.target.value) as Mastery)} style={{ minHeight: 28, fontSize: '0.8rem' }}>
        {MASTERY_LABELS.map((l, i) => <option key={l} value={i}>{i} · {l}</option>)}
      </select>
    )
  }
  return (
    <div className="mastery" role="radiogroup" aria-label="Level mastery">
      {MASTERY_LABELS.map((l, i) => (
        <button key={l} role="radio" aria-checked={level === i} className={level === i ? 'on' : ''} onClick={() => setMastery(k, i as Mastery)} title={l}>
          <span className="num">{i}</span><span className="hide-sm">&nbsp;{l}</span>
        </button>
      ))}
    </div>
  )
}

export const masteryAvg = (s: AppState, keys: string[]) => (keys.length ? keys.reduce((a, k) => a + (s.mastery[k] ?? 0), 0) / keys.length : 0)

/* ------------------------------------------------------------------ */
/* Grouped tabs: top-level sections with optional sub-pills.          */
/* The URL keeps ?tab=<sub id>, so links made before the redesign work. */
/* ------------------------------------------------------------------ */

export interface TabGroup<T extends string> { id: string; label: string; subs: { id: T; label: string }[] }

export function GroupTabs<T extends string>({ groups, value, onChange }: { groups: TabGroup<T>[]; value: T; onChange: (t: T) => void }) {
  const active = groups.find((g) => g.subs.some((s) => s.id === value)) ?? groups[0]
  return (
    <div className="mb">
      <div className="tabs" role="tablist" style={{ marginBottom: active.subs.length > 1 ? 10 : 18 }}>
        {groups.map((g) => (
          <button key={g.id} role="tab" aria-selected={g === active} className={g === active ? 'active' : ''} onClick={() => g !== active && onChange(g.subs[0].id)}>
            {g.label}
          </button>
        ))}
      </div>
      {active.subs.length > 1 && (
        <div className="subtabs" role="tablist" aria-label={active.label}>
          {active.subs.map((s) => (
            <button key={s.id} role="tab" aria-selected={s.id === value} className={s.id === value ? 'on' : ''} onClick={() => onChange(s.id)}>{s.label}</button>
          ))}
        </div>
      )}
    </div>
  )
}

/** useTab variant that falls back to `def` when ?tab= is not one of the valid ids. */
export function useGroupTab<T extends string>(groups: TabGroup<T>[], def: T): [T, (t: T) => void] {
  const valid = groups.flatMap((g) => g.subs.map((s) => s.id)) as string[]
  const read = () => {
    const v = new URLSearchParams(window.location.hash.split('?')[1]).get('tab')
    return (v && valid.includes(v) ? v : def) as T
  }
  const [tab, setTab] = useState<T>(read)
  useEffect(() => {
    const on = () => setTab(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const change = (t: T) => {
    const [path] = window.location.hash.slice(1).split('?')
    window.history.replaceState(null, '', `#${path}?tab=${t}`)
    setTab(t)
  }
  return [tab, change]
}

/* ------------------------------------------------------------------ */
/* Priority                                                            */
/* ------------------------------------------------------------------ */

export function setPriority(id: PathwayId, letter: PriorityLetter) {
  setState((s) => {
    const cur = s.settings.priorities
    const prev = cur[id]
    // keep letters unique: whoever held `letter` takes the old letter of `id`
    const swapped = Object.fromEntries(Object.entries(cur).map(([k, v]) => [k, k === id ? letter : v === letter ? prev : v])) as Record<PathwayId, PriorityLetter>
    return { ...s, settings: { ...s.settings, priorities: swapped } }
  })
}

export function PriorityPicker({ id }: { id: PathwayId }) {
  const p = useStore((s) => s.settings.priorities[id])
  return (
    <label className="row" style={{ gap: 6 }} title="Prioritas Anda (A tertinggi). Bisa diubah kapan saja; huruf ditukar otomatis agar tetap unik.">
      <span className="faint">Prioritas</span>
      <select className="prio-select" value={p} onChange={(e) => setPriority(id, e.target.value as PriorityLetter)} aria-label="Prioritas jalur">
        {(['A', 'B', 'C', 'D', 'E'] as const).map((l) => <option key={l} value={l}>{l}</option>)}
      </select>
    </label>
  )
}

/* ------------------------------------------------------------------ */
/* Pathway header + overview                                           */
/* ------------------------------------------------------------------ */

export function PathwayHeader({ id }: { id: PathwayId }) {
  const p = pathwayById(id)
  const s = useStore((st) => st)
  const r = readiness(s, id)
  const target = p.next.targetId ? s.settings.targets.find((t) => t.id === p.next.targetId) : undefined
  const days = target ? daysBetween(todayISO(), target.date) : null
  const Title = useContext(EmbeddedPage) ? 'h2' : 'h1'
  return (
    <header className="path-head mb" style={{ ['--c' as string]: p.color }}>
      <div className="crumbs"><a href="#/program">Program</a><ChevronRight size={12} /><span>{p.name}</span></div>
      <div className="spread">
        <div className="row" style={{ gap: 10 }}>
          <span className="dot" style={{ width: 10, height: 10 }} />
          <Title style={{ margin: 0 }}>{p.name}</Title>
        </div>
        <BookmarkBtn id={`page:${id}`} title={p.name} route={p.route} />
      </div>
      <p className="sub">{p.subtitle}</p>
      <div className="path-meta">
        <PriorityPicker id={id} />
        <span className="row" style={{ gap: 8 }}>
          <span className="faint">Readiness</span>
          <b className="num">{Math.round(r.value * 100)}%</b>
          <span style={{ width: 80 }}><Progress value={r.value * 100} color={p.color} /></span>
        </span>
        <span className="row" style={{ gap: 6 }}>
          <span className="faint">Rekrutmen berikutnya</span>
          <span>{p.next.text}</span>
          <K k={p.next.kind} />
          {days != null && days >= 0 && <span className="tag num">±{days} hari ({fmtDate(target!.date)})</span>}
        </span>
      </div>
    </header>
  )
}

const pct = (v: number) => `${Math.round(v * 100)}%`

export function ReadinessBreakdown({ id }: { id: PathwayId }) {
  const s = useStore((st) => st)
  const r = readiness(s, id)
  const p = pathwayById(id)
  return (
    <table className="small">
      <thead><tr><th>Kompetensi</th><th className="num">Bobot</th><th style={{ width: '30%' }}>Skor</th><th>Bukti</th></tr></thead>
      <tbody>
        {r.parts.map((x) => (
          <tr key={x.id}>
            <td><a href={`#${x.route}`}>{x.label}</a></td>
            <td className="num">{pct(x.weight)}</td>
            <td><div className="row" style={{ gap: 8, flexWrap: 'nowrap' }}><span style={{ flex: 1 }}><Progress value={x.value * 100} color={p.color} /></span><span className="num" style={{ width: 36, textAlign: 'right' }}>{pct(x.value)}</span></div></td>
            <td className="faint">{x.evidence}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function PathwayOverview({ id, children }: { id: PathwayId; children?: ReactNode }) {
  const s = useStore((st) => st)
  const r = readiness(s, id)
  const gains = topGains(r)
  const apps = s.applications.filter((a) => a.pathway === id)
  return (
    <div className="stack">
      <div className="grid g-main">
        <Card title="Komposisi readiness" right={<K k="rekomendasi">bobot rekomendasi</K>}>
          <ReadinessBreakdown id={id} />
          <p className="tiny faint mt">Readiness dihitung dari data yang Anda catat (mastery, tryout, checklist, skor). Ini indikator persiapan, bukan peluang diterima. Data yang belum ada dihitung 0.</p>
        </Card>
        <div className="stack">
          <Card title="Paling menaikkan readiness">
            {gains.length === 0 ? <p className="small faint">Semua komponen sudah penuh.</p> : (
              <div>
                {gains.map((g) => (
                  <a key={g.id} href={`#${g.route}`} className="link-row">
                    <span style={{ flex: 1 }}><b className="small">{g.how}</b><span className="tiny faint" style={{ display: 'block' }}>{g.label} · potensi +{Math.round(g.gain * 100)} poin</span></span>
                    <ArrowUpRight size={15} />
                  </a>
                ))}
              </div>
            )}
          </Card>
          <Card title="Lamaran terkait" right={<a className="small" href="#/applications">Tracker →</a>}>
            {apps.length === 0 ? <p className="small faint">Belum ada. Tambahkan saat pendaftaran dibuka.</p> : (
              <div>{apps.map((a) => <a key={a.id} href="#/applications" className="link-row small"><span style={{ flex: 1 }}>{a.name}</span><span className="tag">{a.status}</span></a>)}</div>
            )}
          </Card>
        </div>
      </div>
      {children}
      <Card title="Catatan jalur ini"><NotesBox id={`${id}-overview`} /></Card>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Sources with freshness                                              */
/* ------------------------------------------------------------------ */

export function sourceStatus(s: AppState, key: SourceKey) {
  const src = S[key]
  const user = s.sourceChecks[key]
  const last = user && user > src.checked ? user : src.checked
  const age = daysBetween(last, todayISO())
  return { src, last, age, stale: age > s.settings.freshnessDays, byUser: !!user && user >= src.checked }
}

export function markSourceChecked(key: SourceKey) {
  setState((s) => ({ ...s, sourceChecks: { ...s.sourceChecks, [key]: todayISO() } }))
}

const TYPE_LABEL: Record<string, string> = { resmi: 'resmi', media: 'media', 'pihak-ketiga': 'pihak ketiga' }

export function SourceList({ keys, title }: { keys: SourceKey[]; title?: string }) {
  const s = useStore((st) => st)
  const rows = keys.map((k) => ({ k, ...sourceStatus(s, k) }))
  const stale = rows.filter((r) => r.stale).length
  return (
    <Card title={title ?? 'Sumber & verifikasi'} right={<span className={`badge ${stale ? 'b-perkiraan' : 'b-resmi'}`}>{stale ? `${stale} perlu dicek ulang` : 'semua segar'}</span>}>
      <table className="small">
        <thead><tr><th>Sumber</th><th>Jenis</th><th>Terakhir dicek</th><th /></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.k}>
              <td><a href={r.src.url} target="_blank" rel="noreferrer">{r.src.label} <ExternalLink size={11} /></a></td>
              <td><span className="tag">{TYPE_LABEL[r.src.type ?? ''] ?? 'sumber'}</span></td>
              <td className="num" style={{ whiteSpace: 'nowrap', color: r.stale ? 'var(--warn)' : undefined }}>{fmtDate(r.last)} · {r.age} hr{r.byUser ? ' · oleh Anda' : ''}</td>
              <td><button className="sm ghost" onClick={() => markSourceChecked(r.k)} title="Klik setelah Anda membuka tautan dan memastikan isinya masih sama"><RotateCcw size={13} /> Sudah dicek</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="tiny faint mt">Aplikasi tidak bisa memeriksa isi situs secara otomatis. "Segar" berarti Anda (atau pengecekan awal) membuka sumber ini dalam {s.settings.freshnessDays} hari terakhir. Ubah batasnya di Settings → Goals.</p>
    </Card>
  )
}

/* ------------------------------------------------------------------ */
/* KPI tile                                                            */
/* ------------------------------------------------------------------ */

export function Kpi({ label, value, unit, sub, href, children }: { label: string; value: ReactNode; unit?: string; sub?: ReactNode; href?: string; children?: ReactNode }) {
  const body = (
    <>
      <div className="l">{label}</div>
      <div className="v">{value}{unit && <small> {unit}</small>}</div>
      {sub && <div className="s">{sub}</div>}
      {children}
    </>
  )
  return href ? <a className="kpi" href={`#${href}`}>{body}</a> : <div className="kpi">{body}</div>
}

/* ------------------------------------------------------------------ */
/* Documentation layout: outline | content | on this page             */
/* ------------------------------------------------------------------ */

export interface OutlineGroup { label: string; items: { id: string; label: string; level?: number; color?: string }[] }

export function DocLayout({ outline, value, onSelect, toc, children }: {
  outline: OutlineGroup[]; value: string; onSelect: (id: string) => void; toc: { id: string; label: string }[]; children: ReactNode
}) {
  const go = (id: string) => { onSelect(id); window.scrollTo({ top: 0 }) }
  return (
    <div className="doc">
      <nav className="doc-outline" aria-label="Daftar topik">
        {outline.map((g) => (
          <div key={g.label}>
            <h4>{g.label}</h4>
            {g.items.map((i) => (
              <button key={i.id} className={i.id === value ? 'on' : ''} onClick={() => go(i.id)} aria-current={i.id === value ? 'page' : undefined}>
                <span style={{ flex: 1, minWidth: 0 }}>{i.label}</span>
                {i.level != null && <MasteryDots level={i.level} color={i.color} />}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="doc-main">
        <select className="doc-select" value={value} onChange={(e) => go(e.target.value)} aria-label="Pilih topik">
          {outline.map((g) => <optgroup key={g.label} label={g.label}>{g.items.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}</optgroup>)}
        </select>
        {children}
      </div>
      <nav className="doc-toc" aria-label="Di halaman ini">
        <h4>Di halaman ini</h4>
        {toc.map((t) => <a key={t.id} href={`#${t.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>{t.label}</a>)}
      </nav>
    </div>
  )
}
