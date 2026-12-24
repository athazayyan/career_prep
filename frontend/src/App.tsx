import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import {
  Award, BadgeCheck, BookA, BookOpen, Briefcase, CalendarCheck, CalendarDays, ChartColumn, ChevronDown, ClipboardCheck, Cloud, CloudOff,
  CodeXml, Compass, DatabaseBackup, Download, FileCheck, Gauge, GraduationCap, Landmark, Languages, Layers, LayoutDashboard, Library,
  Map as MapIcon, Menu, MessagesSquare, Moon, NotebookPen, PanelLeftClose, PiggyBank, RadioTower, RefreshCw, Scale, School, Search as SearchIcon,
  Send, ShieldCheck, Sigma, Sun, SunMedium, Target, Timer, TrendingUp, User, X, type LucideIcon,
} from 'lucide-react'
import { ToastHost, NotesBox } from './components/ui'
import { StudyTimer } from './components/StudyTimer'
import { navigate, setState, toggleBookmark, useRoute, useStore, type PathwayId } from './store'
import { useTimer } from './timer'
import { SEARCH_INDEX, type SearchItem } from './searchIndex'
import { isNotebookKey, notebookPages, noteRoute, noteText } from './notebook'
import { isWordbankKey, wordEntries } from './wordbank'
import { useSync, type SyncStatus } from './sync'
import { applyUpdate, installApp, usePwa } from './pwa'

const page = (f: () => Promise<{ default: ComponentType }>) => lazy(f)
const settings = () => import('./pages/Settings')
const settingsPage = (k: 'ProfilePage' | 'GoalsPage' | 'SourcesPage' | 'BackupPage') => lazy(() => settings().then((m) => ({ default: m[k] })))
const programPage = (k: 'LPSPage' | 'TelkomPage') => lazy(() => import('./pages/ProgramPages').then((m) => ({ default: m[k] })))
const s2Page = () => page(() => import('./pages/S2'))

/** hidden items are routes without their own sidebar entry; the sidebar highlights their parent instead. */
type NavItem = { path: string; label: string; icon: LucideIcon; el: ComponentType; pathways?: PathwayId[]; alias?: string[]; hidden?: boolean; parent?: string }
type NavGroup = { id: string; label: string; items: NavItem[] }

