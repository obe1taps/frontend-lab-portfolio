import { publishedTopics } from '@/entities/curriculum/catalog'
import type { LessonRef, QuizQuestion } from '@/entities/curriculum/model'
import { validAnswer } from '@/entities/curriculum/quiz'
import { practiceTasks } from '@/entities/practice/catalog'
import { automaticCaseCount } from '@/entities/practice/execution'
import type { PracticeTask } from '@/entities/practice/model'
import { getPlaygroundTask } from '@/entities/practice/playground-catalog'
import type { Draft, PracticeAttempt } from '@/entities/practice/progress'
import { passedAll, practiceSummary } from '@/entities/practice/selectors'
import { getTypeScriptTask } from '@/entities/practice/typescript-catalog'
import { lessonKey, type LearningRecord } from './model'
import { addDays, calendarDay, daysBetween } from './review-calendar'
import { studyEntries, studyIntervals, studyPreferences, type PlanItem, type StudyEntryOf, type StudyPreferences } from './study-state'

interface ActivityBase { id: string; ref: LessonRef; title: string; theme: string }
type Activity = ActivityBase & (
  | { kind: 'question'; question: QuizQuestion }
  | { kind: 'practice'; task: PracticeTask; auto: boolean; manualRequired: boolean }
  | { kind: 'theory' | 'quiz' }
)

const curriculum = publishedTopics.map((topic) => {
  const key = lessonKey(topic.ref)
  const common = { ref: topic.ref, theme: topic.lesson.title }
  const theory: Activity = { ...common, id: `t:${key}`, title: topic.lesson.title, kind: 'theory' }
  const quiz: Activity = { ...common, id: `z:${key}`, title: topic.lesson.title, kind: 'quiz' }
  const questions = topic.lesson.questions.map((question) => ({
    ...common, id: `q:${key}/${question.id}`, title: question.prompt, kind: 'question' as const, question,
  }))
  const tasks = practiceTasks.filter((task) => lessonKey(task) === key).map((task) => ({
    ...common, id: `p:${task.id}`, title: task.title, kind: 'practice' as const, task, auto: automaticCaseCount(task) > 0,
    manualRequired: !!(getPlaygroundTask(task.id)?.manual || getTypeScriptTask(task.id)?.manual),
  }))
  return { ...topic, key, theory, quiz, questions, tasks }
})

export const activityCatalog: ReadonlyMap<string, Activity> = new Map(curriculum.flatMap(({ theory, quiz, questions, tasks }) =>
  [theory, quiz, ...questions, ...tasks].map((item) => [item.id, item] as const)))

export interface Evidence {
  at: string
  correct: boolean
  choices?: readonly number[]
  diagnostic?: string
  attemptId?: string
  manual?: boolean
}

const chronological = (a: Evidence, b: Evidence) => Date.parse(a.at) - Date.parse(b.at) || (a.attemptId ?? '').localeCompare(b.attemptId ?? '')
const dated = (date: string | undefined): date is string => !!date && Number.isFinite(Date.parse(date))

export function buildSchedule(evidence: readonly Evidence[], zone: string) {
  const sorted = evidence.filter(({ at }) => dated(at)).sort(chronological)
  const last = sorted.at(-1)
  if (!last) return
  const days = new Map<string, boolean>()
  for (const event of sorted) {
    const date = calendarDay(event.at, zone)!
    days.set(date, (days.get(date) ?? true) && event.correct)
  }
  let streak = 0
  for (const good of days.values()) streak = good ? streak + 1 : 0
  const interval = studyIntervals[Math.min(studyIntervals.length - 1, Math.max(0, streak - 1))]!
  const lastDay = calendarDay(last.at, zone)!
  return {
    last, lastDay, lastSuccess: sorted.filter(({ correct }) => correct).at(-1)?.at,
    interval, streak, errors: sorted.filter(({ correct }) => !correct).length,
    due: addDays(lastDay, interval), history: sorted,
  }
}

type Schedule = NonNullable<ReturnType<typeof buildSchedule>>
export type ReviewItem = { activity: Activity; schedule: Schedule }
export type KnowledgeState = 'Не изучено' | 'Изучается' | 'Требует практики' | 'Требует повторения' | 'Освоено по доступным результатам' | 'Недостаточно данных'

