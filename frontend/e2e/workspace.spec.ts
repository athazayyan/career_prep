import { test, expect } from '@playwright/test'
// Tests use local-only mode so personal PostgreSQL data is never modified.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('atha-sync-local-only', '1'))
})
test('Today agenda CRUD, autosave, timer navigation and theme persistence', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page.locator('.today-bento')).toBeVisible()
  await page.getByRole('button', { name: 'Tambah tugas', exact: true }).click()
  await page.getByLabel('Judul', { exact: true }).fill('Latihan linear algebra')
  await page.getByRole('button', { name: 'Simpan tugas' }).click()
  await expect(page.locator('.daily-tasks')).toContainText('Latihan linear algebra')
  await page.getByRole('checkbox', { name: 'Selesaikan Latihan linear algebra' }).check()
  await expect(page.locator('.count-label')).toHaveText('1/1')
  await page.locator('.notes-card textarea').fill('Catatan pengujian lokal')
  await page.getByRole('button', { name: 'Mulai fokus', exact: true }).click()
  await page.getByRole('button', { name: 'Belajar', exact: true }).click()
  await page.locator('.sidebar a[href="#/math"]').click()
  await expect(page.locator('.page-head h1')).toHaveText('Mathematics')
  await page.reload()
  await page.goto('/#/today')
  await expect(page.locator('.timer-dial')).toHaveClass(/running/)
  await expect(page.locator('.daily-tasks')).toContainText('Latihan linear algebra')
  await expect(page.locator('.notes-card textarea')).toHaveValue('Catatan pengujian lokal')
  await page.getByRole('button', { name: 'Ganti tema terang/gelap' }).click()
  await page.reload(); await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.locator('.task-copy').click()
  await page.getByLabel('Judul', { exact: true }).fill('Latihan vectors')
  await page.getByRole('button', { name: 'Simpan tugas' }).click()
  await page.locator('.task-copy').click(); await page.getByRole('button', { name: 'Hapus tugas' }).click()
  await expect(page.locator('.daily-tasks')).toHaveCount(0)
  expect(errors).toEqual([])
})
test('all sidebar destinations render without runtime errors', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  const paths = [...await page.locator('.sidebar .nav-items a').evaluateAll((links) => links.map((link) => link.getAttribute('href')!)), '#/overview']
  for (const path of paths) {
    await page.goto(`/${path}`)
    await expect(page.locator('.content h1').first(), path).toBeVisible()
    await expect(page.locator('.content')).not.toContainText('Halaman tidak ditemukan')
  }
  expect(errors).toEqual([])
})
test('mobile sidebar, search and responsive layout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/'); await expect(page.locator('.today-bento')).toBeVisible()
  await expect(page.locator('.menu-btn')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false)
  await page.getByRole('button', { name: 'Buka sidebar' }).click()
  await expect(page.locator('.sidebar')).toHaveClass(/open/)
  await page.getByRole('button', { name: 'Belajar', exact: true }).click()
  await page.locator('.sidebar a[href="#/ielts"]').click()
  await expect(page.locator('.sidebar')).not.toHaveClass(/open/)
  await page.getByRole('button', { name: 'Buka sidebar' }).click()
  await page.locator('.sidebar-search').click(); await page.locator('.search-input').fill('Mathematics')
  await page.locator('.search-input').press('Enter'); await expect(page.locator('.page-head h1')).toHaveText('Mathematics')
})
test('wire adapter restores typed API records and uploads drafts using the new API', async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem('atha-sync-local-only'))
  const now = new Date().toISOString()
  const ops = [
    { ns: 'notes', key: 'quick', value: 'Catatan dari perangkat lain', deleted: false },
    { ns: 'drafts', key: 'test-writing', value: 'Draf yang tetap tersimpan', deleted: false },
    { ns: 'docs', key: 'cv', value: { status: 'siap', note: 'CV terbaru' }, deleted: false },
    { ns: 'bookmarks', key: 'b1', value: { id: 'b1', title: 'Math', route: '/math', createdAt: now }, deleted: false },
    { ns: 'attempts', key: 'a1', value: { id: 'a1', bank: 'math', title: 'Math', date: now, score: 0, total: 1, durationSec: 10, perTopic: {}, answers: [{ questionId: 'q1', correct: false }] }, deleted: false },
  ]
  const uploads: { ns: string; key: string; value: unknown }[] = []
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request(); const path = new URL(req.url()).pathname
    if (req.method() === 'POST') {
      expect(req.headers()['x-atha-client']).toBe('web')
      uploads.push(...req.postDataJSON().ops)
      return route.fulfill({ json: { ok: true } })
    }
    return route.fulfill({ json: path.endsWith('/health') ? { ok: true } : { ops, rev: '99' } })
  })
  await page.goto('/')
  await expect(page.locator('.notes-card textarea')).toHaveValue('Catatan dari perangkat lain')
  const state = await page.evaluate(() => Object.values(localStorage).map((v) => { try { return JSON.parse(v) } catch { return null } }).find((v) => v?.version === 2 && v?.tasks))
  expect(state.texts['test-writing']).toBe('Draf yang tetap tersimpan')
  expect(state.docs.cv.state).toBe('siap')
  expect(state.bookmarks[0].created).toBe(now)
  expect(state.attempts[0].wrongIds).toEqual(['q1'])
  await page.locator('.notes-card textarea').fill('Perubahan baru')
  await expect.poll(() => uploads.find((v) => v.ns === 'notes' && v.key === 'quick')?.value).toBe('Perubahan baru')
})

