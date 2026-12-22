export interface StudySource {
  title: string
  url: string
}

export interface StudyLesson {
  id: string
  title: string
  goal: string
  explanation: string[]
  example: string
  practice: string
  solution: string
  source: StudySource
  audio?: string
}

export interface StudyModule {
  id: string
  title: string
  subject: string
  competencies: string[]
  lessons: StudyLesson[]
}

export function lesson(
  id: string,
  title: string,
  goal: string,
  explanation: string[],
  example: string,
  practice: string,
  solution: string,
  source: StudySource,
  audio?: string,
): StudyLesson {
  return { id, title, goal, explanation, example, practice, solution, source, audio }
}
