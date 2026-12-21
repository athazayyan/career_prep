import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import {
  Award, BadgeCheck, BookOpen, Briefcase, CalendarCheck, CalendarDays, ChartColumn, ChevronDown, ClipboardCheck, Cloud, CloudOff,
  CodeXml, DatabaseBackup, Download, FileCheck, Gauge, GraduationCap, Landmark, Languages, Layers, LayoutDashboard, Library,
  Map as MapIcon, Menu, MessagesSquare, Moon, NotebookPen, PanelLeftClose, PanelLeftOpen, RefreshCw, Scale, School, Search as SearchIcon,
  Send, ShieldCheck, Sigma, Sun, SunMedium, Target, Timer, TrendingUp, User, X, type LucideIcon,
} from 'lucide-react'
import { ToastHost, NotesBox } from './components/ui'
import { StudyTimer } from './components/StudyTimer'
import { navigate, setState, toggleBookmark, useRoute, useStore, type PathwayId } from './store'
import { useTimer } from './timer'
import { SEARCH_INDEX } from './searchIndex'
import { useSync, type SyncStatus } from './sync'
import { applyUpdate, installApp, usePwa } from './pwa'

const page = (f: () => Promise<{ default: ComponentType }>) => lazy(f)
const settings = () => import('./pages/Settings')
const settingsPage = (k: 'ProfilePage' | 'GoalsPage' | 'SourcesPage' | 'BackupPage') => lazy(() => settings().then((m) => ({ default: m[k] })))

type NavItem = { path: string; label: string; icon: LucideIcon; el: ComponentType; pathway?: PathwayId; alias?: string[] }
type NavGroup = { id: string; label: string; items: NavItem[] }

const NAV: NavGroup[] = [
  { id: 'workspace', label: 'Workspace', items: [
    { path: '/overview', label: 'Overview', icon: LayoutDashboard, el: page(() => import('./pages/Overview')) },
    { path: '/today', label: 'Today', icon: SunMedium, el: page(() => import('./pages/MyDay')) },
    { path: '/planner', label: 'Study Planner', icon: CalendarCheck, el: page(() => import('./pages/Planner')) },
    { path: '/roadmap', label: 'Roadmap', icon: MapIcon, el: page(() => import('./pages/Roadmap')) },
  ] },
  { id: 'pathways', label: 'Career Pathways', items: [
    { path: '/bi', label: 'Bank Indonesia', icon: Landmark, el: page(() => import('./pages/BI')), pathway: 'bi' },
    { path: '/ojk', label: 'OJK', icon: ShieldCheck, el: page(() => import('./pages/OJK')), pathway: 'ojk' },
    { path: '/eth', label: 'ETH Zürich', icon: GraduationCap, el: page(() => import('./pages/ETH')), pathway: 'eth' },
    { path: '/um', label: 'Universiti Malaya', icon: School, el: page(() => import('./pages/UM')), pathway: 'um' },
    { path: '/industry', label: 'Industry Careers', icon: Briefcase, el: page(() => import('./pages/Private')), pathway: 'industry', alias: ['/private'] },
  ] },
  { id: 'learning', label: 'Learning Center', items: [
    { path: '/ielts', label: 'IELTS', icon: Languages, el: page(() => import('./pages/IELTS')) },
    { path: '/math', label: 'Mathematics', icon: Sigma, el: page(() => import('./pages/Math')) },
    { path: '/leetcode', label: 'LeetCode', icon: CodeXml, el: page(() => import('./pages/LeetCode')) },
    { path: '/courses', label: 'Graduate Courses', icon: BookOpen, el: page(() => import('./pages/Courses')) },
    { path: '/technical', label: 'Technical Skills', icon: CodeXml, el: page(() => import('./pages/Technical')) },
    { path: '/econ', label: 'Financial & Economic Literacy', icon: TrendingUp, el: page(() => import('./pages/Econ')) },
  ] },
  { id: 'practice', label: 'Practice Center', items: [
    { path: '/tryout', label: 'Tryout', icon: Timer, el: page(() => import('./pages/TryoutCenter')) },
    { path: '/questions', label: 'Question Bank', icon: Library, el: page(() => import('./pages/QuestionBank')) },
    { path: '/flashcards', label: 'Flashcards', icon: Layers, el: page(() => import('./pages/FlashcardsPage')) },
    { path: '/interview', label: 'Interview Practice', icon: MessagesSquare, el: page(() => import('./pages/Interview')) },
    { path: '/mistakes', label: 'Mistake Notebook', icon: NotebookPen, el: page(() => import('./pages/Mistakes')) },
  ] },
  { id: 'applications', label: 'Application Center', items: [
    { path: '/scholarships', label: 'Scholarships', icon: Award, el: page(() => import('./pages/Scholarships')) },
    { path: '/documents', label: 'Documents', icon: FileCheck, el: page(() => import('./pages/Documents')) },
    { path: '/applications', label: 'Application Tracker', icon: Send, el: page(() => import('./pages/Applications')) },
    { path: '/calendar', label: 'Important Deadlines', icon: CalendarDays, el: page(() => import('./pages/Calendar')) },
  ] },
  { id: 'insights', label: 'Insights', items: [
    { path: '/analytics', label: 'Progress Analytics', icon: ChartColumn, el: page(() => import('./pages/Analytics')) },
    { path: '/review', label: 'Weekly Review', icon: ClipboardCheck, el: page(() => import('./pages/Review')) },
    { path: '/readiness', label: 'Readiness Assessment', icon: Gauge, el: page(() => import('./pages/Readiness')) },
    { path: '/journal', label: 'Decision Journal', icon: Scale, el: page(() => import('./pages/Journal')) },
  ] },
  { id: 'settings', label: 'Settings', items: [
    { path: '/settings/profile', label: 'Personal Profile', icon: User, el: settingsPage('ProfilePage') },
    { path: '/settings/goals', label: 'Goals & Preferences', icon: Target, el: settingsPage('GoalsPage'), alias: ['/settings'] },
    { path: '/settings/sources', label: 'Sources & Verification', icon: BadgeCheck, el: settingsPage('SourcesPage') },
    { path: '/settings/backup', label: 'Backup & Restore', icon: DatabaseBackup, el: settingsPage('BackupPage') },
  ] },
]
const ALL_ITEMS = NAV.flatMap((g) => g.items)

