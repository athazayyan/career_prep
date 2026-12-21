export type Difficulty = 'easy' | 'medium' | 'hard'

/** All practice questions in this app are ORIGINAL practice items, never real / leaked exam items. */
export interface Question {
  id: string
  bank: string // 'bi' | 'ojk' | 'math' | 'ielts' | 'lc' | 'eng' | 'sql'
  topic: string
  difficulty: Difficulty
  prompt: string
  passage?: string // optional shared stimulus
  options: string[]
  answer: number
  explanation: string
}

export interface Bank {
  id: string
  title: string
  description: string
  defaultMinutesPerQ: number
}
