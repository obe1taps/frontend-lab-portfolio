import { hashText, interviewCatalog, technologies, topicKey } from './catalog'
import type { InterviewConfig, InterviewItem } from './model'

export const defaultConfig: InterviewConfig = {
  title: 'Пользовательское интервью', modules: ['javascript-basics'], level: 'junior', mode: 'strict',
  format: 'theory', duration: 30, questions: 5, tasks: 0, weak: false, studied: false, shuffle: true, recent: false,
}

export const presets: readonly { id: string; description: string; config: InterviewConfig }[] = [
  { id: 'js-quick', description: 'Короткая проверка базовых понятий.', config: { ...defaultConfig, title: 'Быстрая проверка JavaScript', duration: 15, questions: 4 } },
  { id: 'js-junior', description: 'Вопросы и прогнозирование результата кода.', config: { ...defaultConfig, title: 'JavaScript Junior', format: 'mixed', questions: 5, tasks: 1 } },
  { id: 'html-css', description: 'Семантика, доступность и раскладка.', config: { ...defaultConfig, title: 'HTML и CSS', modules: ['html', 'css'], format: 'mixed', questions: 4, tasks: 1 } },
  { id: 'ts', description: 'Типы, сужение и компилятор TypeScript.', config: { ...defaultConfig, title: 'TypeScript', modules: ['typescript'], format: 'mixed', questions: 4, tasks: 1 } },
  { id: 'react', description: 'Компоненты, состояние и начальный рендер.', config: { ...defaultConfig, title: 'React Junior', modules: ['react'], format: 'mixed', questions: 4, tasks: 1 } },
  { id: 'redux', description: 'Срезы состояния, селекторы и Store.', config: { ...defaultConfig, title: 'Redux Toolkit', modules: ['redux-toolkit'], format: 'mixed', questions: 4, tasks: 1 } },
  { id: 'frontend', description: 'Теория, чтение кода и две практические задачи.', config: { ...defaultConfig, title: 'Frontend Junior', modules: technologies.map(({ id }) => id), format: 'mixed', duration: 60, questions: 8, tasks: 2 } },
  { id: 'coding', description: 'Решение задач в существующих Playground.', config: { ...defaultConfig, title: 'Live coding', modules: ['javascript-basics', 'javascript-advanced'], format: 'coding', questions: 0, tasks: 2, duration: 30 } },
  { id: 'weak-topics', description: 'Приоритет тем с ошибками и пробелами по учебным результатам.', config: { ...defaultConfig, title: 'Работа над слабыми темами', modules: technologies.map(({ id }) => id), weak: true, mode: 'training', questions: 4 } },
]

export interface SelectionOptions {
  seed: string
  weak?: ReadonlySet<string>
  studied?: ReadonlySet<string>
  recent?: ReadonlySet<string>
  catalog?: readonly InterviewItem[]
}

export function selectInterview(config: InterviewConfig, options: SelectionOptions) {
  const candidates = (options.catalog ?? interviewCatalog).filter((item) => config.modules.includes(item.moduleId)
    && item.level === config.level && !item.exclusion
    && (!config.studied || options.studied?.has(topicKey(item.ref)))
    && (!config.recent || !options.recent?.has(item.id)))
  const items: InterviewItem[] = []
  const topics = new Map<string, number>()
  const modules = new Map<string, number>()
  const used = new Set<string>()
  const usedTasks = new Set<string>()
  const kinds = config.format === 'mixed' ? ['theory', 'analysis'] : [config.format]
  const questions = config.format === 'coding' ? 0 : config.questions
  const tasks = config.format === 'coding' || config.format === 'mixed' ? config.tasks : 0
  const questionPool = candidates.filter((item) => kinds.includes(item.kind) && item.kind !== 'coding')
  const codingPool = candidates.filter((item) => item.kind === 'coding')
  let time = config.duration || Infinity
  let missingQuestions = 0
  let missingTasks = 0
  const cost = (source: readonly InterviewItem[], count: number) => source.map(({ minutes }) => minutes)
    .sort((a, b) => a - b).slice(0, count).reduce((total, minutes) => total + minutes, 0)

  function pick(pool: readonly InterviewItem[], reserve: number, prefer?: InterviewItem['kind']) {
    const rank = (item: InterviewItem) => [
      Number(config.weak && !options.weak?.has(topicKey(item.ref))), topics.get(topicKey(item.ref)) ?? 0,
      modules.get(item.moduleId) ?? 0, Number(!!prefer && prefer !== item.kind),
      Number(item.kind !== 'theory' && item.checking === 'manual'),
      config.shuffle ? hashText(`${options.seed}:${item.id}`) : 0,
    ]
    const available = pool.filter((item) => !used.has(item.id) && (!item.taskId || !usedTasks.has(item.taskId)) && item.minutes <= time)
    const affordable = available.filter(({ minutes }) => minutes + reserve <= time)
    const best = (affordable.length ? affordable : available).sort((a, b) => {
      const left = rank(a)
      const right = rank(b)
      return left.reduce((result, value, index) => result || value - (right[index] ?? 0), 0)
    })[0]
    if (!best) return false
    items.push(best)
    used.add(best.id)
    if (best.taskId) usedTasks.add(best.taskId)
    const topic = topicKey(best.ref)
    topics.set(topic, (topics.get(topic) ?? 0) + 1)
    modules.set(best.moduleId, (modules.get(best.moduleId) ?? 0) + 1)
    time -= best.minutes
    return true
  }

  for (let count = 0; count < questions; count++) {
    const reserve = cost(questionPool.filter(({ id }) => !used.has(id)), questions - count - 1) + cost(codingPool, tasks)
    const prefer = config.format === 'mixed' ? count % 2 === 0 ? 'theory' : 'analysis' : undefined
    if (!pick(questionPool, reserve, prefer)) missingQuestions++
  }
  for (let count = 0; count < tasks; count++) {
    if (!pick(codingPool, cost(codingPool.filter(({ id }) => !used.has(id)), tasks - count - 1))) missingTasks++
  }
  return { items, missingQuestions, missingTasks, minutes: items.reduce((total, item) => total + item.minutes, 0) }
}