/* ------------------------------------------------------------------ */
/* Search (⌘K)                                                         */
/* ------------------------------------------------------------------ */

function routeForKey(k: string): string {
  const map: [string, string][] = [
    ['bi', '/bi'], ['ojk', '/ojk'], ['eth', '/eth'], ['um', '/um'], ['industry', '/industry'], ['ielts', '/ielts'], ['lc', '/leetcode'], ['math', '/math'],
    ['course', '/courses'], ['econ', '/econ'], ['sch', '/scholarships'], ['lpdp', '/scholarships?tab=lpdp'], ['priv', '/industry'], ['cv', '/industry?tab=cv'],
    ['sql', '/industry?tab=sql'], ['job', '/industry?tab=cari'], ['roadmap', '/roadmap'], ['review', '/review'], ['day', '/today'],
  ]
  const hit = map.find(([p]) => k.startsWith(p))
  return hit ? hit[1] : '/'
}

function Search({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const [hl, setHl] = useState(0)
  const notes = useStore((s) => s.notes)
  const texts = useStore((s) => s.texts)
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => ref.current?.focus(), [])
  const results = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return SEARCH_INDEX.filter((x) => x.kind === 'Halaman')
    const words = t.split(/\s+/)
    const match = (s: string) => words.every((w) => s.toLowerCase().includes(w))
    const own = [
      ...Object.entries(notes).filter(([, v]) => v && match(v)).map(([k, v]) => ({ kind: 'Catatan', title: v.slice(0, 90), route: routeForKey(k), sub: k })),
      ...Object.entries(texts).filter(([k, v]) => v && v.length > 20 && !k.startsWith('sch-stage') && !k.startsWith('rate-') && match(v)).map(([k, v]) => ({ kind: 'Draf', title: v.slice(0, 90), route: routeForKey(k), sub: k })),
    ]
    const hits = SEARCH_INDEX.filter((x) => match(`${x.title} ${x.sub ?? ''} ${x.kind}`))
    const rank = (x: { kind: string; title: string }) => (x.kind === 'Halaman' || x.kind === 'Bagian' ? 0 : 2) - (match(x.title) ? 1 : 0)
    return [...hits.sort((a, b) => rank(a) - rank(b)), ...own].slice(0, 60)
  }, [q, notes, texts])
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
  const filled = Object.entries(notes).filter(([k, v]) => v.trim() && k !== 'quick')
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
/* Sync status + login                                                 */
/* ------------------------------------------------------------------ */

