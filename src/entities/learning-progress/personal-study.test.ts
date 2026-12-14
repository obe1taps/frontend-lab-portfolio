import { beforeEach, describe, expect, it } from 'vitest'
import { correctOptions } from '@/entities/curriculum/quiz'
import { automaticCaseCount } from '@/entities/practice/execution'
import type { PracticeAttempt } from '@/entities/practice/progress'
import { createLearningStore, emptyLearningRecord, type LearningRecord, type QuizAttempt, type StudyChange } from './model'
import { activityCatalog, buildDailyPlan, buildSchedule, dailyPlanStatus, dueReviews, personalStudy, type Evidence } from './personal-study'
import { addDays, calendarDay } from './review-calendar'
import { emptySnapshot, mergeChanges } from './sync-data'
import { studyDefaults, studyKey, type StudyEntryOf } from './study-state'

const topicKey = 'javascript-basics/variables'
const day = '2026-12-03'
const time = (date: string, hour = '12') => `${date}T${hour}:00:00.000Z`
const evidence = (date: string, correct: boolean, hour?: string): Evidence => ({ at: time(date, hour), correct })
const topicQuestions = [...activityCatalog.values()].flatMap((item) => item.kind === 'question' && item.id.startsWith(`q:${topicKey}/`) ? [item] : [])
const firstQuestion = topicQuestions[0]!
const task = [...activityCatalog.values()].find((item) => item.kind === 'practice' && item.auto && item.ref.lessonId === 'variables')!
if (task.kind !== 'practice') throw new Error('Missing practice fixture')
const autoCases = automaticCaseCount(task.task)
const perfect = Object.fromEntries(topicQuestions.map(({ question }) => [question.id, correctOptions(question)]))
const incorrect = Object.fromEntries(topicQuestions.map(({ question }) => [question.id, [question.options.findIndex((_, index) => !correctOptions(question).includes(index))]]))
const quiz = (answers: QuizAttempt['answers'], wrong: readonly string[], submittedAt = time(day)): QuizAttempt => ({
  submittedAt, answers, incorrectQuestionIds: wrong, score: topicQuestions.length - wrong.length, total: topicQuestions.length,
})
const practice = (correct: boolean, date = day): PracticeAttempt => ({
  id: `test-${date}`, taskId: task.task.id, at: time(date), mode: 'auto',
  results: Array.from({ length: autoCases }, (_, index) => ({ passed: correct || index > 0, actual: 'Пробный вывод', mutated: false })),
})

beforeEach(() => localStorage.clear())

describe('Календарь повторения', () => {
  it('увеличивает интервал только на разных календарных днях и ограничивает его 60 днями', () => {
    const history = Array.from({ length: 10 }, (_, index) => evidence(addDays(day, index), true))
    expect(buildSchedule(history.slice(0, 1), 'UTC')).toMatchObject({ interval: 1, streak: 1, due: '2026-12-04' })
    expect(buildSchedule(history.slice(0, 3), 'UTC')).toMatchObject({ interval: 7, streak: 3 })
    expect(buildSchedule(history, 'UTC')).toMatchObject({ interval: 60, streak: 10 })
    const sameDay = Array.from({ length: 10 }, (_, index) => evidence(day, true, String(index).padStart(2, '0')))
    expect(buildSchedule(sameDay, 'UTC')).toMatchObject({ interval: 1, streak: 1 })
  })

  it('после ошибки сокращает интервал, даже если в тот же день ответ исправлен', () => {
    const events = [evidence('2026-12-01', true), evidence('2026-12-02', true), evidence(day, false, '10'), evidence(day, true)]
    expect(buildSchedule(events, 'UTC')).toMatchObject({ last: { correct: true }, lastSuccess: time(day), interval: 1, streak: 0, errors: 1, due: '2026-12-04' })
  })

  it('использует даты пользователя, включая переход DST, пропускает неподтверждённую дату', () => {
    const at = '2026-03-08T04:30:00Z'
    expect(calendarDay(at, 'America/New_York')).toBe('2026-03-07')
    expect(calendarDay(at, 'Europe/Moscow')).toBe('2026-03-08')
    expect(buildSchedule([{ at, correct: true }], 'America/New_York')?.due).toBe('2026-03-08')
    expect(addDays('2026-03-08', 1)).toBe('2026-03-09')
    expect(buildSchedule([{ at: 'unknown', correct: true }], 'UTC')).toBeUndefined()
  })
})

