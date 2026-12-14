import { useContext } from 'react'
import { findLesson } from '@/entities/curriculum/catalog'
import type { LessonRef } from '@/entities/curriculum/model'
import { gradeQuiz, type QuizAnswers, type QuizResult } from '@/entities/curriculum/quiz'
import { useStore } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { createStore, type StateCreator } from 'zustand/vanilla'
import { ProgressContext } from './context'
import { studyKey, validStudyEntry, type StudyEntry, type StudyRecords } from './study-state'

export interface QuizAttempt extends QuizResult {
  id?: string
  submittedAt: string
  answers: QuizAnswers
}

type ByLesson<Value> = Readonly<Partial<Record<string, Value>>>

export interface LearningRecord {
  currentLesson: LessonRef | null
  readAt: ByLesson<string>
  bookmarks: ByLesson<string>
  attempts: ByLesson<readonly QuizAttempt[]>
  study?: StudyRecords
}

export interface LearningState {
  record: LearningRecord
  openLesson: (ref: LessonRef) => void
  completeTheory: (ref: LessonRef) => void
  toggleBookmark: (ref: LessonRef) => void
  submitQuiz: (ref: LessonRef, answers: QuizAnswers) => QuizAttempt | undefined
  saveStudy: (entry: StudyEntry) => void
}

export const learningStorageKey = 'frontend-lab-progress'

export function lessonKey({ moduleId, lessonId }: LessonRef) {
  return `${moduleId}/${lessonId}`
}

export function emptyLearningRecord(): LearningRecord {
  return { currentLesson: null, readAt: {}, bookmarks: {}, attempts: {} }
}

export function refFromKey(key: string): LessonRef | null {
  const [moduleId, lessonId, ...rest] = key.split('/')
  return moduleId && lessonId && !rest.length && findLesson(moduleId, lessonId) ? { moduleId, lessonId } : null
}

export function progressId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export type LessonChange = { id: string; lessonKey: string; at: string } & (
  | { kind: 'current' | 'completion' }
  | { kind: 'bookmark'; saved: boolean }
  | ({ kind: 'attempt'; answers: QuizAnswers } & QuizResult)
)
export type StudyChange = { kind: 'study'; id: string; at: string; key: string; entry: StudyEntry }
export type LearningChange = LessonChange | StudyChange

export function learningActions(
  onChange?: (change: LearningChange) => void,
  makeTimestamp = (after = 0) => new Date(Math.max(Date.now(), after + 1)).toISOString(),
): StateCreator<LearningState> {
  return (set, get) => ({
    record: emptyLearningRecord(),
    saveStudy: (entry) => {
      if (!validStudyEntry(entry)) return
      const { record } = get()
      const key = studyKey(entry)
      const prior = record.study?.[key]
      const change: StudyChange = { kind: 'study', key, entry, id: progressId(), at: makeTimestamp(prior ? Date.parse(prior.at) : 0) }
      if (onChange) onChange(change)
      else set({ record: { ...record, study: { ...record.study, [key]: change } } })
    },
    openLesson: (ref) => {
      if (findLesson(ref.moduleId, ref.lessonId)?.status !== 'ready') return
      const { record } = get()
      const key = lessonKey(ref)
      if (record.currentLesson && lessonKey(record.currentLesson) === key) return
      if (onChange) onChange({ kind: 'current', lessonKey: key, id: progressId(), at: makeTimestamp() })
      else set({ record: { ...record, currentLesson: ref } })
    },
    completeTheory: (ref) => {
      if (findLesson(ref.moduleId, ref.lessonId)?.status !== 'ready') return
      const key = lessonKey(ref)
      const { record } = get()
      if (record.readAt[key]) return
      const at = makeTimestamp()
      if (onChange) onChange({ kind: 'completion', lessonKey: key, id: progressId(), at })
      else set({ record: { ...record, readAt: { ...record.readAt, [key]: at } } })
    },
    toggleBookmark: (ref) => {
      const lesson = findLesson(ref.moduleId, ref.lessonId)
      if (!lesson || lesson.status === 'planned') return
      const key = lessonKey(ref)
      const { record } = get()
      const saved = !record.bookmarks[key]
      const at = makeTimestamp()
      if (onChange) onChange({ kind: 'bookmark', lessonKey: key, id: progressId(), at, saved })
      else {
        const bookmarks = { ...record.bookmarks }
        if (saved) bookmarks[key] = at
        else delete bookmarks[key]
        set({ record: { ...record, bookmarks } })
      }
    },
    submitQuiz: (ref, answers) => {
      const lesson = findLesson(ref.moduleId, ref.lessonId)
      if (lesson?.status !== 'ready') return
      const result = gradeQuiz(lesson.questions, answers)
      if (!result) return
      const key = lessonKey(ref)
      const savedAnswers = Object.fromEntries(lesson.questions.map(({ id }) => [id, [...(answers[id] ?? [])]]))
      const { record } = get()
      const previous = record.attempts[key] ?? []
      const prior = previous.at(-1)?.submittedAt
      const attempt = { ...result, id: progressId(), answers: savedAnswers, submittedAt: makeTimestamp(prior ? Date.parse(prior) : 0) }
      if (onChange) onChange({ kind: 'attempt', lessonKey: key, id: attempt.id, at: attempt.submittedAt, answers: savedAnswers, ...result })
      else set({ record: { ...record, attempts: { ...record.attempts, [key]: [...previous, attempt] } } })
      return attempt
    },
  })
}

export function createLearningStore(storage: () => StateStorage = () => localStorage) {
  return createStore<LearningState>()(persist(learningActions(), {
    name: learningStorageKey,
    version: 1,
    storage: createJSONStorage(storage),
    partialize: ({ record }) => ({ record }),
  }))
}

export const learningStore = createLearningStore()

export function useProgress<T>(selector: (state: LearningState) => T) {
  return useStore(useContext(ProgressContext) ?? learningStore, selector)
}