const SYNC_TEXT: Record<SyncStatus['mode'], string> = {
  checking: 'Menghubungkan…', synced: 'Tersinkron', syncing: 'Menyinkronkan…', offline: 'Offline', local: 'Lokal saja', auth: 'Perlu login',
}

function SyncPill() {
  const s = useSync()
  const bad = s.mode === 'offline' || s.mode === 'auth'
  const Icon = s.mode === 'syncing' || s.mode === 'checking' ? RefreshCw : bad || s.mode === 'local' ? CloudOff : Cloud
  const title = s.mode === 'local'
    ? 'Data hanya di browser ini. Hubungkan server di Settings → Backup & Restore.'
    : `${SYNC_TEXT[s.mode]}${s.pending ? ` · ${s.pending} perubahan menunggu` : ''}${s.lastSync ? ` · terakhir ${new Date(s.lastSync).toLocaleTimeString('id-ID')}` : ''}${s.error ? ` · ${s.error}` : ''}`
  return (
    <a href="#/settings/backup" className={`sync-pill ${bad ? 'bad' : ''}`} title={title}>
      <Icon size={13} /> <span className="hide-sm">{SYNC_TEXT[s.mode]}{s.pending && s.mode !== 'synced' ? ` · ${s.pending}` : ''}</span>
    </a>
  )
}

/* ------------------------------------------------------------------ */
/* Profile menu                                                        */
/* ------------------------------------------------------------------ */

function ProfileMenu() {
  const [open, setOpen] = useState(false)
  const profile = useStore((s) => s.settings.profile)
  const pwa = usePwa()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const on = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', on)
    return () => document.removeEventListener('mousedown', on)
  }, [open])
  const initials = profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'A'
  const go = (to: string) => { setOpen(false); navigate(to) }
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button className="icon-btn" onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} aria-label="Menu profil"><span className="avatar">{initials}</span></button>
      {open && (
        <div className="menu" role="menu">
          <div style={{ padding: '6px 10px' }}><b className="small">{profile.name}</b><div className="tiny faint">{profile.program}</div></div>
          <hr />
          <button role="menuitem" onClick={() => go('/settings/profile')}><User size={15} /> Personal Profile</button>
          <button role="menuitem" onClick={() => go('/settings/goals')}><Target size={15} /> Goals & Preferences</button>
          <button role="menuitem" onClick={() => go('/settings/backup')}><DatabaseBackup size={15} /> Backup & Restore</button>
          {pwa.canInstall && <button role="menuitem" onClick={() => { setOpen(false); void installApp() }}><Download size={15} /> Install aplikasi</button>}

        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Shell                                                               */
/* ------------------------------------------------------------------ */

const readJSON = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : d } catch { return d } }
const writeJSON = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }

