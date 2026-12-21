/*
  Idempotent content seed.
  - Upserts CONTENT tables only (paths, competencies, lessons, questions, scholarships, sources, roadmap).
  - Never deletes or rewrites personal data. CareerPath.priority is set only when the row is created.
  - Content that disappeared from content.json is marked `retired`, not deleted, so old attempts and
    progress keep their meaning.
  Run as often as you like: npm run db:seed
*/
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import 'dotenv/config'
import { createPrisma } from '../src/database/prisma.js'

interface Content {
  hash: string
  paths: { id: string; name: string; short: string; subtitle: string; sortOrder: number }[]
  requirements: { id: string; pathId: string; category: string; text: string; label: string; sortOrder: number }[]
  milestones: { id: string; pathId: string; title: string; date: string | null; label: string; note: string | null }[]
  competencies: { id: string; name: string; description: string; route: string }[]
  pathCompetencies: { pathId: string; competencyId: string; weight: number }[]
  subjects: { id: string; title: string; description: string; sortOrder: number }[]
  courses: { id: string; subjectId: string; title: string; description: string; label: string; sortOrder: number }[]
  lessons: { id: string; courseId: string; title: string; summary: string; body: unknown; sortOrder: number; competencies: string[] }[]
  banks: { id: string; title: string; secPerQ: number; defaultCount: number; questionIds: string[] }[]
  questions: { id: string; topic: string; difficulty: string; prompt: string; passage: string | null; explanation: string; options: { id: string; text: string; position: number; isCorrect: boolean }[] }[]
  codingProblems: { id: string; title: string; url: string; difficulty: string; pattern: string; topicId: string }[]
  interviewQuestions: { id: string; set: string; prompt: string; hint: string | null }[]
  scholarships: { id: string; name: string; provider: string; country: string; level: string; coverage: string; eligibility: string; period: string; url: string; label: string; checkedOn: string | null; data: unknown }[]
  sources: { id: string; title: string; url: string; publisher: string; groupName: string; verifiedOn: string | null; applicableYear: string | null; status: string; notes: string | null }[]
  roadmap: { id: string; title: string; days: number; weeks: { id: string; index: number; title: string; objectives: unknown }[] }
}

const DEFAULT_PRIORITY: Record<string, string> = { bi: 'A', ojk: 'B', eth: 'C', um: 'D', industry: 'E' }

export async function seed(url: string, file = process.env.CONTENT_FILE ?? resolve(process.cwd(), 'prisma/content/content.json')) {
  const c = JSON.parse(readFileSync(file, 'utf8')) as Content
  const db = createPrisma(url)
  const json = (v: unknown) => (v ?? undefined) as never
  try {
    await db.$transaction(async (tx) => {
      for (const p of c.paths) {
        const data = { name: p.name, short: p.short, subtitle: p.subtitle, sortOrder: p.sortOrder }
        await tx.careerPath.upsert({ where: { id: p.id }, create: { id: p.id, ...data, priority: DEFAULT_PRIORITY[p.id] ?? 'C' }, update: data })
      }
      for (const r of c.requirements) await tx.careerRequirement.upsert({ where: { id: r.id }, create: r, update: r })
      for (const m of c.milestones) await tx.careerMilestone.upsert({ where: { id: m.id }, create: m, update: m })
      for (const k of c.competencies) await tx.competency.upsert({ where: { id: k.id }, create: k, update: k })
      await tx.pathCompetency.deleteMany({})
      await tx.pathCompetency.createMany({ data: c.pathCompetencies })

      for (const s of c.subjects) await tx.subject.upsert({ where: { id: s.id }, create: s, update: s })
      for (const co of c.courses) await tx.course.upsert({ where: { id: co.id }, create: co, update: co })
      const lessonIds = new Set(c.lessons.map((l) => l.id))
      for (const l of c.lessons) {
        const data = { courseId: l.courseId, title: l.title, summary: l.summary, body: json(l.body), sortOrder: l.sortOrder, retired: false }
        await tx.lesson.upsert({ where: { id: l.id }, create: { id: l.id, ...data }, update: data })
      }
      await tx.lesson.updateMany({ where: { id: { notIn: [...lessonIds] } }, data: { retired: true } })
      await tx.lessonCompetency.deleteMany({})
      await tx.lessonCompetency.createMany({ data: c.lessons.flatMap((l) => l.competencies.map((competencyId) => ({ lessonId: l.id, competencyId }))), skipDuplicates: true })

      const qIds = new Set(c.questions.map((q) => q.id))
      for (const q of c.questions) {
        const data = { topic: q.topic, difficulty: q.difficulty, prompt: q.prompt, passage: q.passage, explanation: q.explanation, retired: false }
        await tx.question.upsert({ where: { id: q.id }, create: { id: q.id, ...data }, update: data })
        for (const o of q.options) {
          const od = { questionId: q.id, text: o.text, position: o.position, isCorrect: o.isCorrect }
          await tx.questionOption.upsert({ where: { id: o.id }, create: { id: o.id, ...od }, update: od })
        }
        await tx.questionOption.deleteMany({ where: { questionId: q.id, id: { notIn: q.options.map((o) => o.id) } } })
      }
      await tx.question.updateMany({ where: { id: { notIn: [...qIds] } }, data: { retired: true } })
      for (const b of c.banks) {
        const data = { title: b.title, secPerQ: b.secPerQ, defaultCount: b.defaultCount }
        await tx.questionBank.upsert({ where: { id: b.id }, create: { id: b.id, ...data }, update: data })
        await tx.questionBankItem.deleteMany({ where: { bankId: b.id } })
        await tx.questionBankItem.createMany({ data: b.questionIds.map((questionId) => ({ bankId: b.id, questionId })), skipDuplicates: true })
      }

      for (const p of c.codingProblems) await tx.codingProblem.upsert({ where: { id: p.id }, create: p, update: p })
      for (const q of c.interviewQuestions) await tx.interviewQuestion.upsert({ where: { id: q.id }, create: q, update: q })
      for (const s of c.scholarships) {
        const data = { ...s, data: json(s.data) }
        await tx.scholarship.upsert({ where: { id: s.id }, create: data, update: data })
      }
      for (const s of c.sources) await tx.informationSource.upsert({ where: { id: s.id }, create: s, update: s })

      const r = c.roadmap
      await tx.roadmap.upsert({ where: { id: r.id }, create: { id: r.id, title: r.title, days: r.days }, update: { title: r.title, days: r.days } })
      for (const w of r.weeks) {
        const data = { roadmapId: r.id, index: w.index, title: w.title, objectives: json(w.objectives) }
        await tx.roadmapWeek.upsert({ where: { id: w.id }, create: { id: w.id, ...data }, update: data })
      }

      const counts = { paths: c.paths.length, lessons: c.lessons.length, questions: c.questions.length, problems: c.codingProblems.length, scholarships: c.scholarships.length, sources: c.sources.length }
      await tx.contentVersion.upsert({ where: { id: 'content' }, create: { id: 'content', hash: c.hash, counts }, update: { hash: c.hash, counts, seededAt: new Date() } })
    }, { timeout: 120_000, maxWait: 20_000 })
    return c.hash
  } finally {
    await db.$disconnect()
  }
}

const isMain = process.argv[1] && /seed\.(ts|js)$/.test(process.argv[1])
if (isMain) {
  const url = process.env.DATABASE_URL
  if (!url) { console.error('DATABASE_URL belum diisi'); process.exit(1) }
  seed(url).then((h) => console.log(`Seed selesai (konten ${h}). Data pribadi tidak disentuh.`)).catch((e) => { console.error(e); process.exit(1) })
}