function knowledge(read: boolean, current: boolean, observed: number, correct: number, repeatedErrors: number, pending: number,
  autoSolved: number, autoAvailable: boolean, hasPractice: boolean): [KnowledgeState, string] {
  if (!read) return observed || hasPractice || current
    ? ['Изучается', 'Отметьте теорию прочитанной после изучения.']
    : ['Не изучено', 'Начните с теории урока.']
  if (observed < 3) return ['Недостаточно данных', 'Нужно минимум три разных вопроса с сохранёнными ответами.']
  if (pending || correct / observed < 0.7 || repeatedErrors > 0) return ['Требует повторения', 'Есть просроченные повторения или вопросы с актуальными ошибками.']
  if (!autoSolved) return autoAvailable ? ['Требует практики', 'Пока нет пройденной автоматической проверки.']
    : ['Недостаточно данных', 'По теме пока доступны только ручные практические критерии.']
  return ['Освоено по доступным результатам', 'Теория завершена, большинство проверенных ответов верны и есть успешная автопроверка.']
}

export function personalStudy(record: LearningRecord, attempts: readonly PracticeAttempt[], zone: string, today: string) {
  const evidence = new Map<string, Evidence[]>()
  const settledAt = new Map<string, string>()
  const daily = new Map<string, { date: string; correct: number; wrong: number; quizzes: number; practice: number; theory: number }>()
  const practiceById = new Map<string, PracticeAttempt[]>()
  const studyAnswers = studyEntries(record.study, 'answer')
  const spaced = studyPreferences(record.study).spaced
  const studyAnswerIds = new Set(studyAnswers.map(({ id }) => id))
  let latestActivity: string | undefined
  const remember = (id: string, at: string) => {
    const last = settledAt.get(id)
    if (!last || Date.parse(at) > Date.parse(last)) settledAt.set(id, at)
  }
  function day(at: string) {
    const date = calendarDay(at, zone)!
    if (!latestActivity || Date.parse(at) > Date.parse(latestActivity)) latestActivity = at
    if (!daily.has(date)) daily.set(date, { date, correct: 0, wrong: 0, quizzes: 0, practice: 0, theory: 0 })
    return daily.get(date)!
  }
  function add(id: string, event: Evidence, countsForPlan = event.correct || id.startsWith('q:')) {
    const events = evidence.get(id) ?? []
    events.push(event)
    evidence.set(id, events)
    if (countsForPlan) remember(id, event.at)
  }
  for (const topic of curriculum) {
    const readAt = record.readAt[topic.key]
    if (dated(readAt)) { day(readAt).theory++; remember(topic.theory.id, readAt) }
    for (const attempt of record.attempts[topic.key] ?? []) {
      if (!dated(attempt.submittedAt)) continue
      const progress = day(attempt.submittedAt)
      progress.quizzes++
      remember(topic.quiz.id, attempt.submittedAt)
      if (Number.isInteger(attempt.score) && Number.isInteger(attempt.total) && attempt.score >= 0 && attempt.total >= attempt.score) {
        progress.correct += attempt.score
        progress.wrong += attempt.total - attempt.score
      }
      if (!Array.isArray(attempt.incorrectQuestionIds)) continue
      for (const { id, question } of topic.questions) {
        const choices = attempt.answers?.[question.id]
        if (validAnswer(question, choices)) add(id, { at: attempt.submittedAt,
          correct: !attempt.incorrectQuestionIds.includes(question.id), choices, attemptId: attempt.id })
      }
    }
  }
  for (const { entry, at, id } of studyAnswers) {
    if (!dated(at) || entry.outcome === 'skip' || !activityCatalog.has(entry.question)) continue
    const correct = entry.outcome === 'correct'
    day(at)[correct ? 'correct' : 'wrong']++
    add(entry.question, { at, correct, choices: entry.choices, attemptId: id })
  }
  for (const attempt of attempts) {
    const id = `p:${attempt.taskId}`
    const activity = activityCatalog.get(id)
    if (activity?.kind !== 'practice' || !dated(attempt.at)) continue
    day(attempt.at).practice++
    const history = practiceById.get(attempt.taskId) ?? []
    history.push(attempt)
    practiceById.set(attempt.taskId, history)
    if (attempt.mode === 'manual') {
      remember(id, attempt.at)
      if (!activity.auto) add(id, { at: attempt.at, correct: true, manual: true, attemptId: attempt.id })
    } else {
      const failure = attempt.results.find(({ passed, skipped, error }) => !passed && !skipped && error?.kind !== 'checker' && error?.kind !== 'platform')
      if (passedAll(attempt) || failure) {
        add(id, { at: attempt.at, correct: !failure, attemptId: attempt.id,
          diagnostic: failure?.error?.message ?? failure?.typescript?.diagnostics[0]?.message ?? failure?.actual }, !failure && !activity.manualRequired)
      }
    }
  }
  const review = [...evidence].flatMap(([id, events]) => {
    const activity = activityCatalog.get(id)
    const schedule = buildSchedule(events, zone)
    return activity && schedule ? [{ activity, schedule }] : []
  })
  const byId = new Map(review.map((item) => [item.activity.id, item]))
  const topics = curriculum.map((topic) => {
    const attempted = [...topic.questions, ...topic.tasks].flatMap(({ id }) => byId.get(id) ?? [])
    const questions = topic.questions.flatMap(({ id }) => byId.get(id) ?? [])
    const correct = questions.filter(({ schedule }) => schedule.last.correct).length
    const current = !!record.currentLesson && lessonKey(record.currentLesson) === topic.key
    const retries = topic.tasks.flatMap(({ task }) => practiceById.get(task.id) ?? [])
    const practice = practiceSummary(topic.tasks.map(({ task }) => task), {}, retries)
    const readAt = record.readAt[topic.key]
    const due = attempted.map(({ schedule }) => schedule.due).sort()[0]
    const pending = attempted.filter(({ schedule }) => !schedule.last.correct || spaced && schedule.due <= today).length
    const repeatedErrors = attempted.filter(({ schedule }) => schedule.errors >= 2 && !schedule.last.correct).length
    const [status, reason] = knowledge(dated(readAt), current, questions.length, correct, repeatedErrors, pending, practice.automatic,
      topic.tasks.some(({ auto }) => auto), !!retries.length)
    const quizzes = record.attempts[topic.key] ?? []
    const last = [readAt, ...quizzes.map(({ submittedAt }) => submittedAt), ...attempted.map(({ schedule }) => schedule.last.at), ...retries.map(({ at }) => at)]
      .filter(dated).sort((a, b) => Date.parse(b) - Date.parse(a))[0]
    return { ...topic, readAt, status, reason, due, pending, repeatedErrors, questionsObserved: questions.length, correct,
      practice, last, quizzes: quizzes.length, attempts: quizzes.length + retries.length + questions.reduce((total, { schedule }) =>
        total + schedule.history.filter((event) => studyAnswerIds.has(event.attemptId ?? '')).length, 0) }
  })
  const days = [...daily.values()].sort((a, b) => a.date.localeCompare(b.date))
  const totals = days.reduce((sum, item) => ({ correct: sum.correct + item.correct, wrong: sum.wrong + item.wrong,
    quizzes: sum.quizzes + item.quizzes, practice: sum.practice + item.practice, theory: sum.theory + item.theory }),
  { correct: 0, wrong: 0, quizzes: 0, practice: 0, theory: 0 })
  const validAttempts = [...practiceById.values()].flat()
  return { topics, review, byId, latestActivity, settledAt, days, totals, practiceById, practice: practiceSummary(practiceTasks, {}, validAttempts),
    autoSucceeded: validAttempts.filter(passedAll).length, manualSucceeded: validAttempts.filter(({ mode }) => mode === 'manual').length }
}

