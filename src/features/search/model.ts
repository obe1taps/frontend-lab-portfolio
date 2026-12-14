import { modules } from '@/entities/curriculum/catalog'
import type { Lesson, TheoryBlock } from '@/entities/curriculum/model'
import { practiceTasks } from '@/entities/practice/catalog'
import { paths } from '@/shared/config/paths'

interface SearchEntry {
  href: string
  title: string
  detail: string
  kind: 'Модуль' | 'Урок' | 'Задача'
  keywords: readonly string[]
  body: string
}

function textOfBlock(block: TheoryBlock): string {
  if (block.kind === 'example') return [block.title, block.code, ...Object.values(block.modules ?? {}), ...block.steps].join(' ')
  if (block.kind === 'table') return [block.caption, ...block.headers, ...block.rows.flat()].join(' ')
  if (block.kind === 'diagram') return block.caption
  if (block.kind === 'preview') return block.title
  if (block.kind === 'type-example') return block.title
  return block.text
}

function lessonText(lesson: Lesson): string {
  if (lesson.status === 'planned') return lesson.description
  if (lesson.status === 'preview') return [lesson.description, ...lesson.points].join(' ')
  return [
    lesson.description, ...lesson.objectives, ...lesson.cheatSheet,
    ...lesson.sections.flatMap(({ title, blocks }) => [title, ...blocks.map(textOfBlock)]),
    ...lesson.mistakes.flatMap(({ title, explanation }) => [title, explanation]),
    ...lesson.interview.map(({ question }) => question),
  ].join(' ')
}

const entries: SearchEntry[] = [
  ...modules.flatMap<SearchEntry>((module) => [
    { kind: 'Модуль', href: paths.module(module.id), title: module.title, detail: module.description, keywords: module.keywords, body: module.description },
    ...module.lessons.map((lesson): SearchEntry => ({
      kind: 'Урок', href: paths.lesson(module.id, lesson.id), title: lesson.title,
      detail: lesson.status === 'planned' ? `${module.title} · Материал готовится` : lesson.description,
      keywords: lesson.keywords, body: lessonText(lesson),
    })),
  ]),
  ...practiceTasks.map((task): SearchEntry => ({
    kind: 'Задача', href: paths.task(task.id), title: task.title, detail: task.description,
    keywords: ['практика', 'задача', 'exercise'], body: [task.description, ...task.criteria].join(' '),
  })),
]

function normalize(text: string) {
  return text.normalize('NFKC').toLocaleLowerCase('ru').replaceAll('ё', 'е').trim().replace(/\s+/g, ' ')
}

const index = entries.map((entry) => ({
  entry, title: normalize(entry.title), keywords: entry.keywords.map(normalize), body: normalize(entry.body),
}))

export function searchMaterials(query: string, limit = 12): readonly SearchEntry[] {
  const phrase = normalize(query)
  if (!phrase) return []
  const terms = [...new Set(phrase.split(' '))]

  return index.flatMap(({ entry, title, keywords, body }) => {
    const scores = terms.map((term) => {
      if (title.includes(term)) return 6
      if (keywords.includes(term)) return 5
      if (keywords.some((keyword) => keyword.includes(term))) return 3
      return body.includes(term) ? 1 : 0
    })
    if (scores.includes(0)) return []
    const bonus = title === phrase ? 15 : title.startsWith(phrase) ? 7 : 0
    return [{ entry, score: scores.reduce((sum, score) => sum + score, bonus) }]
  }).sort((a, b) => b.score - a.score).slice(0, limit).map(({ entry }) => entry)
}
