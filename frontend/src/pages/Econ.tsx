import { StudyModule } from '../components/StudyModule'
import { ECON_STUDY } from '../data/study/economics'
import { Card, K, PageHead, Progress, Tabs, useTab } from '../components/ui'
import { MasteryPicker } from '../components/workspace'
import { FlashDeck } from '../components/Flashcards'
import { ECON_MODULES } from '../data/econ'
import { KNOW_CARDS } from '../data/banks'
import { MASTERY_LABELS, useStore } from '../store'
import { BIKnowledge } from './BI'
import { OJKKnowledge, SharedMap } from './OJK'

const GROUPS = [...new Set(ECON_MODULES.map((m) => m.group))]

/** Economics modules with a mastery level each. Also shown inside the BI, OJK and LPS programs. */
export function EconModules() {
  const mastery = useStore((s) => s.mastery)
  const lvl = (id: string) => mastery[`econ:${id}`] ?? 0
  return (
        <div className="stack">
          <div className="callout small"><K k="rekomendasi" /> Modul disusun dari nama tahap seleksi dan fungsi BI/OJK. Level mastery Anda dipakai untuk menghitung kompetensi "Ekonomi makro & kebanksentralan" dan "Regulasi sektor jasa keuangan" di Readiness.</div>
          {GROUPS.map((g) => {
            const mods = ECON_MODULES.filter((m) => m.group === g)
            const avg = mods.reduce((a, m) => a + lvl(m.id), 0) / (mods.length * 4)
            return (
              <Card key={g} title={g} right={<span className="row small" style={{ gap: 8 }}><span style={{ width: 120 }}><Progress value={avg * 100} /></span><span className="num">{Math.round(avg * 100)}%</span></span>}>
                <table className="small">
                  <tbody>
                    {mods.map((m) => (
                      <tr key={m.id}>
                        <td><b>{m.title}</b><div className="tiny faint">{m.focus}</div></td>
                        <td className="faint" style={{ whiteSpace: 'nowrap' }}>{MASTERY_LABELS[lvl(m.id)]}</td>
                        <td style={{ width: 1 }}><MasteryPicker k={`econ:${m.id}`} compact /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )
          })}
        </div>
        )
}

export default function EconPage() {
  const [tab, setTab] = useTab<'mastery' | 'bi' | 'ojk' | 'peta' | 'kartu'>('mastery')
  return (
    <div>
      <PageHead id="econ" title="Financial & Economic Literacy" sub="Materi ekonomi makro, kebanksentralan, dan sektor jasa keuangan yang dipakai seleksi BI dan OJK. Satu tempat untuk materi yang sebelumnya tersebar di halaman BI dan OJK." />
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'mastery', label: 'Modul & mastery' }, { id: 'bi', label: 'Kebanksentralan (BI)' }, { id: 'ojk', label: 'Sektor jasa keuangan (OJK)' },
        { id: 'peta', label: 'Peta materi bersama' }, { id: 'kartu', label: 'Flashcard' },
      ]} />

      {tab === 'mastery' && <StudyModule module={ECON_STUDY} />}
      {tab === 'mastery' && <EconModules />}
      {tab === 'bi' && <BIKnowledge />}
      {tab === 'ojk' && <OJKKnowledge />}
      {tab === 'peta' && <SharedMap />}
      {tab === 'kartu' && (
        <Card title="Flashcard konsep BI & OJK" right={<K k="latihan">Ringkasan konsep</K>}>
          <p className="small muted">Untuk angka terkini (BI-Rate, target inflasi), selalu cek situs resmi BI/OJK.</p>
          <FlashDeck deckId="bi-ojk" cards={KNOW_CARDS} />
        </Card>
      )}
    </div>
  )
}