describe('Рекомендации и карта знаний', () => {
  it('показывает корректное пустое состояние и начинает с первого урока программы', () => {
    const record = emptyLearningRecord()
    const data = personalStudy(record, [], 'UTC', day)
    expect(data.review).toEqual([])
    expect(data.topics[0]?.status).toBe('Не изучено')
    expect(data.latestActivity).toBeUndefined()
    expect(buildDailyPlan(data, record, {}, studyDefaults, day).items[0]?.id).toBe(`t:${topicKey}`)
  })

  it('отделяет чтение и ручную оценку от подтверждённого освоения', () => {
    const one = quiz({ [firstQuestion.question.id]: perfect[firstQuestion.question.id] }, [])
    const record: LearningRecord = { ...emptyLearningRecord(), readAt: { [topicKey]: time(day) }, attempts: { [topicKey]: [one] } }
    expect(personalStudy(record, [], 'UTC', day).topics[0]?.status).toBe('Недостаточно данных')
    const full = { ...record, attempts: { [topicKey]: [quiz(perfect, [])] } }
    expect(personalStudy(full, [], 'UTC', day).topics[0]?.status).toBe('Требует практики')
    expect(personalStudy(full, [practice(true)], 'UTC', day).topics[0]?.status).toBe('Освоено по доступным результатам')
    expect(personalStudy(full, [practice(true)], 'UTC', addDays(day, 1)).topics[0]?.status).toBe('Требует повторения')
  })

  it('учитывает старые итоговые оценки без выдуманных ответов, а пропуск не становится попыткой', () => {
    const record = { ...emptyLearningRecord(), attempts: { [topicKey]: [quiz({}, [firstQuestion.question.id])] } }
    const store = createLearningStore()
    store.setState({ record })
    store.getState().saveStudy({ kind: 'answer', session: 'skip-session', question: firstQuestion.id, choices: [], outcome: 'skip' })
    const data = personalStudy(store.getState().record, [], 'UTC', day)
    expect(data.totals).toMatchObject({ correct: topicQuestions.length - 1, wrong: 1, quizzes: 1 })
    expect(data.review).toEqual([])
    expect(data.topics[0]?.questionsObserved).toBe(0)
  })

  it('сначала предлагает повторные ошибки и учитывает бюджет, лимиты и приоритет модуля', () => {
    const wrong = topicQuestions.map(({ question }) => question.id)
    const record = { ...emptyLearningRecord(), attempts: { [topicKey]: [quiz(incorrect, wrong, time('2026-12-01')), quiz(incorrect, wrong)] } }
    const data = personalStudy(record, [practice(true, '2026-12-01')], 'UTC', day)
    const settings = { ...studyDefaults, minutes: 45 as const, maxQuestions: 2, maxTasks: 1, priorityModules: ['react'] }
    expect(dueReviews(data, settings, day).at(0)?.schedule.errors).toBe(2)
    const plan = buildDailyPlan(data, record, {}, settings, day)
    expect(plan.items.reduce((total, { minutes }) => total + minutes, 0)).toBeLessThanOrEqual(45)
    expect(plan.items.filter(({ id }) => id.startsWith('q:'))).toHaveLength(2)
    expect(plan.items.filter(({ id }) => id.startsWith('p:'))).toHaveLength(1)
    expect(plan.items.some(({ id }) => id.startsWith('t:react/'))).toBe(true)
    expect(dueReviews(data, { ...settings, spaced: false }, day).every(({ schedule }) => !schedule.last.correct)).toBe(true)
  })

  it('переносит пункт, сохраняет завершённый день и не сбрасывает статус старого решения при новой ошибке', () => {
    const previous = '2026-12-02'
    const store = createLearningStore()
    const item = { id: firstQuestion.id, minutes: 2, reason: 'Повторение' }
    const plan = { kind: 'plan', date: previous, minutes: 30, items: [item], startedAt: time(previous) } as const
    store.getState().saveStudy(plan)
    store.getState().saveStudy({ kind: 'plan-action', date: previous, activity: item.id, status: 'postpone' })
    const restored = createLearningStore().getState().record
    const data = personalStudy(restored, [practice(true, previous), practice(false)], 'UTC', day)
    expect(dailyPlanStatus(plan, item, data, restored)).toBe('postpone')
    expect(buildDailyPlan(data, restored, {}, studyDefaults, day).items).toContainEqual(expect.objectContaining({ id: item.id }))
    expect(data.practice.automatic).toBe(1)
    expect(data.byId.get(task.id)?.schedule).toMatchObject({ last: { correct: false }, errors: 1 })
  })

  it('синхронизирует ключи идемпотентно и не откатывает завершённую сессию', () => {
    const session: StudyEntryOf<'session'> = { kind: 'session', id: 'session-1', questions: [firstQuestion.id], index: 1, finished: true }
    const make = (entry: StudyEntryOf<'session'>, at: string): StudyChange => ({ kind: 'study', key: studyKey(entry), id: at, at, entry })
    const finished = make(session, time(day, '10'))
    const stale = make({ ...session, finished: false, index: 0 }, time(day))
    expect(mergeChanges(emptySnapshot(), [finished, stale, finished]).study?.[finished.key]).toEqual(finished)
    expect(mergeChanges(emptySnapshot(), [stale, finished, stale]).study?.[finished.key]).toEqual(finished)
  })
})
