import { lazy, Suspense, type ComponentType } from 'react'
import { EmbeddedPage, TabParam } from './ui'
import '../pages/programs.css'

/* Study material lives inside each program. These are the same pages that used to sit
   under "Belajar"; inside a program they render as a section with their own `sub` tab. */

const PAGES = {
  ielts: lazy(() => import('../pages/IELTS')),
  econ: lazy(() => import('../pages/Econ')),
  math: lazy(() => import('../pages/Math')),
  leetcode: lazy(() => import('../pages/LeetCode')),
  technical: lazy(() => import('../pages/Technical')),
  courses: lazy(() => import('../pages/Courses')),
} satisfies Record<string, ComponentType>

export type StudyKey = keyof typeof PAGES

export function StudyEmbed({ page }: { page: StudyKey }) {
  const Page = PAGES[page]
  return <EmbeddedPage.Provider value={true}>
    <TabParam.Provider value="sub">
      <div className="embedded-page">
        <Suspense fallback={<div className="empty">Memuat materi…</div>}><Page /></Suspense>
      </div>
    </TabParam.Provider>
  </EmbeddedPage.Provider>
}
