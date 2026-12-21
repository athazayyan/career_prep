import type { FastifyInstance } from 'fastify'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { writeLock } from '../../database/prisma.js'
import { addDays, fromDay, mondayOf, todayIn, toDay } from '../../utils/dates.js'
import { applyOps, changesSince, HttpError, opsToSlices, slicesToOps, upsertValue, validateOp } from '../sync/service.js'
import { byNs } from '../sync/resources.js'

const idOf = (params: unknown) => z.object({ id: z.string().min(1).max(300) }).parse(params).id
const jsonSafe = (value: unknown): unknown => JSON.parse(JSON.stringify(value, (_, v) => typeof v === 'bigint' ? v.toString() : v))
const doc = (tag: string, summary: string) => ({ schema: { tags: [tag], summary } })

/** Content and domain operations complement the typed personal-resource CRUD and sync routes. */
export async function workspaceRoutes(app: FastifyInstance) {
  const db = app.db
  app.get('/paths', doc('paths', 'Jalur karier beserta persyaratan, tenggat dan kompetensi'), async () => jsonSafe(await db.careerPath.findMany({ orderBy: { sortOrder: 'asc' }, include: { requirements: true, milestones: true, competencies: { include: { competency: true } } } })))
  app.get('/paths/:id', doc('paths', 'Detail satu jalur'), async (req) => {
    const path = await db.careerPath.findUnique({ where: { id: idOf(req.params) }, include: { requirements: true, milestones: true, competencies: { include: { competency: true } } } })
    if (!path) throw new HttpError(404, 'Jalur tidak ditemukan')
    return jsonSafe(path)
  })
  app.get('/subjects', doc('learning', 'Koleksi dan outline pelajaran aktif'), async () => db.subject.findMany({ orderBy: { sortOrder: 'asc' }, include: { courses: { orderBy: { sortOrder: 'asc' }, include: { lessons: { where: { retired: false }, orderBy: { sortOrder: 'asc' }, select: { id: true, title: true, summary: true } } } } } }))
  app.get('/lessons/:id', doc('learning', 'Konten pelajaran dan kompetensi terkait'), async (req) => {
    const lesson = await db.lesson.findFirst({ where: { id: idOf(req.params), retired: false }, include: { competencies: { include: { competency: true } } } })
    if (!lesson) throw new HttpError(404, 'Pelajaran tidak ditemukan')
    return lesson
  })
  app.get('/question-banks', doc('practice', 'Daftar bank soal dan jumlah soal'), async () => db.questionBank.findMany({ include: { _count: { select: { items: true } } } }))
  app.get('/question-banks/:id/questions', doc('practice', 'Soal latihan orisinal beserta pembahasan'), async (req) => {
    const rows = await db.questionBankItem.findMany({ where: { bankId: idOf(req.params), question: { retired: false } }, include: { question: { include: { options: { orderBy: { position: 'asc' } } } } } })
    return rows.map((v) => v.question)
  })
  app.get('/coding-problems', doc('learning', 'Roadmap coding interview'), async () => db.codingProblem.findMany())
  app.get('/interview-questions', doc('practice', 'Pertanyaan wawancara orisinal'), async () => db.interviewQuestion.findMany())
  app.get('/scholarships', doc('paths', 'Basis data beasiswa, status verifikasi tetap dipertahankan'), async () => db.scholarship.findMany())
  app.get('/sources', doc('paths', 'Sumber dan tanggal verifikasi'), async () => db.informationSource.findMany())
  app.get('/roadmaps', doc('learning', 'Roadmap 90 hari'), async () => db.roadmap.findMany({ include: { weeks: { orderBy: { index: 'asc' } } } }))
  app.get('/settings', doc('settings', 'Pengaturan workspace'), async () => {
    const { ops } = await changesSince(db, 0n)
    return opsToSlices(ops).settings ?? null
  })
  app.put('/settings', doc('settings', 'Simpan pengaturan'), async (req) => {
    await applyOps(db, [{ ns: 'meta', key: 'settings', value: req.body, deleted: false }], app.env.APP_TIMEZONE)
    return { ok: true }
  })
  app.get('/backups/export', doc('backup', 'Snapshot JSON portabel seluruh data pribadi'), async () => {
    const { rev, ops } = await changesSince(db, 0n)
    return { schemaVersion: 2, exportedAt: new Date().toISOString(), rev, state: opsToSlices(ops) }
  })
  app.post('/backups/import', doc('backup', 'Gabungkan snapshot; validasi seluruh isi sebelum menulis'), async (req) => {
    const body = z.object({ state: z.record(z.string(), z.unknown()) }).parse(req.body)
    const { ops, ignored } = slicesToOps(body.state)
    if (ops.length > 5000) throw new HttpError(400, 'Maksimal 5000 entri per impor')
    for (const op of ops) validateOp(op)
    await applyOps(db, ops, app.env.APP_TIMEZONE)
    return { ok: true, imported: ops.length, ignored }
  })
  app.get('/analytics/summary', doc('analytics', 'Ringkasan belajar berdasarkan data tersimpan'), async () => {
    const today = todayIn(app.env.APP_TIMEZONE)
    const sessions = await db.studySession.findMany({ where: { date: { gte: fromDay(mondayOf(today)), lte: fromDay(addDays(mondayOf(today), 6)) } } })
    const byDay: Record<string, number> = {}
    for (const s of sessions) byDay[toDay(s.date)!] = (byDay[toDay(s.date)!] ?? 0) + s.minutes
    const attempts = await db.practiceAttempt.aggregate({ _sum: { score: true, total: true }, _count: true })
    return { from: mondayOf(today), minutes: sessions.reduce((n, v) => n + v.minutes, 0), sessions: sessions.length, byDay, attempts: attempts._count, correct: attempts._sum.score ?? 0, questions: attempts._sum.total ?? 0 }
  })
  app.get('/dashboard', doc('analytics', 'Tugas hari ini, sesi dan review jatuh tempo'), async () => {
    const today = fromDay(todayIn(app.env.APP_TIMEZONE))
    const [tasks, sessions, dueCards, mistakes] = await Promise.all([
      db.task.findMany({ where: { date: today }, orderBy: { order: 'asc' } }), db.studySession.findMany({ where: { date: today } }),
      db.flashcardState.count({ where: { due: { lte: today } } }), db.mistake.count({ where: { status: { not: 'resolved' } } }),
    ])
    return jsonSafe({ tasks, sessions, dueCards, mistakes })
  })
  app.get('/flashcards/due', doc('flashcards', 'Kartu yang sudah waktunya diulang'), async () => jsonSafe(await db.flashcardState.findMany({ where: { due: { lte: fromDay(todayIn(app.env.APP_TIMEZONE)) } }, orderBy: { due: 'asc' } })))
  app.post('/flashcards/:id/review', doc('flashcards', 'Jadwalkan ulang kartu dengan aturan yang sama seperti browser'), async (req) => {
    const cardId = idOf(req.params)
    const { rating } = z.object({ rating: z.number().int().min(0).max(3) }).parse(req.body)
    const day = todayIn(app.env.APP_TIMEZONE)
    return db.$transaction(async (tx) => {
      await writeLock(tx)
      const cur = await tx.flashcardState.findUnique({ where: { cardId } })
      let { interval, ease, reps, lapses } = cur ?? { interval: 0, ease: 2.5, reps: 0, lapses: 0 }
      if (rating === 0) { reps = 0; lapses++; interval = 1; ease = Math.max(1.3, ease - .2) }
      else {
        reps++
        if (reps === 1) interval = rating === 1 ? 1 : rating === 2 ? 2 : 4
        else if (reps === 2) interval = rating === 1 ? 3 : rating === 2 ? 6 : 9
        else interval = Math.round(interval * (rating === 1 ? 1.2 : rating === 2 ? ease : ease * 1.3))
        ease = Math.max(1.3, ease + (rating === 1 ? -.15 : rating === 3 ? .15 : 0))
      }
      interval = Math.min(interval, 120)
      const value = { due: addDays(day, interval), interval, ease, reps, lapses, last: day }
      await upsertValue(tx, byNs.get('srs')!, cardId, value)
      await tx.flashcardReview.create({ data: { id: randomUUID(), cardId, rating: ['again', 'hard', 'good', 'easy'][rating], at: new Date(), interval } })
      return value
    })
  })
}
