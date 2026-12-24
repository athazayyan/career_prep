import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import {
  CalendarCheck, ChevronDown, Compass, Download, Moon, NotebookPen, Search as SearchIcon, Settings as SettingsIcon, SunMedium, Sun, Timer, X, type LucideIcon,
} from 'lucide-react'
import { ToastHost, NotesBox } from './components/ui'
import { StudyTimer } from './components/StudyTimer'
import { navigate, setState, toggleBookmark, useRoute, useStore } from './store'
import { elapsedMs, useTimer } from './timer'
import { SEARCH_INDEX, type SearchItem } from './searchIndex'
import { isNotebookKey, notebookPages, noteRoute, noteText } from './notebook'
import { isWordbankKey, wordEntries } from './wordbank'
import { useSync, type SyncStatus } from './sync'
import { applyUpdate, installApp, usePwa } from './pwa'
import { hubItem } from './hubs'

const page = (f: () => Promise<{ default: ComponentType }>) => lazy(f)
const programPage = (k: 'LPSPage' | 'TelkomPage') => lazy(() => import('./pages/ProgramPages').then((m) => ({ default: m[k] })))
const s2 = page(() => import('./pages/S2'))

type Place = 'today' | 'program' | 'catatan' | 'rencana'
type Section = 'catatan' | 'kalender' | 'lamaran' | 'progres'
/** Every route belongs to one of four places. Routes in a section share a small switch above the page. */
type RouteDef = { path: string; el: ComponentType; place?: Place; section?: Section; label?: string; alias?: string[] }

const PLACES: { id: Place; path: string; label: string; icon: LucideIcon }[] = [
  { id: 'today', path: '/today', label: 'Hari ini', icon: SunMedium },
  { id: 'program', path: '/program', label: 'Program', icon: Compass },
  { id: 'catatan', path: '/notes', label: 'Catatan', icon: NotebookPen },
  { id: 'rencana', path: '/calendar', label: 'Rencana', icon: CalendarCheck },
]

const SECTIONS: Record<Section, { path: string; label: string }[]> = {
  catatan: [{ path: '/notes', label: 'Catatan' }, { path: '/kosakata', label: 'Kosakata' }],
  kalender: [{ path: '/calendar', label: 'Kalender' }, { path: '/roadmap', label: 'Roadmap 90 hari' }],
  lamaran: [{ path: '/applications', label: 'Lamaran' }, { path: '/scholarships', label: 'Beasiswa' }, { path: '/documents', label: 'Dokumen' }],
  progres: [{ path: '/analytics', label: 'Ringkasan' }, { path: '/review', label: 'Review mingguan' }, { path: '/readiness', label: 'Kesiapan' }],
}

/** The Rencana menu: three pages, opened straight from the bar. */
const PLAN_ITEMS: { section: Section; path: string; label: string; sub: string }[] = [
  { section: 'kalender', path: '/calendar', label: 'Kalender', sub: 'Tugas, tenggat, dan roadmap 90 hari' },
  { section: 'lamaran', path: '/applications', label: 'Lamaran', sub: 'Lamaran, beasiswa, dan dokumen' },
  { section: 'progres', path: '/analytics', label: 'Progres', sub: 'Jam belajar, nilai, dan kesiapan' },
]

