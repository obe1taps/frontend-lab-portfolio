import { beforeEach, describe, expect, it, vi } from 'vitest'
import { publishedTopics } from '@/entities/curriculum/catalog'
import { correctOptions } from '@/entities/curriculum/quiz'
import { createLearningStore, learningStorageKey, lessonKey, type LearningChange } from './model'
import type { ProgressRepository } from './supabase-repository'
import { createProgressSync } from './sync'
import { emptySnapshot, legacyChanges, mergeChanges, projectRecord } from './sync-data'
import { studyDefaults } from './study-state'

const topic = publishedTopics[0]!
const other = publishedTopics[1]!
const { ref } = topic
const key = lessonKey(ref)
const otherKey = lessonKey(other.ref)
const perfect = Object.fromEntries(topic.lesson.questions.map((question) => [question.id, correctOptions(question)]))
const early = '2026-09-01T12:00:00.000Z'
const late = '2026-09-02T12:00:00.000Z'
const wrong = { ...perfect, declaration: [0] }

function completion(lessonKey: string, at: string): LearningChange {
  return { id: `read-${lessonKey}`, kind: 'completion', lessonKey, at }
}

function bookmark(at: string, saved = true, id = 'bookmark'): LearningChange {
  return { id, kind: 'bookmark', lessonKey: key, at, saved }
}

function mockRepository(...changes: LearningChange[]) {
  let snapshot = mergeChanges(emptySnapshot(), changes)
  const load = vi.fn<ProgressRepository['load']>(async () => snapshot)
  const save = vi.fn<ProgressRepository['save']>(async (pending) => { snapshot = mergeChanges(snapshot, pending) })
  return { repository: { load, save }, load, save, record: () => projectRecord(snapshot) }
}

function scope(repository: ProgressRepository, userId = 'account-a', isOnline = () => true, project = 'project-a') {
  return createProgressSync({ storage: localStorage, project, userId, repository, isOnline })
}

beforeEach(() => localStorage.clear())