export type PersonalStudy = ReturnType<typeof personalStudy>

export function dueReviews(data: PersonalStudy, preferences: StudyPreferences, today: string) {
  const score = ({ activity, schedule }: ReviewItem) => (schedule.last.correct ? 0 : 35)
    + Math.min(schedule.errors, 5) * 5 + Math.min(20, Math.max(0, daysBetween(schedule.due, today)))
    + (preferences.priorityModules.includes(activity.ref.moduleId) ? 12 : 0)
  return data.review.filter(({ schedule }) => !schedule.last.correct || preferences.spaced && schedule.due <= today)
    .sort((a, b) => score(b) - score(a) || a.schedule.due.localeCompare(b.schedule.due) || a.activity.id.localeCompare(b.activity.id))
}

export function buildDailyPlan(data: PersonalStudy, record: LearningRecord,
  drafts: Readonly<Partial<Record<string, Draft>>>, settings: StudyPreferences, today: string): StudyEntryOf<'plan'> {
  const minutes = settings.minutes
  const review = dueReviews(data, settings, today).map(({ activity, schedule }): PlanItem => ({
    id: activity.id, minutes: activity.kind === 'question' ? 2 : 12, repeat: activity.kind === 'practice',
    reason: !schedule.last.correct ? schedule.errors > 1 ? 'Ошибка повторялась в нескольких попытках' : 'Последняя попытка с ошибкой'
      : 'Наступила дата повторения',
  }))
  const current = record.currentLesson && lessonKey(record.currentLesson)
  const focus = data.topics.find(({ key, readAt }) => key === current && !readAt)
    ?? data.topics.find(({ ref, readAt }) => !readAt && settings.priorityModules.includes(ref.moduleId))
    ?? data.topics.find(({ ref, readAt }) => !readAt && record.currentLesson?.moduleId === ref.moduleId)
    ?? data.topics.find(({ readAt }) => !readAt)
  const followup = data.topics.find(({ key, readAt, quizzes }) => key === current && readAt && !quizzes)
    ?? data.topics.find(({ readAt, quizzes }) => readAt && !quizzes)
  const learning: PlanItem[] = []
  if (focus) learning.push({ id: focus.theory.id, minutes: 12, reason: 'Следующая непрочитанная тема по выбранному модулю или программе' })
  if (followup) learning.push({ id: followup.quiz.id, minutes: 8, reason: 'Теория прочитана, самопроверка ещё впереди' })
  for (const source of [followup, data.topics.find(({ key }) => key === current), focus]) {
    const task = source?.tasks.find((item) => drafts[item.task.id] && !data.settledAt.has(item.id))
      ?? source?.tasks.find((item) => !data.settledAt.has(item.id))
    if (task) learning.push({
      id: task.id, minutes: 12, reason: drafts[task.task.id] ? 'Продолжите сохранённый черновик' : 'Закрепите тему практикой',
    })
  }
  const actions = studyEntries(record.study, 'plan-action')
  const lastActions = new Map(actions.filter(({ entry }) => entry.date < today)
    .sort((a, b) => a.entry.date.localeCompare(b.entry.date)).map((event) => [event.entry.activity, event]))
  const excluded = new Set(actions.filter(({ entry }) => entry.date === today).map(({ entry }) => entry.activity))
  const answeredToday = (id: string) => data.byId.get(id)?.schedule.lastDay === today && data.byId.get(id)?.schedule.last.correct
  const postponedItems = [...lastActions].flatMap(([id, action]): PlanItem[] => {
    const activity = activityCatalog.get(id)
    const completed = data.settledAt.get(id)
    if (action.entry.status !== 'postpone' || !activity || (completed && Date.parse(completed) >= Date.parse(action.at))
      || activity.kind === 'theory' && completed || answeredToday(id)) return []
    return [{ id, reason: 'Перенесено из предыдущего плана', minutes: activity.kind === 'question' ? 2 : activity.kind === 'quiz' ? 8 : 12,
      repeat: activity.kind === 'practice' && data.settledAt.has(id) }]
  })
  const items: PlanItem[] = []
  let spent = 0
  let questions = 0
  let tasks = 0
  function fill(candidates: readonly PlanItem[], limit: number) {
    for (const item of candidates) {
      const kind = activityCatalog.get(item.id)?.kind
      if (spent + item.minutes > limit || excluded.has(item.id) || items.some(({ id }) => item.id === id)
        || kind === 'question' && questions >= settings.maxQuestions || kind === 'practice' && tasks >= settings.maxTasks) continue
      items.push(item)
      spent += item.minutes
      if (kind === 'question') questions++
      if (kind === 'practice') tasks++
    }
  }
  const revised = [...postponedItems, ...review]
  const reviewBudget = Math.floor(minutes * (100 - settings.newMaterial) / 100)
  fill(revised, reviewBudget)
  fill(learning, minutes)
  fill(revised, minutes)
  return { kind: 'plan', date: today, minutes, items }
}

export function dailyPlanStatus(plan: StudyEntryOf<'plan'>, item: PlanItem, data: PersonalStudy, record: LearningRecord): 'skip' | 'postpone' | 'done' | 'pending' {
  const entry = record.study?.[`plan-action:${plan.date}:${item.id}`]?.entry
  if (entry?.kind === 'plan-action') return entry.status
  const at = data.settledAt.get(item.id)
  if (plan.startedAt && at && Date.parse(at) >= Date.parse(plan.startedAt)) return 'done'
  return 'pending'
}