const ROUTES: RouteDef[] = [
  { path: '/today', label: 'Hari ini', place: 'today', el: page(() => import('./pages/MyDay')) },
  // Program: every program page holds its own study material, tryout and practice.
  { path: '/program', label: 'Program', place: 'program', el: page(() => import('./pages/Hub')), alias: ['/programs', '/belajar', '/learn'] },
  { path: '/bi', place: 'program', el: page(() => import('./pages/BI')) },
  { path: '/ojk', place: 'program', el: page(() => import('./pages/OJK')) },
  { path: '/lps', place: 'program', el: programPage('LPSPage') },
  { path: '/telkom', place: 'program', el: programPage('TelkomPage'), alias: ['/gptp'] },
  { path: '/s2', place: 'program', el: s2 },
  { path: '/eth', label: 'Studi S2 · ETH Zürich', place: 'program', el: s2 },
  { path: '/um', label: 'Studi S2 · Universiti Malaya', place: 'program', el: s2 },
  { path: '/s2/matematika', label: 'Studi S2 · Matematika', place: 'program', el: s2 },
  { path: '/s2/coding', label: 'Studi S2 · Coding', place: 'program', el: s2 },
  { path: '/s2/ielts', label: 'Studi S2 · IELTS', place: 'program', el: s2 },
  { path: '/s2/mata-kuliah', label: 'Studi S2 · Mata kuliah', place: 'program', el: s2 },
  { path: '/s2/gre', label: 'Studi S2 · GRE', place: 'program', el: s2, alias: ['/gre'] },
  { path: '/s2/sat', label: 'Studi S2 · SAT', place: 'program', el: s2, alias: ['/sat'] },
  { path: '/s2/tryout', label: 'Studi S2 · Tryout', place: 'program', el: s2 },
  { path: '/s2/latihan', label: 'Studi S2 · Latihan soal', place: 'program', el: s2 },
  { path: '/industry', place: 'program', el: page(() => import('./pages/Private')), alias: ['/private'] },
  // Study pages still open on their own from search and links; they count as part of Program.
  { path: '/ielts', label: 'IELTS', place: 'program', el: page(() => import('./pages/IELTS')) },
  { path: '/math', label: 'Matematika', place: 'program', el: page(() => import('./pages/Math')) },
  { path: '/leetcode', label: 'LeetCode', place: 'program', el: page(() => import('./pages/LeetCode')) },
  { path: '/courses', label: 'Mata kuliah S2', place: 'program', el: page(() => import('./pages/Courses')) },
  { path: '/technical', label: 'Technical skills', place: 'program', el: page(() => import('./pages/Technical')) },
  { path: '/econ', label: 'Ekonomi & keuangan', place: 'program', el: page(() => import('./pages/Econ')) },
  { path: '/tryout', label: 'Semua tryout', place: 'program', el: page(() => import('./pages/TryoutCenter')) },
  { path: '/questions', label: 'Bank soal', place: 'program', el: page(() => import('./pages/QuestionBank')) },
  { path: '/flashcards', label: 'Flashcards', place: 'program', el: page(() => import('./pages/FlashcardsPage')) },
  { path: '/interview', label: 'Latihan wawancara', place: 'program', el: page(() => import('./pages/Interview')) },
  { path: '/mistakes', label: 'Buku kesalahan', place: 'program', el: page(() => import('./pages/Mistakes')) },
  // Catatan
  { path: '/notes', label: 'Catatan', place: 'catatan', section: 'catatan', el: page(() => import('./pages/Notebook')) },
  { path: '/kosakata', label: 'Kosakata', place: 'catatan', section: 'catatan', el: page(() => import('./pages/Vocabulary')), alias: ['/vocab'] },
  // Rencana
  { path: '/calendar', label: 'Kalender', place: 'rencana', section: 'kalender', el: page(() => import('./pages/Calendar')), alias: ['/planner', '/rencana', '/plan'] },
  { path: '/roadmap', label: 'Roadmap 90 hari', place: 'rencana', section: 'kalender', el: page(() => import('./pages/Roadmap')) },
  { path: '/applications', label: 'Lamaran', place: 'rencana', section: 'lamaran', el: page(() => import('./pages/Applications')) },
  { path: '/scholarships', label: 'Beasiswa', place: 'rencana', section: 'lamaran', el: page(() => import('./pages/Scholarships')) },
  { path: '/documents', label: 'Dokumen', place: 'rencana', section: 'lamaran', el: page(() => import('./pages/Documents')) },
  { path: '/analytics', label: 'Progres', place: 'rencana', section: 'progres', el: page(() => import('./pages/Analytics')) },
  { path: '/review', label: 'Review mingguan', place: 'rencana', section: 'progres', el: page(() => import('./pages/Review')) },
  { path: '/readiness', label: 'Kesiapan', place: 'rencana', section: 'progres', el: page(() => import('./pages/Readiness')) },
  { path: '/journal', label: 'Jurnal keputusan', place: 'rencana', el: page(() => import('./pages/Journal')) },
  { path: '/overview', label: 'Overview', place: 'today', el: page(() => import('./pages/Overview')) },
  // Pengaturan: one page, opened from the profile menu
  { path: '/settings', label: 'Pengaturan', el: page(() => import('./pages/Settings')), alias: ['/settings/profile', '/settings/goals', '/settings/backup'] },
  { path: '/settings/sources', label: 'Sumber & verifikasi', el: lazy(() => import('./pages/Settings').then((m) => ({ default: m.SourcesPage }))) },
]
const labelOf = (r: RouteDef) => r.label ?? hubItem(r.path)?.title ?? r.path

