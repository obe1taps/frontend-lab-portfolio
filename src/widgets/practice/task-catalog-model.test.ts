import { describe, expect, it } from 'vitest'
import { findPracticeTask } from '@/entities/practice/catalog'
import { automaticCaseCount } from '@/entities/practice/execution'
import type { PracticeAttempt } from '@/entities/practice/progress'
import { indexPracticeProgress } from '@/entities/practice/selectors'
import { filterPracticeRows, groupPracticeRows, practiceCatalogRows, readPracticeFilters } from './task-catalog-model'

const solved = 'profile-name'
const started = 'cart-counter'
const task = findPracticeTask(solved)!
const attempt: PracticeAttempt = {
  id: 'old', mode: 'auto', at: '2026-01-01T10:00:00Z', taskId: solved,
  results: Array.from({ length: automaticCaseCount(task) }, () => ({ passed: true, mutated: false })),
}
const progress = indexPracticeProgress({ [started]: { saved: { code: 'draft', updatedAt: attempt.at, revision: 'v1' } } }, [attempt])
const rows = practiceCatalogRows(progress, new Set([solved]))
const choose = (search: string) => filterPracticeRows(rows, readPracticeFilters(new URLSearchParams(search)))
const ids = (entries: typeof rows) => entries.map(({ task }) => task.id)

describe('Фильтры и группировка практики', () => {
  it('объединяет тему, сложность, тип проверки, выполнение и необходимость повторить', () => {
    const matches = choose('module=javascript-basics&topic=javascript-basics/variables&difficulty=beginner&check=javascript&status=solved&repeat=1')
    expect(ids(matches)).toEqual([solved])
    expect(ids(choose('status=solved&repeat=0'))).toEqual([])
    expect(ids(choose('status=repeat'))).toEqual([solved])
  })

  it('показывает общий прогресс урока даже при фильтрации его задач', () => {
    expect(groupPracticeRows(rows, choose('status=solved'))).toMatchObject([
      { key: 'javascript-basics/variables', solved: 1, total: 5, rows: [{ task: { id: solved } }] },
    ])
    const sections = groupPracticeRows(rows, rows)
    expect(sections.slice(0, 3).map(({ key }) => key)).toEqual([
      'javascript-basics/variables', 'javascript-basics/data-types', 'javascript-basics/operators',
    ])
  })

  it('сортирует по программе, выполнению, начатым задачам и повторению', () => {
    expect(ids(choose('sort=curriculum')).slice(0, 2)).toEqual([solved, started])
    expect(ids(choose('sort=unfinished')).at(-1)).toBe(solved)
    expect(ids(choose('sort=started'))[0]).toBe(started)
    expect(ids(choose('sort=repeat'))[0]).toBe(solved)
  })
})
