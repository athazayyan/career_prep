import { lazy, Suspense, type ComponentType } from 'react'
import { ArrowRight, GraduationCap } from 'lucide-react'
import { FactTiles, ProgramHero, TileArt } from '../components/program'
import { ProgramTryouts } from '../components/ProgramTryouts'
import { DrillBoard } from '../components/DrillBoard'
import { GroupTabs, SourceList, type TabGroup } from '../components/workspace'
import { Card, EmbeddedPage, K, Progress } from '../components/ui'
import { pathwayById } from '../data/pathways'
import { readiness } from '../readiness'
import { navigate, useRoute, useStore, type PathwayId } from '../store'
import './programs.css'

/* One home for master's preparation: both campuses, plus the math, coding and tests they draw on.
   Each part has its own path so embedded pages keep their own ?tab= in the URL. */

type S2Section = 'ringkas' | 'eth' | 'um' | 'matematika' | 'coding' | 'ielts' | 'kuliah' | 'gre' | 'sat' | 'tryout' | 'latihan'
const S2_PATHS: Record<S2Section, string> = {
  ringkas: '/s2', eth: '/eth', um: '/um', matematika: '/s2/matematika', coding: '/s2/coding', ielts: '/s2/ielts', kuliah: '/s2/mata-kuliah',
  gre: '/s2/gre', sat: '/s2/sat', tryout: '/s2/tryout', latihan: '/s2/latihan',
}
/** Sections grouped like the other programs: one row of groups, a second row for the parts of a group. */
const GROUPS: TabGroup<S2Section>[] = [
  { id: 'ringkas', label: 'Ringkasan', subs: [{ id: 'ringkas', label: 'Ringkasan' }] },
  { id: 'kampus', label: 'Kampus', subs: [{ id: 'eth', label: 'ETH Zürich' }, { id: 'um', label: 'Universiti Malaya' }] },
  { id: 'belajar', label: 'Belajar', subs: [{ id: 'matematika', label: 'Matematika' }, { id: 'coding', label: 'Coding' }, { id: 'ielts', label: 'IELTS' }, { id: 'kuliah', label: 'Mata kuliah S2' }] },
  { id: 'tes', label: 'GRE & SAT', subs: [{ id: 'gre', label: 'GRE' }, { id: 'sat', label: 'SAT' }] },
  { id: 'tryout', label: 'Tryout', subs: [{ id: 'tryout', label: 'Tryout' }] },
  { id: 'latihan', label: 'Latihan soal', subs: [{ id: 'latihan', label: 'Latihan soal' }] },
]

const EMBEDDED: Partial<Record<S2Section, ComponentType>> = {
  eth: lazy(() => import('./ETH')),
  um: lazy(() => import('./UM')),
  matematika: lazy(() => import('./Math')),
  coding: lazy(() => import('./LeetCode')),
  ielts: lazy(() => import('./IELTS')),
  kuliah: lazy(() => import('./Courses')),
}

function CampusCard({ id, tile }: { id: PathwayId; tile: 'purple' | 'yellow' }) {
  const p = pathwayById(id)
  const state = useStore((s) => s)
  const r = readiness(state, id)
  return <article className="campus-card">
    <TileArt small tile={tile} tag={p.short} icon={GraduationCap} />
    <div className="campus-body">
      <h3>{p.name}</h3>
      <p className="small muted">{p.subtitle}</p>
      <p className="small"><K k={p.next.kind} /> {p.next.text}</p>
      <div className="row small"><span className="faint">Readiness</span><b className="num">{Math.round(r.value * 100)}%</b><span style={{ flex: 1, minWidth: 80 }}><Progress value={r.value * 100} /></span></div>
      <a className="btn primary" href={`#${p.route}`}>Buka {p.short} <ArrowRight size={16} /></a>
    </div>
  </article>
}

const STUDY: { id: S2Section; title: string; text: string; tone: 'purple' | 'yellow' | 'mist' | 'ink' }[] = [
  { id: 'matematika', title: 'Matematika', text: 'Aljabar linier, kalkulus, probabilitas dan statistik, optimisasi untuk ML.', tone: 'purple' },
  { id: 'coding', title: 'Coding', text: 'Struktur data dan algoritma, pola LeetCode, SQL, kompleksitas.', tone: 'yellow' },
  { id: 'gre', title: 'GRE', text: 'Quantitative dan Verbal Reasoning. Berguna bila kampus tujuan memintanya.', tone: 'mist' },
  { id: 'sat', title: 'SAT', text: 'Math dan Reading & Writing. Latihan dasar kuantitatif dan bahasa Inggris akademik.', tone: 'ink' },
]

