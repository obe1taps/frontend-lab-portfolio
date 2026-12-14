import { beforeEach, describe, expect, it } from 'vitest'
import { publishedTopics } from '@/entities/curriculum/catalog'
import { correctOptions } from '@/entities/curriculum/quiz'
import { createLearningStore, learningStorageKey, lessonKey } from './model'
import { getBookmarks, lessonProgress, reviewTopics, summarizeProgress } from './selectors'

const topic = publishedTopics[0]!
const { ref } = topic
const perfect = Object.fromEntries(topic.lesson.questions.map((question) => [question.id, correctOptions(question)]))

beforeEach(() => localStorage.removeItem(learningStorageKey))

describe('Локальный прогресс', () => {
  it('начинается с нуля, а открытие урока только сохраняет текущую позицию', () => {
    const store = createLearningStore()
    const pristine = { published: publishedTopics.length, read: 0, tested: 0, attempts: 0, mistakes: 0 }
    expect(summarizeProgress(store.getState().record)).toEqual(pristine)
    store.getState().openLesson(ref)
    expect(store.getState().record.currentLesson).toEqual(ref)
    expect(summarizeProgress(store.getState().record)).toEqual(pristine)
    expect(createLearningStore().getState().record.currentLesson).toEqual(ref)
  })

  it('сохраняет дату прочтения один раз и исключает неизвестные темы', () => {
    const store = createLearningStore()
    store.getState().completeTheory({ ...ref, lessonId: '__missing__' })
    expect(summarizeProgress(store.getState().record).read).toBe(0)
    store.getState().completeTheory(ref)
    const firstDate = store.getState().record.readAt[lessonKey(ref)]
    store.getState().completeTheory(ref)
    const reloaded = createLearningStore().getState().record
    expect(firstDate).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    expect(lessonProgress(reloaded, ref).readAt).toBe(firstDate)
    expect(summarizeProgress(reloaded)).toMatchObject({ read: 1, tested: 0 })
  })

  it('сохраняет историю повторных тестов, оценки, даты и ошибки отдельно от чтения', () => {
    const store = createLearningStore()
    const state = store.getState()
    expect(state.submitQuiz(ref, {})).toBeUndefined()
    state.submitQuiz(ref, { ...perfect, declaration: [0] })
    expect(reviewTopics(store.getState().record)[0]?.questions.map(({ id }) => id)).toEqual(['declaration'])
    state.submitQuiz(ref, perfect)

    const reloaded = createLearningStore().getState().record
    expect(summarizeProgress(reloaded)).toEqual({ published: publishedTopics.length, read: 0, tested: 1, attempts: 2, mistakes: 0 })
    const { attempts, latest } = lessonProgress(reloaded, ref)
    expect(attempts[0]).toMatchObject({ score: 5, incorrectQuestionIds: ['declaration'] })
    expect(latest).toMatchObject({ score: 6, incorrectQuestionIds: [] })
    expect(latest?.submittedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    expect(reviewTopics(reloaded)).toEqual([])
  })

  it('сохраняет добавление и удаление из избранного без изменения счётчиков', () => {
    const store = createLearningStore()
    store.getState().toggleBookmark(ref)
    expect(getBookmarks(createLearningStore().getState().record).map(({ lesson }) => lesson.id)).toEqual([ref.lessonId])
    store.getState().toggleBookmark(ref)
    store.getState().toggleBookmark({ ...ref, lessonId: '__missing__' })
    const reloaded = createLearningStore().getState().record
    expect(getBookmarks(reloaded)).toEqual([])
    expect(summarizeProgress(reloaded)).toMatchObject({ read: 0, tested: 0 })
  })
})
