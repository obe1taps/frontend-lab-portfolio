import { findLesson, modules, publishedTopics, type PublishedTopic } from '@/entities/curriculum/catalog'
import { getLessonTasks, practiceTasks } from '@/entities/practice/catalog'
import { automaticCaseCount } from '@/entities/practice/execution'
import { getPlaygroundTask } from '@/entities/practice/playground-catalog'
import { getTypeScriptTask } from '@/entities/practice/typescript-catalog'
import type { PracticeTask } from '@/entities/practice/model'
import type { InterviewItem, InterviewLevel } from './model'

export const technologies = modules.filter(({ id }) => id !== 'interview')
const topics = new Map(publishedTopics.map((topic) => [topicKey(topic.ref), topic]))
const strings = new Set([
  'variables/shadow', 'data-types/numeric-text', 'data-types/unassigned', 'data-types/property', 'type-conversion/string-plus',
  'conditionals/if-empty', 'conditionals/ternary', 'conditionals/without-break', 'loops/jump', 'functions/early', 'strings/slice',
  'arrays/at', 'array-methods/splice', 'map/values', 'map/flat-depth', 'filter/positives', 'filter/bool',
  'sort-foreach/default', 'sort-foreach/descending', 'objects/dynamic', 'scope-closures/shadow', 'destructuring-spread-rest/priority',
  'set-map/typed-key', 'prototypes-classes/lookup', 'event-loop-errors/micro-order', 'debounce-throttle/edge', 'modules-json/stringify',
])

export function topicKey({ moduleId, lessonId }: { moduleId: string; lessonId: string }) {
  return `${moduleId}/${lessonId}`
}

export function hashText(value: string) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index++) hash = Math.imul(hash ^ value.charCodeAt(index), 16777619)
  return hash >>> 0
}

function metadata({ ref, lesson, module }: PublishedTopic, level: InterviewLevel, minutes: number) {
  const prior = module.lessons.find((item) => item.order === lesson.order - 1)
  const prerequisites = (lesson.prerequisites ?? lesson.related)
    ?.map(({ moduleId, lessonId }) => findLesson(moduleId, lessonId)?.title).filter((value): value is string => !!value)
  return { ref, topic: lesson.title, moduleId: module.id, level, minutes,
    prerequisites: prerequisites?.length ? prerequisites : prior ? [prior.title] : [],
    related: getLessonTasks(ref).map(({ id }) => id) }
}

export const questionAudit: readonly InterviewItem[] = publishedTopics.flatMap((topic) => topic.lesson.interview.map(({ question, answer, criteria = [], mistakeTitles }) => {
  const level = topic.lesson.difficulty === 'challenge' ? 'advanced' : 'junior'
  const exclusion = topic.module.id === 'interview'
    ? 'Обобщающий материал. Для подбора по технологиям используются профильные уроки. Вопросы о личном опыте разбираются по собственным проектам.'
    : answer.trim().length < 20 ? 'Нужно подробное объяснение.' : undefined
  const mistakes = topic.lesson.mistakes.filter(({ title }) => mistakeTitles?.includes(title))
    .map(({ title, explanation }) => `${title} — ${explanation}`)
  return { ...metadata(topic, level, level === 'junior' ? 3 : 4),
    id: `open:${topicKey(topic.ref)}:${hashText(question).toString(36)}`, prompt: question,
    explanation: answer, criteria, kind: 'theory', checking: 'manual', exclusion, ...(mistakes.length > 0 && { mistakes }) }
}))