describe('Облачный прогресс через интерфейс репозитория', () => {
  it('восстанавливает офлайн-настройки и курсор сессии, синхронизирует их на втором устройстве и изолирует кеши', async () => {
    const api = mockRepository(completion(key, early))
    const offline = scope(api.repository, 'alice', () => false)
    const stopOffline = offline.start()
    offline.store.getState().saveStudy({ kind: 'preferences', settings: { ...studyDefaults, minutes: 60 } })
    const question = topic.lesson.questions[0]!
    const id = `q:${key}/${question.id}`
    offline.store.getState().saveStudy({ kind: 'session', id: 'review-one', questions: [id], index: 0 })
    offline.store.getState().saveStudy({ kind: 'answer', session: 'review-one', question: id, choices: correctOptions(question), outcome: 'correct' })
    offline.store.getState().completeTheory(other.ref)
    expect(offline.state.getState().status).toBe('offline')
    const oldKeys = Object.keys(localStorage).filter((key) => key.includes(':change:'))
    expect(oldKeys.map((key) => JSON.parse(localStorage.getItem(key)!).kind)).toEqual(['completion'])
    expect(Object.keys(localStorage).filter((key) => key.includes(':study-change:'))).toHaveLength(3)
    stopOffline()
    expect(scope(api.repository, 'bob').store.getState().record.study).toBeUndefined()

    const again = scope(api.repository, 'alice')
    expect(again.store.getState().record.study?.preferences?.entry).toMatchObject({ settings: { minutes: 60 } })
    const stop = again.start()
    await again.sync()
    const oldSnapshot = Object.keys(localStorage).find((key) => key.endsWith(':snapshot'))!
    const cached = JSON.parse(localStorage.getItem(oldSnapshot)!)
    expect(cached.study).toBeUndefined()
    localStorage.setItem(oldSnapshot, JSON.stringify({ ...cached, current: null }))
    expect(scope(api.repository, 'alice').store.getState().record.study?.preferences?.entry)
      .toMatchObject({ settings: { minutes: 60 } })
    const another = createProgressSync({ storage: undefined, project: 'project-a', userId: 'alice', repository: api.repository, isOnline: () => true })
    const stopAnother = another.start()
    await another.sync()
    expect(another.store.getState().record).toMatchObject({
      readAt: { [key]: early },
      study: { preferences: { entry: { settings: { minutes: 60 } } }, 'session:review-one': { entry: { index: 0 } },
        [`answer:review-one:${id}`]: { entry: { outcome: 'correct' } } },
    })
    expect(again.state.getState().status).toBe('saved')
    stopAnother()
    stop()
  })
  it('загружает позицию, прочитанный урок, закладку, историю и ошибки', async () => {
    const local = createLearningStore()
    local.getState().openLesson(ref)
    local.getState().completeTheory(ref)
    local.getState().toggleBookmark(ref)
    local.getState().submitQuiz(ref, wrong)
    const mock = mockRepository(...legacyChanges(local.getState().record))
    localStorage.removeItem(learningStorageKey)

    const sync = scope(mock.repository)
    const stop = sync.start()
    await sync.sync()
    expect(sync.store.getState().record).toEqual(local.getState().record)
    expect(sync.store.getState().record.attempts[key]?.[0]?.incorrectQuestionIds).toEqual(['declaration'])
    expect(sync.state.getState().status).toBe('saved')
    expect(mock.save).not.toHaveBeenCalled()
    stop()
  })

  it('отправляет действия отдельно и повторно не завершает прочитанную теорию', async () => {
    const mock = mockRepository()
    const sync = scope(mock.repository)
    sync.store.getState().openLesson(ref)
    const stop = sync.start()
    await sync.sync()
    mock.save.mockClear()
    sync.store.getState().completeTheory(ref)
    sync.store.getState().completeTheory(ref)
    await sync.sync()
    expect(mock.save).toHaveBeenCalledExactlyOnceWith([expect.objectContaining({ kind: 'completion', lessonKey: key })], expect.any(AbortSignal))
    expect(mock.record()).toMatchObject({ currentLesson: ref, readAt: { [key]: expect.any(String) } })
    stop()
  })

  it('сохраняет две попытки с уникальными идентификаторами, ответами и результатом', async () => {
    const mock = mockRepository()
    const sync = scope(mock.repository)
    const stop = sync.start()
    await sync.sync()
    sync.store.getState().submitQuiz(ref, wrong)
    sync.store.getState().submitQuiz(ref, perfect)
    await sync.sync()

    const history = mock.record().attempts[key]
    expect(history).toMatchObject([
      { answers: wrong, score: 5, total: 6, incorrectQuestionIds: ['declaration'] },
      { answers: perfect, score: 6, total: 6, incorrectQuestionIds: [] },
    ])
    expect(new Set(history?.map(({ id }) => id)).size).toBe(2)
    stop()
  })

  it('не восстанавливает удалённую закладку более старой операцией и использует стабильное разрешение равенства', () => {
    const add = bookmark(early, true, 'add')
    const remove = bookmark(late, false, 'remove')
    const sameTime = bookmark(late, true, 'a')
    const first = mergeChanges(emptySnapshot(), [add, remove, sameTime])
    const second = mergeChanges(emptySnapshot(), [sameTime, remove, add])
    expect(first).toEqual(second)
    expect(projectRecord(second).bookmarks).toEqual({})
    expect(second.bookmarks[key]).toEqual(remove)
  })

  it('объединяет завершения, сохраняет раннюю дату и оставляет более новую позицию', () => {
    const snapshot = mergeChanges(emptySnapshot(), [
      completion(key, late), completion(otherKey, late), completion(key, early),
      { id: 'other', kind: 'current', lessonKey: otherKey, at: late },
      { id: 'stale', kind: 'current', lessonKey: key, at: early },
    ])
    expect(projectRecord(snapshot)).toMatchObject({ currentLesson: other.ref, readAt: { [key]: early, [otherKey]: late } })
  })

  it('передаёт снятие закладки, восстанавливает его после перезагрузки и не стирает кеш гостя', async () => {
    const mock = mockRepository(bookmark(early))
    const sync = scope(mock.repository)
    const stop = sync.start()
    await sync.sync()
    expect(sync.store.getState().record.bookmarks[key]).toBe(early)
    sync.store.getState().toggleBookmark(ref)
    await sync.sync()
    expect(mock.save).toHaveBeenCalledWith([expect.objectContaining({ kind: 'bookmark', saved: false })], expect.any(AbortSignal))
    stop()
    expect(scope(mock.repository).store.getState().record.bookmarks).toEqual({})
    expect(localStorage.getItem(learningStorageKey)).toBeNull()
  })

  it('переносит только после подтверждения, переживает повтор и оставляет исходный localStorage', async () => {
    const local = createLearningStore()
    local.getState().openLesson(ref)
    local.getState().completeTheory(ref)
    local.getState().submitQuiz(ref, wrong)
    // Simulate a v1 attempt written before IDs were introduced.
    const stored = JSON.parse(localStorage.getItem(learningStorageKey)!)
    delete stored.state.record.attempts[key][0].id
    localStorage.setItem(learningStorageKey, JSON.stringify(stored))
    const untouched = localStorage.getItem(learningStorageKey)
    const mock = mockRepository(completion(otherKey, early), { id: 'remote-current', kind: 'current', lessonKey: otherKey, at: late })
    const sync = scope(mock.repository)
    const stop = sync.start()
    await sync.sync()
    expect(sync.state.getState().migration).toBe('offered')
    expect(mock.save).not.toHaveBeenCalled()

    mock.load.mockRejectedValueOnce(new Error('network request failed'))
    sync.importLegacy()
    await sync.sync()
    expect(sync.state.getState()).toMatchObject({ status: 'offline', migration: 'pending' })
    expect(localStorage.getItem(learningStorageKey)).toBe(untouched)
    stop()

    const resumed = scope(mock.repository)
    const stopAgain = resumed.start()
    await resumed.sync()
    expect(resumed.state.getState()).toMatchObject({ status: 'saved', migration: 'done' })
    const record = mock.record()
    expect(record.currentLesson).toEqual(other.ref)
    expect(Object.keys(record.readAt)).toHaveLength(2)
    expect(record.attempts[key]).toHaveLength(1)
    expect(mock.save).toHaveBeenCalledTimes(2)
    expect(mock.save.mock.calls[0]?.[0]).toEqual(mock.save.mock.calls[1]?.[0])
    expect(localStorage.getItem(learningStorageKey)).toBe(untouched)
    expect(scope(mock.repository, 'account-b').state.getState().migration).toBe('offered')
    stopAgain()
  })

  it('хранит очередь без сети и повторяет после ошибки сервера', async () => {
    const mock = mockRepository()
    const sync = scope(mock.repository, 'account-a', () => false)
    const stop = sync.start()
    sync.store.getState().completeTheory(ref)
    await sync.sync()
    expect(sync.state.getState().status).toBe('offline')
    expect(mock.save).not.toHaveBeenCalled()
    stop()

    const resumed = scope(mock.repository)
    expect(resumed.store.getState().record.readAt[key]).toBeDefined()
    mock.save.mockRejectedValueOnce({ code: '42501', message: 'Denied' })
    const stopAgain = resumed.start()
    await resumed.sync()
    expect(resumed.state.getState().status).toBe('error')
    await resumed.sync(true)
    expect(resumed.state.getState().status).toBe('saved')
    expect(mock.record().readAt[key]).toBeDefined()
    stopAgain()
  })

  it('изолирует кеш и очередь выполнения по проекту и аккаунту', async () => {
    const mock = mockRepository(completion(key, early))
    const first = scope(mock.repository)
    const stop = first.start()
    await first.sync()
    stop()
    const offline = scope(mock.repository, 'account-a', () => false)
    const stopOffline = offline.start()
    offline.store.getState().toggleBookmark(ref)
    stopOffline()

    expect(scope(mock.repository, 'account-a').store.getState().record).toMatchObject({
      readAt: { [key]: early }, bookmarks: { [key]: expect.any(String) },
    })
    expect(scope(mock.repository, 'account-b').store.getState().record).toMatchObject({ readAt: {}, bookmarks: {} })
    expect(scope(mock.repository, 'account-a', () => true, 'project-b').store.getState().record).toMatchObject({ readAt: {}, bookmarks: {} })
  })

  it('отменяет загрузку прежнего аккаунта при выходе и игнорирует запоздавший ответ', async () => {
    const mock = mockRepository()
    let finish: (snapshot: ReturnType<typeof emptySnapshot>) => void = () => {}
    mock.load.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve }))
    const previous = scope(mock.repository)
    const stop = previous.start()
    const inFlight = previous.sync()
    stop()
    const next = scope(mock.repository, 'account-b')
    finish(mergeChanges(emptySnapshot(), [completion(key, early)]))
    await inFlight

    expect(mock.load.mock.calls[0]?.[0].aborted).toBe(true)
    expect(next.store.getState().record.readAt).toEqual({})
    expect(scope(mock.repository).store.getState().record.readAt).toEqual({})
  })
})
