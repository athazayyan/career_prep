import { StudyModule } from '../components/StudyModule'
import { CAREER_STUDY } from '../data/study/career'
import { Card, K, PageHead, Progress, Tabs, useTab } from '../components/ui'
import { InterviewPractice, type InterviewQ } from '../components/Practice'
import { BI_INTERVIEW, INDUSTRY_INTERVIEW, OJK_INTERVIEW } from '../data/pathwayData'
import { useStore } from '../store'

const SETS: { id: 'bi' | 'ojk' | 'industry'; label: string; prefix: string; items: InterviewQ[]; color: string }[] = [
  { id: 'bi', label: 'Bank Indonesia', prefix: 'bi-int', items: BI_INTERVIEW, color: 'var(--t-bi)' },
  { id: 'ojk', label: 'OJK', prefix: 'ojk-int', items: OJK_INTERVIEW, color: 'var(--t-ojk)' },
  { id: 'industry', label: 'Industry (teknis & behavioral)', prefix: 'priv', items: INDUSTRY_INTERVIEW, color: 'var(--t-industry)' },
]

export default function InterviewPage() {
  const [tab, setTab] = useTab<'bi' | 'ojk' | 'industry'>('bi')
  const texts = useStore((s) => s.texts)
  const drafted = (p: string, items: InterviewQ[]) => items.filter((i) => (texts[`${p}:${i.id}`] ?? '').trim().length > 40).length
  const cur = SETS.find((x) => x.id === tab)!
  return (
    <div>
      <PageHead id="interview" title="Interview Practice" sub="Semua bank pertanyaan wawancara dalam satu tempat. Draf jawaban sama dengan yang ada di halaman jalur masing-masing." />
      <div className="grid g3 mb">
        {SETS.map((x) => {
          const n = drafted(x.prefix, x.items)
          return (
            <div key={x.id} className="kpi">
              <div className="l">{x.label}</div>
              <div className="v">{n}<small> / {x.items.length} draf</small></div>
              <Progress value={(n / x.items.length) * 100} color={x.color} />
            </div>
          )
        })}
      </div>
      <StudyModule module={CAREER_STUDY.interview} />
      <Tabs value={tab} onChange={setTab} tabs={SETS.map((x) => ({ id: x.id, label: x.label }))} />
      <Card>
        <InterviewPractice key={cur.id} prefix={cur.prefix} items={cur.items} intro={<div className="callout small"><K k="latihan" /> Pertanyaan latihan disusun dari profil Anda dan jenis tahap yang disebut sumber resmi. Ini bukan pertanyaan asli seleksi. Gunakan STAR, tulis poin (bukan naskah hafalan), lalu latih dengan suara.</div>} />
      </Card>
    </div>
  )
}
