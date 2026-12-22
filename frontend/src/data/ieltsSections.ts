/** IELTS workspace sections (order = tab order in Learn → IELTS). Progress key: `ielts:<id>`. */
export const IELTS_SECTIONS = [
  { id: 'ringkas', title: 'Overview & targets', summary: 'Test format, band targets, and how to read results.' },
  { id: 'diagnostic', title: 'Diagnostic', summary: 'Set a baseline and find recurring errors.' },
  { id: 'jadwal', title: 'Study plan', summary: 'Build a weekly practice and review cycle.' },
  { id: 'listening', title: 'Listening', summary: 'Original audio scripts, exercises, and transcripts.' },
  { id: 'reading', title: 'Reading', summary: 'Original academic passages, timed drills, and worked answers.' },
  { id: 'writing', title: 'Writing', summary: 'Timed tasks, draft autosave, word counts, and a self-assessment rubric.' },
  { id: 'speaking', title: 'Speaking', summary: 'Practice all three parts with preparation timers and local recording.' },
  { id: 'vocab', title: 'Vocabulary', summary: 'Academic vocabulary and grammar with spaced repetition.' },
  { id: 'mock', title: 'Mock test', summary: 'Time-limited reading and grammar practice.' },
  { id: 'skor', title: 'Score history', summary: 'Track official and practice results.' },
  { id: 'booking', title: 'Test readiness', summary: 'Check your evidence and booking requirements.' },
] as const
export type IeltsSectionId = (typeof IELTS_SECTIONS)[number]['id']
