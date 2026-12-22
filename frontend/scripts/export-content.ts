/*
  Exports the app's structured learning content to backend/prisma/content/content.json,
  which the backend seed loads into the CONTENT tables. Run after editing src/data/*:
    npm run content:export   (then: cd ../backend && npm run db:seed)
*/
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PATHWAYS, SOURCE_GROUPS } from '../src/data/pathways'
import { S } from '../src/data/profile'
import { COMPETENCIES, WEIGHTS } from '../src/readiness'
import { MATH_TOPICS } from '../src/data/math'
import { COURSES } from '../src/data/courses'
import { ECON_MODULES } from '../src/data/econ'
import { LC_TOPICS } from '../src/data/leetcode'
import { TECH_TOPICS } from '../src/data/technical'
import { BANKS } from '../src/data/banks'
import { SCHOLARSHIPS } from '../src/data/scholarships'
import { WEEKS } from '../src/data/roadmap'
import { BI_DOCS, OJK_DOCS, ETH_CHECK, UM_CHECK } from '../src/data/pathwayData'
import { INTERVIEW_SETS } from '../src/data/interviews'
import { IELTS_SECTIONS } from '../src/data/ieltsSections'
import { CAREER_STUDY } from '../src/data/study/career'
import { ECON_STUDY } from '../src/data/study/economics'
import { FOUNDATIONS } from '../src/data/study/foundations'
import { IELTS_STUDY } from '../src/data/study/ielts'

const here = dirname(fileURLToPath(import.meta.url))
const out = resolve(here, '../../backend/prisma/content/content.json')

const paths = PATHWAYS.map((p, i) => ({ id: p.id, name: p.name, short: p.short, subtitle: p.subtitle, sortOrder: i }))
const reqs: Record<string, { label: string; hint?: string; id: string }[]> = { bi: BI_DOCS, ojk: OJK_DOCS, eth: ETH_CHECK, um: UM_CHECK }
const requirements = Object.entries(reqs).flatMap(([pathId, list]) =>
  list.map((d, i) => ({ id: `${pathId}:${d.id}`, pathId, category: 'dokumen', text: d.hint ? `${d.label} — ${d.hint}` : d.label, label: 'verifikasi', sortOrder: i })))
const milestones = PATHWAYS.map((p) => ({ id: `${p.id}:next`, pathId: p.id, title: p.next.text, date: null, label: p.next.kind, note: null }))

const competencies = COMPETENCIES.map((c) => ({ id: c.id, name: c.label, description: c.how, route: c.route }))
const pathCompetencies = Object.entries(WEIGHTS).flatMap(([pathId, w]) => Object.entries(w).map(([competencyId, weight]) => ({ pathId, competencyId, weight })))

const MATH_COMP = (id: string) => id.startsWith('la') ? ['linalg'] : id.startsWith('calc') ? ['calculus'] : id.startsWith('prob') || id.startsWith('stat') ? ['probstat'] : id.startsWith('opt') ? ['optim'] : ['discrete']
const subjects = [
  { id: 'ielts', title: 'IELTS', description: 'Persiapan IELTS Academic: listening, reading, writing, speaking, vocabulary.', sortOrder: 0 },
  { id: 'mathematics', title: 'Mathematics', description: 'Matematika untuk ML dan S2.', sortOrder: 1 },
  { id: 'leetcode', title: 'LeetCode', description: 'Roadmap pola coding interview.', sortOrder: 2 },
  { id: 'courses', title: 'Graduate Courses', description: 'Persiapan mata kuliah ETH dan UM.', sortOrder: 3 },
  { id: 'economics', title: 'Economics & Finance', description: 'Materi bersama BI dan OJK.', sortOrder: 4 },
  { id: 'technical', title: 'Technical Skills', description: 'Python, SQL, data, ML, rekayasa.', sortOrder: 5 },
  { id: 'career', title: 'Persiapan Karier & Studi', description: 'Panduan belajar BI, OJK, ETH, UM, industri, beasiswa, dan seleksi.', sortOrder: 6 },
]
const courses: object[] = []
const lessons: object[] = []
const addCourse = (id: string, subjectId: string, title: string, description: string, label: string) => { courses.push({ id, subjectId, title, description, label, sortOrder: courses.length }) }
const addLesson = (id: string, courseId: string, title: string, summary: string, body: unknown, comps: string[]) => { lessons.push({ id, courseId, title, summary, body, sortOrder: lessons.length, competencies: comps }) }