function Overview() {
  return <div className="stack">
    <div className="grid g2">
      <CampusCard id="eth" tile="purple" />
      <CampusCard id="um" tile="yellow" />
    </div>
    <Card title="Yang perlu dipelajari">
      <div className="study-grid">
        {STUDY.map((s) => <a key={s.id} className={`study-tile tone-${s.tone}`} href={`#${S2_PATHS[s.id]}`}><b>{s.title}</b><span>{s.text}</span><ArrowRight size={16} /></a>)}
        <a className="study-tile tone-plain" href={`#${S2_PATHS.ielts}`}><b>IELTS</b><span>Syarat bahasa ETH dan UM.</span><ArrowRight size={16} /></a>
        <a className="study-tile tone-plain" href={`#${S2_PATHS.kuliah}`}><b>Mata kuliah S2</b><span>Persiapan mata kuliah ETH dan UM.</span><ArrowRight size={16} /></a>
      </div>
    </Card>
    <div className="callout info small"><K k="rekomendasi" /> Halaman aplikasi ETH CS/DS yang dibaca tidak menyebut GRE, dan SAT umumnya dipakai untuk masuk S1. Keduanya ada di sini sebagai latihan kuantitatif dan bahasa Inggris, dan berguna bila nanti mendaftar ke kampus yang memintanya.</div>
  </div>
}

function TestSection({ test }: { test: 'gre' | 'sat' }) {
  const gre = test === 'gre'
  return <div className="stack">
    <FactTiles items={gre ? [
      { label: 'Bagian', value: 'Writing · Verbal · Quant', tone: 'purple' },
      { label: 'Skor', value: 'V & Q 130–170 · AW 0–6', tone: 'yellow' },
      { label: 'Durasi', value: '±1 jam 58 menit' },
    ] : [
      { label: 'Bagian', value: 'Reading & Writing · Math', tone: 'purple' },
      { label: 'Skor', value: '400–1600 (2 × 200–800)', tone: 'yellow' },
      { label: 'Durasi', value: '2 jam 14 menit' },
    ]} />
    <Card title={gre ? 'Format GRE General Test' : 'Format SAT digital'} right={<K k="resmi" />}>
        {gre ? <ul>
          <li>Sejak 22 September 2023: sekitar 1 jam 58 menit, lima bagian.</li>
          <li>Analytical Writing selalu pertama: satu tugas "Analyze an Issue" (30 menit).</li>
          <li>Verbal Reasoning dan Quantitative Reasoning, masing-masing dua bagian, urutannya bisa berganti. Bisa ada satu bagian tanpa skor.</li>
          <li>Skor Verbal dan Quant 130–170, Analytical Writing 0–6 (kelipatan 0,5).</li>
        </ul> : <ul>
          <li>Dua bagian: Reading and Writing (64 menit) dan Math (70 menit), istirahat 10 menit di antaranya.</li>
          <li>Tiap bagian terdiri dari dua modul. Modul kedua adaptif: tingkat kesulitannya mengikuti hasil modul pertama.</li>
          <li>Skor tiap bagian 200–800, total 400–1600.</li>
        </ul>}
        <h3>Fokus latihan</h3>
        {gre ? <ul>
          <li>Quant: quantitative comparison (ingat angka negatif, pecahan, dan nol), persen berurutan, peluang, kombinatorika, statistik dasar.</li>
          <li>Verbal: text completion dengan kata petunjuk (although, far from, but), kosakata akademik, dan bacaan pendek: main idea, fungsi kalimat, inferensi.</li>
        </ul> : <ul>
          <li>Math: persamaan linier, sistem persamaan, kuadrat, fungsi, persen, lingkaran, statistik.</li>
          <li>Reading & Writing: batas kalimat dan tanda baca, transisi, kata dalam konteks, ide pokok, dan bukti (teks maupun data).</li>
        </ul>}
        <p className="small muted">Kosakata baru dari latihan bisa dicatat di <a href="#/kosakata">Kosakata</a>.</p>
    </Card>
    <SourceList keys={gre ? ['greGlance', 'greScores'] : ['satFormat', 'satScores']} />
    <div className="row"><a className="btn primary" href={`#/s2/latihan?materi=${gre ? 'GRE Quant' : 'SAT Math'}`}>Latihan soal {gre ? 'GRE' : 'SAT'}</a>{gre && <a className="btn" href="#/s2/tryout">Tryout GRE</a>}</div>
  </div>
}

export default function S2Page() {
  const route = useRoute()
  const path = route.split('?')[0]
  const section = (Object.entries(S2_PATHS).find(([, p]) => p === path)?.[0] ?? 'ringkas') as S2Section
  const Embedded = EMBEDDED[section]
  return <div className="program-page">
    <ProgramHero title="Studi S2" highlight="S2" sub="ETH Zürich dan Universiti Malaya, bersama matematika, coding, IELTS, dan mata kuliah yang perlu dipelajari."
      aside={<FactTiles items={[
        { label: 'Kampus', value: 'ETH · UM', tone: 'purple' },
        { label: 'Fokus', value: 'Math · Coding · Tes', tone: 'yellow' },
      ]} />} />
    <GroupTabs groups={GROUPS} value={section} onChange={(s) => navigate(S2_PATHS[s])} />
    {section === 'ringkas' && <Overview />}
    {section === 'tryout' && <ProgramTryouts program="s2" />}
    {section === 'latihan' && <DrillBoard program="s2" initialMateri={new URLSearchParams(route.split('?')[1]).get('materi') ?? undefined} />}
    {(section === 'gre' || section === 'sat') && <TestSection test={section} />}
    {Embedded && <EmbeddedPage.Provider value={true}>
      <div className="embedded-page" key={section}>
        <Suspense fallback={<div className="empty">Memuat…</div>}><Embedded /></Suspense>
      </div>
    </EmbeddedPage.Provider>}
  </div>
}