/* ------------------------------------------------------------------ */
/* Search (⌘K)                                                         */
/* ------------------------------------------------------------------ */

function routeForKey(k: string): string {
  const map: [string, string][] = [
    ['bi', '/bi'], ['ojk', '/ojk'], ['lps', '/lps'], ['telkom', '/telkom'], ['s2', '/s2'], ['eth', '/eth'], ['um', '/um'], ['industry', '/industry'], ['ielts', '/ielts'], ['lc', '/leetcode'], ['math', '/math'],
    ['course', '/courses'], ['econ', '/econ'], ['sch', '/scholarships'], ['lpdp', '/scholarships?tab=lpdp'], ['priv', '/industry'], ['cv', '/industry?tab=cv'],
    ['sql', '/industry?tab=sql'], ['job', '/industry?tab=cari'], ['roadmap', '/roadmap'], ['review', '/review'], ['day', '/today'],
  ]
  const hit = map.find(([p]) => k.startsWith(p))
  return hit ? hit[1] : '/'
}

function Search({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const [hl, setHl] = useState(0)
  const [studyIndex, setStudyIndex] = useState<SearchItem[]>([])
  useEffect(() => {
    let active = true
    void import('./data/study/search').then(({ STUDY_SEARCH }) => { if (active) setStudyIndex(STUDY_SEARCH) }).catch(() => {})
    return () => { active = false }
  }, [])
  const notes = useStore((s) => s.notes)
  const texts = useStore((s) => s.texts)
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => ref.current?.focus(), [])
  const results = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return SEARCH_INDEX.filter((x) => x.kind === 'Halaman')
    const words = t.split(/\s+/)
    const match = (s: string) => words.every((w) => s.toLowerCase().includes(w))
    const own: SearchItem[] = [
      ...notebookPages(notes).filter((note) => match(`${note.title} ${noteText(notes, note.id)}`)).map((note) => ({ kind: 'Catatan', title: note.title.trim() || 'Catatan tanpa judul', route: noteRoute(note.id) })),
      ...wordEntries(notes).filter((w) => match(`${w.text} ${w.meaning} ${w.example}`)).map((w) => ({ kind: 'Kosakata', title: w.text, route: `/kosakata?q=${encodeURIComponent(w.text)}`, sub: w.meaning || undefined })),
      ...Object.entries(notes).filter(([k, v]) => !isNotebookKey(k) && !isWordbankKey(k) && v && match(v)).map(([k, v]) => ({ kind: 'Catatan', title: v.slice(0, 90), route: k === 'quick' ? '/today' : routeForKey(k), sub: k })),
      ...Object.entries(texts).filter(([k, v]) => v && v.length > 20 && !k.startsWith('sch-stage') && !k.startsWith('rate-') && match(v)).map(([k, v]) => ({ kind: 'Draf', title: v.slice(0, 90), route: routeForKey(k), sub: k })),
    ]
    const hits = [...SEARCH_INDEX, ...studyIndex].filter((x) => match(`${x.title} ${x.sub ?? ''} ${x.kind}`))
    const rank = (x: { kind: string; title: string }) => (x.kind === 'Halaman' || x.kind === 'Bagian' ? 0 : 2) - (match(x.title) ? 1 : 0)
    return [...hits.sort((a, b) => rank(a) - rank(b)), ...own].slice(0, 60)
  }, [q, notes, texts, studyIndex])
  const go = (r: string) => { navigate(r); onClose() }
  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="modal" role="dialog" aria-label="Pencarian">
        <input
          ref={ref} className="search-input" placeholder="Cari halaman, topik, soal, beasiswa, catatan…" value={q}
          onChange={(e) => { setQ(e.target.value); setHl(0) }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setHl((h) => Math.min(h + 1, results.length - 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setHl((h) => Math.max(h - 1, 0)) }
            if (e.key === 'Enter' && results[hl]) go(results[hl].route)
            if (e.key === 'Escape') onClose()
          }}
        />
        <div className="search-results">
          {results.length === 0 && <div className="empty">Tidak ada hasil.</div>}
          {results.map((r, i) => (
            <a key={r.kind + r.title + i} href={`#${r.route}`} className={i === hl ? 'hl' : ''} onClick={(e) => { e.preventDefault(); go(r.route) }}>
              <span className="tag">{r.kind}</span> {r.title}
              {r.sub && <div className="tiny muted">{r.sub}</div>}
            </a>
          ))}
        </div>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Side panel: timer, quick notes, bookmarks                           */