addCourse('ielts-academic', 'ielts', 'IELTS Academic', 'Bagian-bagian tes dan latihan.', 'latihan')
for (const s of IELTS_SECTIONS) addLesson(`ielts:${s.id}`, 'ielts-academic', s.title, s.summary, IELTS_STUDY[s.id]?.lessons ?? null, ['english'])
addCourse('math-core', 'mathematics', 'Matematika inti untuk ML', '15 topik dengan contoh, NumPy, dan latihan.', 'latihan')
for (const t of MATH_TOPICS) addLesson(`math:${t.id}`, 'math-core', t.title, t.intuition, t, MATH_COMP(t.id))
addCourse('lc-roadmap', 'leetcode', 'Roadmap pola', 'Topik mingguan dengan latihan orisinal.', 'latihan')
for (const t of LC_TOPICS) addLesson(`lc:${t.id}`, 'lc-roadmap', t.title, t.why, { idea: t.idea, example: t.example, exercise: t.exercise }, ['algo'])
for (const uni of ['ETH', 'UM']) addCourse(`courses-${uni.toLowerCase()}`, 'courses', `Persiapan mata kuliah ${uni}`, 'Info resmi (bila terverifikasi) dipisahkan dari materi persiapan buatan sendiri.', 'latihan')
for (const c of COURSES) addLesson(`course:${c.id}`, `courses-${c.uni.toLowerCase()}`, c.title, c.description, { official: c.official, verified: c.verified }, ['ml'])
addCourse('econ-shared', 'economics', 'Ekonomi & keuangan (BI/OJK)', 'Materi bersama untuk dua jalur.', 'latihan')
for (const m of ECON_MODULES) addLesson(`econ:${m.id}`, 'econ-shared', m.title, m.focus, ECON_STUDY.lessons.find((entry) => entry.id === m.id) ?? null, m.id.startsWith('ojk') ? ['finreg'] : ['macro'])
addCourse('tech-skills', 'technical', 'Technical Skills', 'Python, SQL, data, ML, rekayasa.', 'latihan')
for (const t of TECH_TOPICS) addLesson(`tech:${t.id}`, 'tech-skills', t.title, t.summary, t, t.competencies)

for (const module of [
  ...Object.values(IELTS_STUDY), ...Object.values(FOUNDATIONS),
  ...Object.values(CAREER_STUDY), ECON_STUDY,
]) {
  addCourse(module.id, module.subject, module.title, module.lessons.map((entry) => entry.title).join(' · '), 'latihan')
  for (const entry of module.lessons) {
    const competencies = module.subject === 'economics'
      ? [entry.id.startsWith('ojk') ? 'finreg' : 'macro']
      : module.competencies
    addLesson(`study:${module.id}:${entry.id}`, module.id, entry.title, entry.goal, entry, competencies)
  }
}

const qmap = new Map<string, object>()
const banks = BANKS.map((b) => {
  for (const q of b.pool) qmap.set(q.id, {
    id: q.id, topic: q.topic, difficulty: q.difficulty, prompt: q.prompt, passage: q.passage ?? null, explanation: q.explanation,
    options: q.options.map((text, i) => ({ id: `${q.id}:o${i}`, text, position: i, isCorrect: i === q.answer })),
  })
  return { id: b.id, title: b.label, secPerQ: b.secPerQ, defaultCount: b.count, questionIds: b.pool.map((q) => q.id) }
})

const codingProblems = LC_TOPICS.flatMap((t) => t.problems.map((p) => ({ id: p.slug, title: p.title, url: `https://leetcode.com/problems/${p.slug}/`, difficulty: p.diff, pattern: t.title, topicId: t.id })))
const interviewQuestions = INTERVIEW_SETS.flatMap((s) => s.items.map((q) => ({ id: `${s.prefix}:${q.id}`, set: s.id, prompt: q.q, hint: q.tip })))

const scholarships = SCHOLARSHIPS.map((s) => ({
  id: s.id, name: s.name, provider: s.provider, country: s.dest, level: s.level, coverage: s.coverage,
  eligibility: s.eligibility.join('\n'), period: s.timeline ?? '', url: (s as { src?: { url?: string } }).src?.url ?? '', label: s.verified, checkedOn: null, data: s,
}))

const groupOf = new Map(SOURCE_GROUPS.flatMap((g) => g.keys.map((k) => [k, g.label] as const)))
const sources = Object.entries(S).map(([id, s]) => {
  const src = s as { label: string; url: string; checked?: string; type?: string }
  let publisher = ''
  try { publisher = new URL(src.url).hostname.replace(/^www\./, '') } catch { publisher = '' }
  return { id, title: src.label, url: src.url, publisher, groupName: groupOf.get(id) ?? 'Lainnya', verifiedOn: src.checked ?? null, applicableYear: null, status: src.type === 'resmi' ? 'fakta' : src.type === 'media' ? 'historis' : 'verifikasi', notes: src.type ?? null }
})

const roadmap = { id: 'r90', title: 'Roadmap 90 hari', days: 90, weeks: WEEKS.map((w) => ({ id: `r90:w${w.n}`, index: w.n, title: w.theme, objectives: w.targets })) }

const content = { paths, requirements, milestones, competencies, pathCompetencies, subjects, courses, lessons, banks, questions: [...qmap.values()], codingProblems, interviewQuestions, scholarships, sources, roadmap }
const hash = createHash('sha256').update(JSON.stringify(content)).digest('hex').slice(0, 16)
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify({ hash, exportedAt: new Date().toISOString(), ...content }, null, 1))
console.log(`content ${hash}: ${paths.length} paths, ${lessons.length} lessons, ${qmap.size} questions, ${codingProblems.length} problems, ${interviewQuestions.length} interview, ${scholarships.length} scholarships, ${sources.length} sources -> ${out}`)