const NAV: NavGroup[] = [
  { id: 'workspace', label: 'Harian', items: [
    { path: '/overview', label: 'Overview', icon: LayoutDashboard, el: page(() => import('./pages/Overview')) },
    { path: '/today', label: 'Hari ini', icon: SunMedium, el: page(() => import('./pages/MyDay')) },
    { path: '/program', label: 'Program', icon: Compass, el: page(() => import('./pages/Programs')), alias: ['/programs'] },
    { path: '/planner', label: 'Rencana belajar', icon: CalendarCheck, el: page(() => import('./pages/Planner')) },
    { path: '/notes', label: 'Catatan', icon: NotebookPen, el: page(() => import('./pages/Notebook')) },
    { path: '/kosakata', label: 'Kosakata', icon: BookA, el: page(() => import('./pages/Vocabulary')), alias: ['/vocab'] },
    { path: '/roadmap', label: 'Roadmap', icon: MapIcon, el: page(() => import('./pages/Roadmap')) },
    { path: '/calendar', label: 'Kalender', icon: CalendarDays, el: page(() => import('./pages/Calendar')) },
  ] },
  { id: 'pathways', label: 'Program seleksi', items: [
    { path: '/bi', label: 'PCPM Bank Indonesia', icon: Landmark, el: page(() => import('./pages/BI')), pathways: ['bi'] },
    { path: '/ojk', label: 'PCAM OJK', icon: ShieldCheck, el: page(() => import('./pages/OJK')), pathways: ['ojk'] },
    { path: '/lps', label: 'PCP LPS', icon: PiggyBank, el: programPage('LPSPage') },
    { path: '/telkom', label: 'GPTP Telkom', icon: RadioTower, el: programPage('TelkomPage'), alias: ['/gptp'] },
    { path: '/s2', label: 'Studi S2', icon: GraduationCap, el: s2Page(), pathways: ['eth', 'um'] },
    { path: '/eth', label: 'Studi S2 · ETH Zürich', icon: GraduationCap, el: s2Page(), hidden: true, parent: '/s2' },
    { path: '/um', label: 'Studi S2 · Universiti Malaya', icon: School, el: s2Page(), hidden: true, parent: '/s2' },
    { path: '/s2/matematika', label: 'Studi S2 · Matematika', icon: Sigma, el: s2Page(), hidden: true, parent: '/s2' },
    { path: '/s2/coding', label: 'Studi S2 · Coding', icon: CodeXml, el: s2Page(), hidden: true, parent: '/s2' },
    { path: '/s2/gre', label: 'Studi S2 · GRE', icon: GraduationCap, el: s2Page(), hidden: true, parent: '/s2', alias: ['/gre'] },
    { path: '/s2/sat', label: 'Studi S2 · SAT', icon: GraduationCap, el: s2Page(), hidden: true, parent: '/s2', alias: ['/sat'] },
    { path: '/industry', label: 'Industri', icon: Briefcase, el: page(() => import('./pages/Private')), pathways: ['industry'], alias: ['/private'] },
  ] },
  { id: 'learning', label: 'Belajar', items: [
    { path: '/ielts', label: 'IELTS', icon: Languages, el: page(() => import('./pages/IELTS')) },
    { path: '/math', label: 'Mathematics', icon: Sigma, el: page(() => import('./pages/Math')) },
    { path: '/leetcode', label: 'LeetCode', icon: CodeXml, el: page(() => import('./pages/LeetCode')) },
    { path: '/courses', label: 'Graduate Courses', icon: BookOpen, el: page(() => import('./pages/Courses')) },
    { path: '/technical', label: 'Technical Skills', icon: CodeXml, el: page(() => import('./pages/Technical')) },
    { path: '/econ', label: 'Ekonomi & keuangan', icon: TrendingUp, el: page(() => import('./pages/Econ')) },
  ] },
  { id: 'practice', label: 'Latihan', items: [
    { path: '/tryout', label: 'Tryout', icon: Timer, el: page(() => import('./pages/TryoutCenter')) },
    { path: '/questions', label: 'Question Bank', icon: Library, el: page(() => import('./pages/QuestionBank')) },
    { path: '/flashcards', label: 'Flashcards', icon: Layers, el: page(() => import('./pages/FlashcardsPage')) },
    { path: '/interview', label: 'Interview Practice', icon: MessagesSquare, el: page(() => import('./pages/Interview')) },
    { path: '/mistakes', label: 'Mistake Notebook', icon: NotebookPen, el: page(() => import('./pages/Mistakes')) },
  ] },
  { id: 'applications', label: 'Lamaran & beasiswa', items: [
    { path: '/scholarships', label: 'Scholarships', icon: Award, el: page(() => import('./pages/Scholarships')) },
    { path: '/documents', label: 'Documents', icon: FileCheck, el: page(() => import('./pages/Documents')) },
    { path: '/applications', label: 'Application Tracker', icon: Send, el: page(() => import('./pages/Applications')) },
  ] },
  { id: 'insights', label: 'Progres', items: [
    { path: '/analytics', label: 'Progress Analytics', icon: ChartColumn, el: page(() => import('./pages/Analytics')) },
    { path: '/review', label: 'Weekly Review', icon: ClipboardCheck, el: page(() => import('./pages/Review')) },
    { path: '/readiness', label: 'Readiness Assessment', icon: Gauge, el: page(() => import('./pages/Readiness')) },
    { path: '/journal', label: 'Decision Journal', icon: Scale, el: page(() => import('./pages/Journal')) },
  ] },
  { id: 'settings', label: 'Pengaturan', items: [
    { path: '/settings/profile', label: 'Personal Profile', icon: User, el: settingsPage('ProfilePage') },
    { path: '/settings/goals', label: 'Goals & Preferences', icon: Target, el: settingsPage('GoalsPage'), alias: ['/settings'] },
    { path: '/settings/sources', label: 'Sources & Verification', icon: BadgeCheck, el: settingsPage('SourcesPage') },
    { path: '/settings/backup', label: 'Backup & Restore', icon: DatabaseBackup, el: settingsPage('BackupPage') },
  ] },
]
const ALL_ITEMS = NAV.flatMap((g) => g.items)
const GROUP_ICONS: Record<string, LucideIcon> = { pathways: Target, learning: BookOpen, practice: Layers, applications: Briefcase, insights: ChartColumn, settings: User }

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
  const [openGroup, setOpenGroup] = useState<string | null>(() => NAV.find((g) => g.id !== 'workspace' && g.items.some((n) => n.path === raw || n.alias?.includes(raw)))?.id ?? null)
  const priorityOf = (n: NavItem) => n.pathways?.length ? n.pathways.map((p) => priorities[p]).sort()[0] : 'Z'
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 900px)').matches)
  const menuButton = useRef<HTMLButtonElement>(null)
  const sidebarOpen = mobile ? menu : !collapsed
  useEffect(() => {
    const query = window.matchMedia('(max-width: 900px)')
    const change = () => { setMobile(query.matches); setMenu(false) }
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    if (!mobile || !menu) return
    const previousOverflow = document.body.style.overflow
    const trigger = menuButton.current
    document.body.style.overflow = 'hidden'
    const frame = requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.sidebar-close')?.focus())
    return () => { cancelAnimationFrame(frame); document.body.style.overflow = previousOverflow; trigger?.focus() }
  }, [mobile, menu])

  const item = ALL_ITEMS.find((n) => n.path === raw || n.alias?.includes(raw))
  const path = item?.path ?? raw
  const navPath = item?.parent ?? path
  useEffect(() => {
    if (item && item.path !== raw) window.history.replaceState(null, '', `#${item.path}${route.slice(raw.length)}`)
  }, [item, raw, route])

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { if (raw === '/') navigate('/today') }, [raw])
  const [prevPath, setPrevPath] = useState(path)
  if (prevPath !== path) { setPrevPath(path); setMenu(false); setOpenGroup(NAV.find((g) => g.id !== 'workspace' && g.items.some((n) => n.path === path))?.id ?? null) }
  useEffect(() => { window.scrollTo(0, 0) }, [path])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch((v) => !v) }
      if (e.key === 'Escape') { setSearch(false); setPanel(false); setMenu(false) }
      if (e.key === 'Tab') {
        const dialog = document.querySelector<HTMLElement>('.task-modal, .modal, .drawer') ?? document.querySelector<HTMLElement>('.sidebar[data-mobile-open="true"]')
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

  const toggleGroup = (id: string) => setOpenGroup((current) => current === id ? null : id)
  const toggleSidebar = () => { if (mobile) setMenu((v) => !v); else { setCollapsed(!collapsed); writeJSON('atha-sidebar-collapsed', !collapsed) } }

  const Page = item?.el
  return (
    <div className={`app ${collapsed ? 'collapsed' : ''}`}>
      <a className="skip-link" href="#main-content" onClick={(e) => { e.preventDefault(); document.getElementById('main-content')?.focus() }}>Langsung ke konten</a>
      {mobile && menu && <button className="scrim open" onClick={() => setMenu(false)} aria-label="Tutup menu" tabIndex={-1} />}
      <nav id="workspace-sidebar" className={`sidebar ${menu ? 'open' : ''}`} aria-label="Menu utama" aria-hidden={!sidebarOpen} inert={!sidebarOpen} data-mobile-open={mobile && menu ? 'true' : undefined}>
        <div className="brand">
          <a className="brand-home" href="#/today" aria-label="Atha, kembali ke hari ini"><span className="brand-text"><b>atha<span className="brand-dot">.</span></b><small>Ruang belajarmu</small></span></a>
          <button className="icon-btn sidebar-close" onClick={() => setMenu(false)} aria-label="Tutup sidebar"><X size={20} /></button>
        </div>
        <div className="sidebar-scroll nav">
          {NAV.map((g) => {
            const visible = g.items.filter((n) => !n.hidden && n.path !== '/overview')
            const items = g.id === 'pathways' ? [...visible].sort((a, b) => priorityOf(a).localeCompare(priorityOf(b))) : visible
            const isClosed = g.id !== 'workspace' && openGroup !== g.id
            const GroupIcon = GROUP_ICONS[g.id]
            const hasActivePage = items.some((n) => n.path === navPath)
            return (
              <div key={g.id} className={`nav-group ${isClosed ? 'closed' : ''} ${g.id === 'workspace' ? 'nav-daily' : ''}`}>
                {g.id === 'workspace' ? <div className="nav-caption">Ruang kerja</div> : <button className={`nav-group-btn ${hasActivePage ? 'has-active-page' : ''}`} onClick={() => toggleGroup(g.id)} aria-expanded={!isClosed} aria-controls={`nav-${g.id}`}>
                  {GroupIcon && <GroupIcon size={18} strokeWidth={1.7} />}<span>{g.label}</span><ChevronDown size={15} />
                </button>}
                <div id={`nav-${g.id}`} className="nav-items" hidden={isClosed}>
                  {items.map((n) => (
                    <a key={n.path} href={`#${n.path}`} className={navPath === n.path ? 'active' : ''} aria-current={navPath === n.path ? 'page' : undefined}>
                      <n.icon size={17} strokeWidth={1.7} /><span>{n.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        <div className="sidebar-foot"><button className="sidebar-search" onClick={() => { setMenu(false); setSearch(true) }}><SearchIcon size={17} /><span>Cari apa saja</span><kbd>⌘K</kbd></button></div>
      </nav>
      <div className="main">
        <header className="topbar">
          <button ref={menuButton} className="menu-btn icon-btn" onClick={toggleSidebar} aria-label={sidebarOpen ? 'Tutup sidebar' : 'Buka sidebar'} aria-expanded={sidebarOpen} aria-controls="workspace-sidebar" title={sidebarOpen ? 'Tutup sidebar' : 'Buka sidebar'}>{sidebarOpen && !mobile ? <PanelLeftClose size={20} /> : <Menu size={20} />}</button>
          <span className="topbar-location">{item?.label ?? 'Hari ini'}</span>
          <button className="search-trigger" onClick={() => setSearch(true)} aria-label="Cari"><SearchIcon size={17} /><span className="hide-sm">Cari</span></button>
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
        <main id="main-content" className="content" tabIndex={-1}>
          <Suspense fallback={<div className="empty">Memuat…</div>}>
            {Page ? <Page key={path} /> : (
              <div className="empty">Halaman tidak ditemukan. <a href="#/">Kembali ke hari ini</a></div>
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