/* ------------------------------------------------------------------ */

function SidePanel({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<'timer' | 'notes' | 'bookmarks'>('timer')
  const bookmarks = useStore((s) => s.bookmarks)
  const notes = useStore((s) => s.notes)
  const filled = Object.entries(notes).filter(([k, v]) => v.trim() && k !== 'quick' && !isNotebookKey(k) && !isWordbankKey(k))
  return (
    <>
      <div className="overlay" onClick={onClose} />
      <aside className="drawer" aria-label="Panel samping">
        <div className="drawer-head">
          <div className="row">
            {(['timer', 'notes', 'bookmarks'] as const).map((t) => (
              <button key={t} className={`sm ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>{t === 'timer' ? 'Timer' : t === 'notes' ? 'Catatan' : `Bookmark (${bookmarks.length})`}</button>
            ))}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Tutup"><X size={16} /></button>
        </div>
        <div className="drawer-body">
          {tab === 'timer' && <StudyTimer />}
          {tab === 'notes' && (
            <div className="stack">
              <div><b className="small">Catatan cepat</b><NotesBox id="quick" placeholder="Ide, to-do singkat, link penting…" /></div>
              <a href="#/notes" onClick={onClose}>Buka buku catatan</a>
              <b className="small">Catatan per halaman ({filled.length})</b>
              {filled.length === 0 && <p className="small muted">Belum ada. Setiap halaman memiliki kotak catatan sendiri.</p>}
              {filled.map(([k, v]) => (
                <a key={k} href={`#${routeForKey(k)}`} onClick={onClose} className="card" style={{ display: 'block', color: 'var(--text)' }}>
                  <div className="tiny muted">{k}</div>
                  <div className="small" style={{ whiteSpace: 'pre-wrap' }}>{v.length > 220 ? v.slice(0, 220) + '…' : v}</div>
                </a>
              ))}
            </div>
          )}
          {tab === 'bookmarks' && (
            <div className="stack">
              {bookmarks.length === 0 && <p className="small muted">Klik Bookmark di judul halaman untuk menyimpannya.</p>}
              {bookmarks.map((b) => (
                <div key={b.id} className="spread">
                  <a href={`#${b.route}`} onClick={onClose}>{b.title}</a>
                  <button className="icon-btn" aria-label="Hapus bookmark" onClick={() => toggleBookmark({ id: b.id, title: b.title, route: b.route })}><X size={14} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </>
  )
}


/* ------------------------------------------------------------------ */
/* Profile menu: settings, theme and sync status live here, not in the bar */
/* ------------------------------------------------------------------ */

const SYNC_TEXT: Record<SyncStatus['mode'], string> = {
  checking: 'Menghubungkan…', synced: 'Tersinkron', syncing: 'Menyinkronkan…', offline: 'Offline', local: 'Tersimpan di browser ini', auth: 'Perlu login',
}

function ProfileMenu() {
  const [open, setOpen] = useState(false)
  const route = useRoute()
  const [openedOn, setOpenedOn] = useState(route)
  if (openedOn !== route) { setOpenedOn(route); setOpen(false) }
  const profile = useStore((s) => s.settings.profile)
  const theme = useStore((s) => s.theme)
  const sync = useSync()
  const pwa = usePwa()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const on = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', on); document.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', on); document.removeEventListener('keydown', key) }
  }, [open])
  const initials = profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'A'
  const syncBad = sync.mode === 'offline' || sync.mode === 'auth'
  const syncText = `${SYNC_TEXT[sync.mode]}${sync.pending && sync.mode !== 'synced' ? ` · ${sync.pending} menunggu` : ''}`
  const go = (to: string) => { setOpen(false); navigate(to) }
  return (
    <div ref={ref} className="profile">
      <button className="avatar-btn" onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} aria-label={`Menu profil${syncBad ? ` (${SYNC_TEXT[sync.mode]})` : ''}`}>
        <span className="avatar">{initials}</span>{syncBad && <i className="avatar-dot" />}
      </button>
      {open && (
        <div className="menu" role="menu">
          <div className="menu-head"><b>{profile.name}</b><span>{profile.program}</span></div>
          <button role="menuitem" onClick={() => go('/settings')}><SettingsIcon size={16} /><span>Pengaturan<small className={syncBad ? 'bad' : ''}>{syncText}</small></span></button>
          <hr />
          <button role="menuitem" aria-label="Ganti tema terang/gelap" onClick={() => setState((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />} {theme === 'dark' ? 'Tema terang' : 'Tema gelap'}
          </button>
          {pwa.canInstall && <button role="menuitem" onClick={() => { setOpen(false); void installApp() }}><Download size={16} /> Install aplikasi</button>}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Rencana: a dropdown, not a page                                     */
/* ------------------------------------------------------------------ */

function PlanMenu({ on, where, current }: { on: boolean; where: 'top' | 'bottom'; current?: Section }) {
  const [open, setOpen] = useState(false)
  const route = useRoute()
  const [openedOn, setOpenedOn] = useState(route)
  if (openedOn !== route) { setOpenedOn(route); setOpen(false) }
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const click = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', click); document.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', click); document.removeEventListener('keydown', key) }
  }, [open])
  return <div ref={ref} className={`plan-menu ${where}`}>
    <button type="button" className={`plan-trigger ${on ? 'on' : ''}`} aria-haspopup="menu" aria-expanded={open} aria-current={on ? 'page' : undefined} onClick={() => setOpen(!open)}>
      <CalendarCheck size={20} strokeWidth={1.8} /><span>Rencana</span><ChevronDown size={15} className="plan-caret" />
    </button>
    {open && <div className="menu plan-list" role="menu" aria-label="Rencana">
      {PLAN_ITEMS.map((x) => <button key={x.path} role="menuitem" className={current === x.section ? 'current' : ''} onClick={() => { setOpen(false); navigate(x.path) }}>
        <span>{x.label}<small>{x.sub}</small></span>
      </button>)}
    </div>}
  </div>
}

/* ------------------------------------------------------------------ */
/* Shell                                                               */
/* ------------------------------------------------------------------ */

export default function App() {
  const route = useRoute()
  const raw = route.split('?')[0] || '/'
  const theme = useStore((s) => s.theme)
  const pwa = usePwa()
  const t = useTimer()
  const timerActive = t.running || elapsedMs(t) > 0
  const [search, setSearch] = useState(false)
  const [panel, setPanel] = useState(false)

  const item = ROUTES.find((n) => n.path === raw || n.alias?.includes(raw))
  const path = item?.path ?? raw
  useEffect(() => {
    if (item && item.path !== raw) window.history.replaceState(null, '', `#${item.path}${route.slice(raw.length)}`)
  }, [item, raw, route])

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { if (raw === '/') navigate('/today') }, [raw])
  useEffect(() => { window.scrollTo(0, 0) }, [path])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch((v) => !v) }
      if (e.key === 'Escape') { setSearch(false); setPanel(false) }
      if (e.key === 'Tab') {
        const dialog = document.querySelector<HTMLElement>('.task-modal, .modal, .drawer')
        if (!dialog) return
        const focusable = [...dialog.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')].filter((el) => el.getClientRects().length)
        const first = focusable[0], last = focusable.at(-1)
        if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { e.preventDefault(); last?.focus() }
        else if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { e.preventDefault(); first?.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => { document.title = `${item ? labelOf(item) : 'Halaman tidak ditemukan'} · atha` }, [item])

  const Page = item?.el
  const sectionTabs = item?.section ? SECTIONS[item.section] : null
  const places = (where: 'top' | 'bottom') => PLACES.map((p) => {
    const on = item?.place === p.id
    if (p.id === 'rencana') return <PlanMenu key={p.id} on={on} where={where} current={item?.section} />
    const Icon = p.icon
    return <a key={p.id} href={`#${p.path}`} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}><Icon size={20} strokeWidth={1.8} /><span>{p.label}</span></a>
  })
  return (
    <div className="app">
      <a className="skip-link" href="#main-content" onClick={(e) => { e.preventDefault(); document.getElementById('main-content')?.focus() }}>Langsung ke konten</a>
      <header className="topbar">
        <a className="brand" href="#/today" aria-label="atha, kembali ke hari ini">atha<span>.</span></a>
        <nav className="places" aria-label="Menu utama">{places('top')}</nav>
        <div className="topbar-tools">
          <button className="search-trigger" onClick={() => setSearch(true)} aria-label="Cari"><SearchIcon size={18} /><span>Cari</span><kbd>⌘K</kbd></button>
          <button className={`timer-btn ${t.running ? 'running' : ''}`} onClick={() => setPanel(true)} aria-label="Timer, catatan & bookmark" title="Timer, catatan & bookmark">
            <Timer size={18} />{timerActive && <StudyTimer compact />}
          </button>
          <ProfileMenu />
        </div>
      </header>
      <main id="main-content" className="content" tabIndex={-1}>
        {sectionTabs && <nav className="filters section-switch" aria-label="Bagian">
          {sectionTabs.map((x) => <a key={x.path} href={`#${x.path}`} aria-current={x.path === path ? 'page' : undefined}>{x.label}</a>)}
        </nav>}
        <Suspense fallback={<div className="empty">Memuat…</div>}>
          {Page ? <Page key={path} /> : (
            <div className="empty">Halaman tidak ditemukan. <a href="#/">Kembali ke hari ini</a></div>
          )}
        </Suspense>
      </main>
      <nav className="tabbar" aria-label="Menu utama (bawah)">{places('bottom')}</nav>
      {search && <Search onClose={() => setSearch(false)} />}
      {panel && <SidePanel onClose={() => setPanel(false)} />}
      {pwa.updateReady && (
        <div className="banner" role="status">
          <span className="small">Versi baru aplikasi tersedia.</span>
          <button className="sm primary" onClick={applyUpdate}>Muat ulang</button>
        </div>
      )}
      <ToastHost />
    </div>
  )
}