const outputItems: InterviewItem[] = publishedTopics.flatMap((topic) => topic.module.id === 'interview' ? [] : topic.lesson.questions.flatMap((question): InterviewItem[] => {
  const result = question.kind === 'output' ? question.options[question.correct] : undefined
  if (question.kind !== 'output' || result === undefined) return []
  const value = strings.has(`${topic.lesson.id}/${question.id}`) ? JSON.stringify(result) : result
  if (value === result && !/^(?:-?\d+(?:\.\d+)?|true|false|null|undefined|NaN)$/.test(value)) return []
  return [{ ...metadata(topic, topic.lesson.difficulty === 'challenge' ? 'advanced' : 'junior', 3),
    id: `output:${topicKey(topic.ref)}:${question.id}`, kind: 'analysis', checking: 'automatic',
    prompt: question.prompt, code: question.code, expected: { type: 'value', value }, explanation: question.explanation,
    criteria: ['Укажите значение и его тип. Строки заключайте в двойные кавычки.'] }]
}))

export function checkingFor(task: PracticeTask): InterviewItem['checking'] {
  if (!automaticCaseCount(task)) return 'manual'
  return getPlaygroundTask(task.id)?.manual || getTypeScriptTask(task.id)?.manual ? 'combined' : 'automatic'
}

const practiceItems: InterviewItem[] = practiceTasks.flatMap((task) => {
  const topic = topics.get(topicKey(task))
  if (!topic || topic.module.id === 'interview') return []
  const checking = checkingFor(task)
  const kind = task.kind === 'analysis' && !task.starter && !getPlaygroundTask(task.id) && !getTypeScriptTask(task.id) ? 'analysis' : 'coding'
  return [{
    ...metadata(topic, task.difficulty === 'challenge' ? 'advanced' : 'junior', kind === 'analysis' ? 4 : task.difficulty === 'challenge' ? 12 : 8),
    id: `${kind}:${task.id}`, kind, checking, prompt: task.description, taskId: kind === 'coding' ? task.id : undefined,
    explanation: task.explanation, criteria: [...task.criteria, ...(getPlaygroundTask(task.id)?.manual ?? getTypeScriptTask(task.id)?.manual ?? [])],
    ...(kind === 'analysis' && { checking: 'manual' as const }),
  }]
})

const diagnosticExamples = [
  ['javascript-basics/variables', 'tdz', 'Что произойдёт при чтении этой переменной?', 'console.log(label)\nlet label = "Панель"',
    'runtime', 'ReferenceError', 'Переменная let существует с начала блока, но читать её до инициализации нельзя.'],
  ['javascript-basics/type-conversion', 'nan', 'Какое значение напечатает этот код?', 'console.log(Number("нет числа"))',
    'value', 'NaN', 'Строка не представляет число. Number возвращает NaN.'],
  ['typescript/basics', 'unknown', 'Появится ли диагностика TypeScript с включённым strict?', 'const value: unknown = "текст"\nconst label: string = value',
    'compile', 'TS2322', 'Значение unknown нельзя присвоить string без проверки или другого доказательства типа.'],
] as const

const diagnostics: InterviewItem[] = diagnosticExamples.flatMap(([key, id, prompt, code, type, value, explanation]) => {
  const topic = topics.get(key)
  return topic ? [{ ...metadata(topic, 'junior', 3), id: `diagnostic:${id}`, kind: 'analysis', checking: 'automatic', prompt, code,
    expected: { type, value }, explanation, criteria: [type === 'compile' ? 'Укажите ошибку компиляции.' : type === 'runtime' ? 'Укажите тип ошибки выполнения.' : 'Укажите значение.'] }] : []
})

const repairs: InterviewItem[] = practiceItems.filter(({ taskId }) => taskId === 'order-total').map((item) => ({
  ...item, id: 'repair:order-total', kind: 'analysis', minutes: 8,
  prompt: 'Исправьте вычисление суммы заказа. Умножьте цену единицы price на количество quantity, затем прибавьте shipping. Сохраните результат в result.',
  starter: 'const result = price + quantity + shipping',
}))

export const interviewCatalog: readonly InterviewItem[] = [
  ...questionAudit.filter(({ exclusion }) => !exclusion), ...outputItems, ...diagnostics, ...repairs, ...practiceItems,
]
