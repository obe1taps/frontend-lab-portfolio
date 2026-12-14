import { gradeQuiz, validAnswer } from '@/entities/curriculum/quiz'
import { modules, publishedTopics } from '@/entities/curriculum/catalog'
import type { QuizQuestion } from '@/entities/curriculum/model'
import { isCalendarDay } from './review-calendar'

export const availableMinutes = [15, 30, 45, 60, 90, 120] as const
export type StudyMinutes = typeof availableMinutes[number]

export interface StudyPreferences {
  minutes: StudyMinutes
  maxQuestions: number
  maxTasks: number
  priorityModules: readonly string[]
  spaced: boolean
  newMaterial: number
}

export const studyDefaults: StudyPreferences = {
  minutes: 30, maxQuestions: 8, maxTasks: 2, priorityModules: [], spaced: true, newMaterial: 40,
}

export const studyIntervals = [1, 3, 7, 14, 30, 60] as const

export interface PlanItem {
  id: string
  minutes: number
  reason: string
  repeat?: boolean
}

export type StudyEntry =
  | { kind: 'preferences'; settings: StudyPreferences }
  | { kind: 'plan'; date: string; minutes: StudyMinutes; items: readonly PlanItem[]; startedAt?: string; finished?: boolean }
  | { kind: 'plan-action'; date: string; activity: string; status: 'skip' | 'postpone' }
  | { kind: 'session'; id: string; questions: readonly string[]; index: number; finished?: boolean }
  | { kind: 'answer'; session: string; question: string; choices: readonly number[]; outcome: 'correct' | 'wrong' | 'skip' }

export type StudyEntryOf<T extends StudyEntry['kind']> = Extract<StudyEntry, { kind: T }>
export type StudyEvent<Entry extends StudyEntry = StudyEntry> = { id: string; at: string; entry: Entry }
export type StudyRecords = Readonly<Partial<Record<string, StudyEvent>>>

export function studyKey(entry: StudyEntry) {
  switch (entry.kind) {
    case 'preferences': return entry.kind
    case 'plan': return `plan:${entry.date}`
    case 'plan-action': return `plan-action:${entry.date}:${entry.activity}`
    case 'session': return `session:${entry.id}`
    case 'answer': return `answer:${entry.session}:${entry.question}`
  }
}

const questionRegistry = new Map<string, QuizQuestion>(publishedTopics.flatMap(({ ref, lesson }) =>
  lesson.questions.map((question) => [`q:${ref.moduleId}/${ref.lessonId}/${question.id}`, question] as const)))

export function validStudyEntry(value: unknown): value is StudyEntry {
  if (!value || typeof value !== 'object' || !('kind' in value)) return false
  const entry = value as StudyEntry
  const id = (key: string) => typeof key === 'string' && /^[a-z0-9:/-]{1,190}$/.test(key)
  const bounded = (number: number, min: number, max: number) => Number.isInteger(number) && number >= min && number <= max
  switch (entry.kind) {
    case 'preferences': {
      const { settings } = entry
      return !!settings && availableMinutes.includes(settings.minutes) && bounded(settings.maxQuestions, 1, 25)
        && bounded(settings.maxTasks, 1, 8) && bounded(settings.newMaterial, 0, 100) && typeof settings.spaced === 'boolean'
        && Array.isArray(settings.priorityModules) && settings.priorityModules.length <= modules.length
        && settings.priorityModules.every((moduleId) => modules.some((module) => module.id === moduleId))
    }
    case 'plan': return isCalendarDay(entry.date) && availableMinutes.includes(entry.minutes) && Array.isArray(entry.items) && entry.items.length <= 35
      && entry.items.every((item) => item && id(item.id) && bounded(item.minutes, 1, 120) && typeof item.reason === 'string' && item.reason.length <= 240
        && (item.repeat === undefined || typeof item.repeat === 'boolean'))
      && (entry.startedAt === undefined || typeof entry.startedAt === 'string' && Number.isFinite(Date.parse(entry.startedAt)))
      && (entry.finished === undefined || typeof entry.finished === 'boolean')
    case 'plan-action': return isCalendarDay(entry.date) && id(entry.activity) && (entry.status === 'skip' || entry.status === 'postpone')
    case 'session': return id(entry.id) && Array.isArray(entry.questions) && entry.questions.length <= 25
      && new Set(entry.questions).size === entry.questions.length
      && entry.questions.every((key) => questionRegistry.has(key)) && bounded(entry.index, 0, entry.questions.length)
      && (entry.finished === undefined || typeof entry.finished === 'boolean')
    case 'answer': {
      const question = questionRegistry.get(entry.question)
      return !!question && id(entry.session) && Array.isArray(entry.choices)
        && (entry.outcome === 'skip' ? entry.choices.length === 0
          : validAnswer(question, entry.choices)
            && entry.outcome === (gradeQuiz([question], { [question.id]: entry.choices })?.score ? 'correct' : 'wrong'))
    }
  }
}

export function studyEntries<T extends StudyEntry['kind']>(records: StudyRecords | undefined, kind: T) {
  return Object.values(records ?? {}).filter((event): event is StudyEvent<StudyEntryOf<T>> => event?.entry?.kind === kind)
}

export function studyPreferences(records: StudyRecords | undefined) {
  const entry = records?.preferences?.entry
  return entry?.kind === 'preferences' ? entry.settings : studyDefaults
}
