import { describe, expect, it } from 'vitest'
import { findPracticeTask, getLessonTasks } from './catalog'
import { automaticCaseCount } from './execution'
import { repeatDraftKey, type PracticeAttempt } from './progress'
import { getPracticeOutcome, indexPracticeProgress, practiceCompletion, practiceSummary } from './selectors'

const tasks = getLessonTasks({ moduleId: 'javascript-basics', lessonId: 'numbers-math' })
const task = tasks[0]!
const manual = findPracticeTask('html-focus-dialog')!
const hybrid = findPracticeTask('html-focus-skip')!
const draft = { code: 'const result = 0', updatedAt: '2026-01-01T10:00:00Z', revision: 'draft' }

function attempt(taskId: string, passed: boolean, later = false): PracticeAttempt {
  const task = findPracticeTask(taskId)!
  return { id: `${taskId}-${Number(later)}`, taskId, mode: 'auto', at: later ? '2026-01-02T10:00:00Z' : draft.updatedAt,
    results: Array.from({ length: automaticCaseCount(task) }, () => ({ passed, mutated: false })) }
}

describe('Выполнение практики', () => {
  it('считает пустой урок, нулевой, частичный и полный прогресс', () => {
    const empty = indexPracticeProgress({}, [])
    expect(practiceCompletion([], empty)).toEqual({ solved: 0, total: 0 })
    expect(practiceCompletion(tasks, empty)).toEqual({ solved: 0, total: 3 })
    expect(practiceCompletion(tasks, indexPracticeProgress({}, [attempt(task.id, true)]))).toEqual({ solved: 1, total: 3 })
    const complete = indexPracticeProgress({}, tasks.map(({ id }) => attempt(id, true)))
    expect(practiceCompletion(tasks, complete)).toEqual({ solved: 3, total: 3 })
  })

  it('различает отсутствие работы, черновик, локальную очередь и неудачную попытку', () => {
    expect(getPracticeOutcome(task, indexPracticeProgress({}, [])).status).toBe('new')
    for (const drafts of [{ [task.id]: { saved: draft } }, { [repeatDraftKey(task.id, '2026-01-01')]: { pending: { ...draft, base: null } } }]) {
      expect(getPracticeOutcome(task, indexPracticeProgress(drafts, [])).status).toBe('started')
    }
    expect(getPracticeOutcome(task, indexPracticeProgress({}, [attempt(task.id, false)])).status).toBe('started')
  })

  it('сохраняет подтверждённое решение после поздней неудачной попытки', () => {
    const history = [attempt(task.id, true), attempt(task.id, false, true)]
    expect(getPracticeOutcome(task, indexPracticeProgress({}, history))).toMatchObject({ status: 'solved', completion: 'automatic' })
    expect(practiceSummary([task], {}, history)).toMatchObject({ automatic: 1, manual: 0, errors: 1 })
  })

  it('засчитывает ручную и комбинированную задачу после ручного подтверждения', () => {
    expect(getPracticeOutcome(manual, indexPracticeProgress({}, [])).status).toBe('new')
    expect(getPracticeOutcome(manual, indexPracticeProgress({ [manual.id]: { saved: draft } }, []))).toMatchObject({
      status: 'started', manualRequired: true,
    })
    const auto = attempt(hybrid.id, true)
    expect(getPracticeOutcome(hybrid, indexPracticeProgress({}, [auto])).status).toBe('started')
    for (const item of [manual, hybrid]) {
      const manualAttempt: PracticeAttempt = { id: item.id, taskId: item.id, at: draft.updatedAt, mode: 'manual', results: [] }
      expect(getPracticeOutcome(item, indexPracticeProgress({}, [auto, manualAttempt]))).toMatchObject({
        status: 'solved', completion: 'manual', manualRequired: true,
      })
    }
  })
})
