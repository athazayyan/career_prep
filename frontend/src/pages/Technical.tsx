import { StudyModule } from '../components/StudyModule'
import { FOUNDATIONS } from '../data/study/foundations'
import { Card, Code, K, NotesBox, PageHead, useTab } from '../components/ui'
import { DocLayout, MasteryPicker } from '../components/workspace'
import { TECH_TOPICS } from '../data/technical'
import { useStore } from '../store'
export default function Technical() {
  const [selected, select] = useTab(TECH_TOPICS[0].id)
  const mastery = useStore((s) => s.mastery)
  const topic = TECH_TOPICS.find((v) => v.id === selected) ?? TECH_TOPICS[0]
  return <div><PageHead id="technical" title="Technical Skills" sub="Python, SQL, data, machine learning, dan rekayasa. Materi persiapan orisinal, dipelajari satu topik setiap kali." />
    <StudyModule module={FOUNDATIONS.technical} />
    <DocLayout outline={[...new Set(TECH_TOPICS.map((v) => v.group))].map((group) => ({ label: group, items: TECH_TOPICS.filter((v) => v.group === group).map((v) => ({ id: v.id, label: v.title, level: mastery[`tech:${v.id}`] ?? 0 })) }))} value={topic.id} onSelect={select} toc={[]}>
      <Card title={topic.title} right={<K k="latihan" />}><p>{topic.summary}</p><MasteryPicker k={`tech:${topic.id}`} /><h3 className="mt">Tujuan belajar</h3><ul>{topic.objectives.map((v) => <li key={v}>{v}</li>)}</ul><h3>Konsep inti</h3><ul>{topic.ideas.map((v) => <li key={v}>{v}</li>)}</ul><h3>{topic.code.title}</h3><Code>{topic.code.src}</Code><h3>Latihan mandiri</h3><p>{topic.exercise.prompt}</p><details><summary>Petunjuk</summary><p>{topic.exercise.hint}</p></details><details><summary>Pembahasan</summary><Code>{topic.exercise.solution}</Code></details><h3 className="mt">Kesalahan umum</h3><ul>{topic.pitfalls.map((v) => <li key={v}>{v}</li>)}</ul>{topic.project && <p>Proyek: {topic.project}</p>}<h3>Referensi</h3><ul>{topic.refs.map((v) => <li key={v.url}><a href={v.url} target="_blank" rel="noreferrer">{v.label}</a></li>)}</ul><NotesBox id={`tech:${topic.id}`} /></Card>
    </DocLayout></div>
}
