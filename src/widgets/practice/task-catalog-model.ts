import { publishedTopics } from '@/entities/curriculum/catalog'
import { practiceTasks } from '@/entities/practice/catalog'
import { demoWorkbenchTask } from '@/entities/practice/demo'
import { getPracticeFormat } from '@/entities/practice/execution'
import { getPracticeOutcome, indexPracticeProgress } from '@/entities/practice/selectors'
import { searchText } from '@/shared/lib/search-text'

export const checkingLabels = {
  javascript: 'JavaScript · автотесты', playground: 'HTML/CSS · автопроверка',
  typescript: 'TypeScript · типы и автотесты', framework: 'React/Redux · автоматическая проверка',
  combined: 'Автоматическая и ручная', manual: 'Ручная',
} as const

export const sortingLabels = {
  curriculum: 'По порядку программы', unfinished: 'Сначала незавершённые',
  started: 'Сначала начатые', repeat: 'Сначала к повторению',
} as const

const emptyProgress = indexPracticeProgress({}, [])
const catalog = [...practiceTasks, demoWorkbenchTask].flatMap((task) => {
  const topic = publishedTopics.find(({ ref }) => ref.moduleId === task.moduleId && ref.lessonId === task.lessonId)
  if (!topic) return []
  const format = getPracticeFormat(task)
  const { automatic, manualRequired } = getPracticeOutcome(task, emptyProgress)
  const check: keyof typeof checkingLabels = !automatic ? 'manual' : manualRequired ? 'combined'
    : format.language === 'html' || format.language === 'css' ? 'playground'
      : format.language === 'typescript' ? ['react', 'redux-toolkit'].includes(task.moduleId) ? 'framework' : 'typescript' : 'javascript'
  const demo = task.id === demoWorkbenchTask.id
  const key = demo ? 'demo' : `${task.moduleId}/${task.lessonId}`
  return [{ task, topic, format, check, demo, key,
    title: demo ? 'Демонстрационная задача' : topic.lesson.title,
    search: searchText([task.title, task.description, ...task.criteria, topic.lesson.title, topic.module.title].join(' ')) }]
})

export function readPracticeFilters(params: URLSearchParams) {
  const status = params.get('status') ?? ''
  const selection = params.get('sort')
  const sort = selection && Object.hasOwn(sortingLabels, selection) ? selection as keyof typeof sortingLabels : 'curriculum'
  const page = Number(params.get('page'))
  return {
    query: params.get('q') ?? '', moduleId: params.get('module') ?? '', topic: params.get('topic') ?? '',
    status: status === 'repeat' ? '' : status, difficulty: params.get('difficulty') ?? '', check: params.get('check') ?? '',
    repeat: params.get('repeat') ?? (status === 'repeat' ? '1' : ''),
    view: params.get('view') === 'all' ? 'all' as const : 'topics' as const, sort,
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  }
}

export function practiceCatalogRows(progress: Parameters<typeof getPracticeOutcome>[1], due: ReadonlySet<string>) {
  return catalog.map((entry) => {
    const { status, manualRequired } = getPracticeOutcome(entry.task, progress)
    return { ...entry, status, manualRequired, due: due.has(entry.task.id) }
  })
}

export type PracticeCatalogRow = ReturnType<typeof practiceCatalogRows>[number]

export function filterPracticeRows(rows: readonly PracticeCatalogRow[], filters: ReturnType<typeof readPracticeFilters>) {
  const needle = searchText(filters.query)
  const matching = rows.filter(({ task, key, check, search, status, due }) =>
    (!filters.moduleId || task.moduleId === filters.moduleId)
    && (!filters.topic || key === filters.topic || `${task.moduleId}/${task.lessonId}` === filters.topic)
    && (!filters.status || status === filters.status)
    && (!filters.difficulty || task.difficulty === filters.difficulty)
    && (!filters.check || check === filters.check)
    && (filters.repeat !== '1' || due) && (filters.repeat !== '0' || !due)
    && search.includes(needle))
  const weight = {
    curriculum: () => 0,
    unfinished: ({ status }: PracticeCatalogRow) => Number(status === 'solved'),
    started: ({ status }: PracticeCatalogRow) => Number(status !== 'started'),
    repeat: ({ due }: PracticeCatalogRow) => Number(!due),
  }[filters.sort]
  return matching.sort((a, b) => weight(a) - weight(b))
}

export function groupPracticeRows(all: readonly PracticeCatalogRow[], visible: readonly PracticeCatalogRow[]) {
  const counts = new Map<string, { solved: number; total: number }>()
  for (const { key, status } of all) {
    const count = counts.get(key) ?? { solved: 0, total: 0 }
    count.total++
    if (status === 'solved') count.solved++
    counts.set(key, count)
  }
  const groups = new Map<string, { key: string; title: string; module: PracticeCatalogRow['topic']['module']; rows: PracticeCatalogRow[] }>()
  for (const row of visible) {
    const group = groups.get(row.key) ?? { key: row.key, title: row.title, module: row.topic.module, rows: [] }
    group.rows.push(row)
    groups.set(row.key, group)
  }
  return [...groups.values()].map((group) => ({ ...group, ...counts.get(group.key)! }))
}