export default function App() {
  const route = useRoute()
  const raw = route.split('?')[0] || '/'
  const theme = useStore((s) => s.theme)
  const priorities = useStore((s) => s.settings.priorities)
  const pwa = usePwa()
  const timerState = useTimer()
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const [panel, setPanel] = useState(false)
  const [collapsed, setCollapsed] = useState(() => readJSON('atha-sidebar-collapsed', false))
  const [closed, setClosed] = useState<string[]>(() => readJSON('atha-nav-closed', []))

  const item = ALL_ITEMS.find((n) => n.path === raw || n.alias?.includes(raw))
  const path = item?.path ?? raw
  useEffect(() => {
    if (item && item.path !== raw) window.history.replaceState(null, '', `#${item.path}${route.slice(raw.length)}`)
  }, [item, raw, route])

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { if (raw === '/') navigate('/today') }, [raw])
  const [prevPath, setPrevPath] = useState(path)
  if (prevPath !== path) { setPrevPath(path); setMenu(false) }
  useEffect(() => { window.scrollTo(0, 0) }, [path])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch((v) => !v) }
      if (e.key === 'Escape') { setSearch(false); setPanel(false); setMenu(false) }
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
  useEffect(() => { document.title = `${item?.label ?? 'Halaman tidak ditemukan'} · ATHA Career Workspace` }, [item])

  const toggleGroup = (id: string) => { const next = closed.includes(id) ? closed.filter((x) => x !== id) : [...closed, id]; setClosed(next); writeJSON('atha-nav-closed', next) }
  const toggleCollapsed = () => { setCollapsed(!collapsed); writeJSON('atha-sidebar-collapsed', !collapsed) }



  const Page = item?.el
  return (
    <div className={`app ${collapsed ? 'collapsed' : ''}`}>
      <div className={`scrim ${menu ? 'open' : ''}`} onClick={() => setMenu(false)} />
      <nav className={`sidebar ${menu ? 'open' : ''}`} aria-label="Menu utama">
        <div className="brand">
          <div className="brand-mark">a<span>✳</span></div>
          <div className="brand-text"><b>atha<span className="brand-dot">.</span></b><small>your next chapter</small></div>
        </div>
        <div className="sidebar-scroll nav">
          {NAV.map((g) => {
            const items = g.id === 'pathways' ? [...g.items].sort((a, b) => priorities[a.pathway!].localeCompare(priorities[b.pathway!])) : g.items
            const isClosed = closed.includes(g.id) && !items.some((i) => i.path === path)
            return (
              <div key={g.id} className={`nav-group ${isClosed ? 'closed' : ''}`}>
                <button className="nav-group-btn" onClick={() => toggleGroup(g.id)} aria-expanded={!isClosed}><span>{g.label}</span><ChevronDown size={13} /></button>
                <div className="nav-items">
                  {items.map((n) => (
                    <a key={n.path} href={`#${n.path}`} className={path === n.path ? 'active' : ''} aria-current={path === n.path ? 'page' : undefined} title={collapsed ? n.label : undefined}>
                      <n.icon size={16} strokeWidth={1.8} />
                      <span>{n.label}</span>
                      {n.pathway && <em className="prio" title="Prioritas (ubah di header halaman atau Settings → Goals)">{priorities[n.pathway]}</em>}
                    </a>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        <div className="sidebar-foot">
          <div className="sidebar-note"><span className="status-dot" /> A little progress, every day.</div>
          <button className="icon-btn collapse-btn" onClick={toggleCollapsed} aria-label={collapsed ? 'Lebarkan sidebar' : 'Ciutkan sidebar'} title={collapsed ? 'Lebarkan sidebar' : 'Ciutkan sidebar'}>
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>
      </nav>
      <div className="main">
        <header className="topbar">
          <span className="topbar-location hide-sm">My workspace <span>/</span> <b>{item?.label ?? "Today"}</b></span>
          <button className="menu-btn icon-btn" onClick={() => setMenu(true)} aria-label="Buka menu" aria-expanded={menu}><Menu size={18} /></button>
          <button className="search-trigger" onClick={() => setSearch(true)}>
            <SearchIcon size={15} /> <span className="hide-sm">Cari…</span> <span className="kbd hide-sm">⌘K</span>
          </button>
          <span style={{ flex: 1 }} />
          <SyncPill />
          <button className={`sm ${timerState.running ? 'on' : 'ghost'}`} onClick={() => setPanel(true)} title="Timer, catatan & bookmark">
            <Timer size={15} /> <StudyTimer compact />
          </button>
          <button className="icon-btn" onClick={() => setState((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))} title="Ganti tema" aria-label="Ganti tema terang/gelap">
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <ProfileMenu />
        </header>
        <main className="content">
          <Suspense fallback={<div className="empty">Memuat…</div>}>
            {Page ? <Page key={path} /> : (
              <div className="empty">Halaman tidak ditemukan. <a href="#/">Kembali ke Overview</a></div>
            )}
          </Suspense>
        </main>
      </div>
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
