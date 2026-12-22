import { CAREER_STUDY } from './career'
import { ECON_STUDY } from './economics'
import { FOUNDATIONS } from './foundations'
import { IELTS_STUDY } from './ielts'
import type { SearchItem } from '../../searchIndex'
import type { StudyModule } from './types'

function entries(route: string, module: StudyModule): SearchItem[] {
  const separator = route.includes('?') ? '&' : '?'
  return module.lessons.map((entry) => ({
    kind: 'Pelajaran',
    title: entry.title,
    route: `${route}${separator}study=${module.id}:${entry.id}`,
    sub: `${module.title} · ${entry.goal}`,
  }))
}

export const STUDY_SEARCH = [
  ...Object.entries(IELTS_STUDY).flatMap(([tab, module]) => entries(`/ielts?tab=${tab}`, module)),
  ...Object.entries(FOUNDATIONS).flatMap(([page, module]) => entries(`/${page}`, module)),
  ...Object.entries(CAREER_STUDY).flatMap(([page, module]) => entries(`/${page}`, module)),
  ...entries('/econ?tab=mastery', ECON_STUDY),
]
