import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { buildApp } from '../src/app.js'
import { createPrisma } from '../src/database/prisma.js'
import { loadEnv } from '../src/config/env.js'
import { seed } from '../prisma/seed.js'
const url = process.env.TEST_DATABASE_URL
if (!url || !new URL(url).pathname.startsWith('/atha_test_')) throw new Error('Disposable test database required')
const db = createPrisma(url)
const app = await buildApp(loadEnv({ DATABASE_URL: url, NODE_ENV: 'test' }), db)
const headers = { 'x-atha-client': 'web' }
const task = { id: 'test-task', title: 'Latihan kalkulus', date: '2026-12-21', minutes: 25, track: 'math', priority: 'sedang', done: false }
beforeAll(async () => { await seed(url); await app.ready() })
afterAll(async () => { await app.close(); await db.$disconnect() })
describe('typed API against PostgreSQL', () => {
  it('connects and preserves personal data across repeated seeding', async () => {
    expect((await app.inject('/health')).json().db).toBe('up')
    await app.inject({ method: 'POST', url: '/api/v1/tasks', headers, payload: task })
    const n = await db.question.count()
    await seed(url)
    expect(await db.question.count()).toBe(n)
    expect(await db.task.findUnique({ where: { id: task.id } })).toMatchObject({ title: task.title })
  })
  it('validates writes and rejects missing mutation headers', async () => {
    expect((await app.inject({ method: 'POST', url: '/api/v1/tasks', payload: task })).statusCode).toBe(403)
    expect((await app.inject({ method: 'POST', url: '/api/v1/tasks', headers, payload: { ...task, id: 'bad', minutes: '25' } })).statusCode).toBe(400)
    expect((await app.inject({ method: 'POST', url: '/api/v1/tasks', headers, payload: task })).statusCode).toBe(409)
  })
  it('edits, filters and exposes changes, then records deletion', async () => {
    const before = (await app.inject('/api/v1/changes?since=0')).json().rev
    expect((await app.inject({ method: 'PATCH', url: '/api/v1/tasks/test-task', headers, payload: { done: true } })).statusCode).toBe(200)
    const changed = (await app.inject(`/api/v1/changes?since=${before}`)).json()
    expect(changed.ops).toEqual(expect.arrayContaining([expect.objectContaining({ ns: 'tasks', key: task.id, value: expect.objectContaining({ done: true }) })]))
    expect((await app.inject('/api/v1/tasks?done=true')).json().total).toBe(1)
    await app.inject({ method: 'DELETE', url: '/api/v1/tasks/test-task', headers })
    expect((await app.inject(`/api/v1/changes?since=${changed.rev}`)).json().ops).toContainEqual({ ns: 'tasks', key: task.id, deleted: true, value: null })
  })
  it('syncs legacy-compatible notes, drafts, documents, scores and incorrect answers', async () => {
    const ops = [
      { ns: 'notes', key: 'quick', value: 'Tetap belajar.' }, { ns: 'drafts', key: 'ielts-writing', value: 'An original essay draft.' },
      { ns: 'docs', key: 'cv', value: { status: 'siap', note: 'CV terbaru' } },
      { ns: 'ieltsScores', key: 'ielts-1', value: { id: 'ielts-1', date: '2026-12-21', source: 'self practice', sourceType: 'practice', listening: 6.5 } },
      { ns: 'attempts', key: 'attempt-1', value: { id: 'attempt-1', bank: 'math', title: 'Quiz', date: new Date().toISOString(), score: 0, total: 1, durationSec: 15, perTopic: { math: [0, 1] }, answers: [{ questionId: 'math-test', correct: false }] } },
      { ns: 'bookmarks', key: 'bookmark-1', value: { id: 'bookmark-1', title: 'Math', route: '/math', createdAt: new Date().toISOString() } },
    ].map((op) => ({ ...op, deleted: false }))
    const response = await app.inject({ method: 'POST', url: '/api/v1/sync', headers, payload: { ops } })
    expect(response.statusCode, response.body).toBe(200)
    await app.inject({ method: 'POST', url: '/api/v1/sync', headers, payload: { ops } })
    expect(await db.practiceAttempt.count()).toBe(1)
    expect((await app.inject('/api/v1/workspace')).json().state.drafts['ielts-writing']).toBe('An original essay draft.')
  })
  it('rolls back the entire sync batch on validation failure', async () => {
    const r = await app.inject({ method: 'POST', url: '/api/v1/sync', headers, payload: { ops: [
      { ns: 'notes', key: 'rollback', value: 'must not persist', deleted: false },
      { ns: 'unknown', key: 'x', value: 1, deleted: false },
    ] } })
    expect(r.statusCode).toBe(400)
    expect(await db.note.findUnique({ where: { key: 'rollback' } })).toBeNull()
  })
  it('uses the shared SRS intervals and persists review history', async () => {
    const review = (rating: number) => app.inject({ method: 'POST', url: '/api/v1/flashcards/card-1/review', headers, payload: { rating } })
    expect((await review(2)).json()).toMatchObject({ interval: 2, reps: 1 })
    expect((await review(2)).json()).toMatchObject({ interval: 6, reps: 2 })
    expect((await review(0)).json()).toMatchObject({ interval: 1, reps: 0, lapses: 1 })
    expect(await db.flashcardReview.count()).toBe(3)
  })
  it('exports and restores without losing drafts', async () => {
    const backup = (await app.inject('/api/v1/backups/export')).json()
    const imported = await app.inject({ method: 'POST', url: '/api/v1/backups/import', headers, payload: backup })
    expect(imported.statusCode, imported.body).toBe(200)
    expect((await app.inject('/api/v1/workspace')).json().state.notes.quick).toBe('Tetap belajar.')
  })
  it('serves content, dashboard, analytics and API documentation', async () => {
    for (const path of ['/paths', '/subjects', '/question-banks', '/scholarships', '/sources', '/roadmaps', '/analytics/summary', '/dashboard', '/docs/json']) {
      const r = await app.inject(`/api/v1${path}`)
      expect(r.statusCode, `${path}: ${r.body.slice(0, 100)}`).toBe(200)
    }
    expect((await app.inject('/api/v1/paths')).json()).toHaveLength(5)
  })
})