test('desktop sidebar hides completely, remembers the choice, and groups stay manageable', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.today-bento')).toBeVisible()
  await expect(page.locator('.sidebar .nav-items a:visible')).toHaveCount(3)
  await expect(page.locator('.today-more')).not.toHaveAttribute('open')
  await expect(page.locator('.activity-card')).toBeHidden()
  await expect(page.locator('body')).toHaveCSS('font-family', /Helvetica/)
  await page.getByRole('button', { name: 'Tutup sidebar', exact: true }).click()
  await expect(page.locator('.sidebar')).toHaveAttribute('aria-hidden', 'true')
  await expect.poll(() => page.locator('.sidebar').evaluate((el) => el.getBoundingClientRect().width)).toBe(0)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Buka sidebar', exact: true })).toHaveAttribute('aria-expanded', 'false')
  await page.getByRole('button', { name: 'Buka sidebar', exact: true }).click()
  await page.getByRole('button', { name: 'Belajar', exact: true }).click()
  await expect(page.locator('#nav-learning')).toBeVisible()
  await page.getByRole('button', { name: 'Latihan', exact: true }).click()
  await expect(page.locator('#nav-learning')).toBeHidden()
  await expect(page.locator('#nav-practice')).toBeVisible()
  await page.locator('.sidebar a[href="#/tryout"]').click()
  await page.getByRole('button', { name: 'Latihan', exact: true }).click()
  await expect(page.locator('#nav-practice')).toBeHidden()
  await page.goto('/#/today')
  await page.locator('.today-more > summary').click()
  await expect(page.locator('.activity-card')).toBeVisible()
})
test('mobile sidebar closes with Escape and respects a desktop hidden preference', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('atha-sidebar-collapsed', 'true'))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('.today-bento')).toBeVisible()
  await page.getByRole('button', { name: 'Buka sidebar', exact: true }).click()
  await expect(page.locator('.sidebar')).toBeVisible()
  await expect(page.locator('.sidebar-close')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator('.sidebar')).toHaveAttribute('aria-hidden', 'true')
  await expect(page.getByRole('button', { name: 'Buka sidebar', exact: true })).toBeFocused()
  await page.getByRole('button', { name: 'Buka sidebar', exact: true }).click()
  await page.getByRole('button', { name: 'Tutup sidebar', exact: true }).first().click()
  await expect(page.locator('.sidebar')).toHaveAttribute('aria-hidden', 'true')
})
test('wide tables do not widen the mobile page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const route of ['ielts', 'econ', 'calendar', 'review', 'readiness', 'settings/sources']) {
    await page.goto(`/#/${route}`)
    await expect(page.locator('.content h1').first()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), route).toBe(false)
  }
})
