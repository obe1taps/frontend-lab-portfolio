import type { LessonRef } from '@/entities/curriculum/model'
import type { PracticeCaseResult } from '@/entities/practice/progress'
import type { ExecutionError } from '@/shared/lib/code-execution/protocol'
import type { TypeScriptReport } from '@/shared/lib/typescript-playground/protocol'

export const formats = { theory: 'Теория', analysis: 'Анализ кода', coding: 'Live coding', mixed: 'Комплексное' } as const
export const levels = { junior: 'Начальный / Junior', advanced: 'Junior+' } as const
export const modes = { training: 'Учебная тренировка', strict: 'Строгое собеседование' } as const
export const itemLabels = { theory: 'Открытый вопрос', analysis: 'Анализ кода', coding: 'Live coding' } as const
export const grades = ['Не знаю', 'Ответил частично', 'Ответил правильно', 'Уверенно объясняю тему'] as const
export const durations = [15, 30, 45, 60, 0] as const
export const answerLimit = 6000
export const sessionLimit = 550_000
export const maxQuestions = 16
export const maxTasks = 4
export const statuses = { active: 'В процессе', completed: 'Завершено', expired: 'Завершено по таймеру', interrupted: 'Прервано' } as const

export type Grade = 0 | 1 | 2 | 3
export type InterviewStatus = keyof typeof statuses
export type InterviewKind = keyof typeof itemLabels
export type InterviewLevel = keyof typeof levels
export type InterviewMode = keyof typeof modes
export type InterviewFormat = keyof typeof formats

export interface InterviewConfig {
  title: string
  modules: string[]
  level: InterviewLevel
  mode: InterviewMode
  format: InterviewFormat
  duration: typeof durations[number]
  questions: number
  tasks: number
  weak: boolean
  studied: boolean
  shuffle: boolean
  recent: boolean
}

export interface InterviewItem {
  id: string
  ref: LessonRef
  topic: string
  moduleId: string
  prompt: string
  explanation: string
  criteria: readonly string[]
  related: readonly string[]
  prerequisites: readonly string[]
  mistakes?: readonly string[]
  minutes: number
  level: InterviewLevel
  kind: InterviewKind
  code?: string
  starter?: string
  expected?: { type: 'value' | 'runtime' | 'compile'; value: string }
  taskId?: string
  checking: 'manual' | 'automatic' | 'combined'
  exclusion?: string
}

export interface CodingSubmission {
  source: string
  tests?: PracticeCaseResult[]
  error?: ExecutionError
  typescript?: TypeScriptReport
}

export interface InterviewAnswer {
  state?: 'answered' | 'oral' | 'unknown' | 'skipped'
  text?: string
  source?: string
  submission?: CodingSubmission
  objective?: 'pass' | 'fail' | 'unavailable'
  grade?: Grade
  elapsed?: number
}

export interface InterviewSession {
  version: 1
  id: string
  owner: string
  config: InterviewConfig
  items: InterviewItem[]
  answers: Record<string, InterviewAnswer>
  index: number
  status: InterviewStatus
  startedAt: number
  enteredAt: number
  pausedAt?: number
  pausedMs: number
  endedAt?: number
}
