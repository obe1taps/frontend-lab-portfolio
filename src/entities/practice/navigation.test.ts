import { expect, it } from 'vitest'
import { findPracticeTask, getLessonTasks, getTaskSequence } from './catalog'
import { demoWorkbenchTask } from './demo'

it('определяет соседние задания в порядке урока', () => {
  const first = getTaskSequence(findPracticeTask('order-total')!)!
  expect(first).toMatchObject({ index: 0, previous: undefined, next: { id: 'unpacked-units' } })
  const middle = getTaskSequence(findPracticeTask('unpacked-units')!)!
  expect(middle).toMatchObject({ index: 1, previous: { id: 'order-total' }, next: { id: 'delivery-range' } })
  expect(middle.tasks.map((item) => item.id).slice(0, 3)).toEqual(['order-total', 'unpacked-units', 'delivery-range'])
})

it('на границе урока находит следующую тему того же модуля', () => {
  const task = getLessonTasks({ moduleId: 'javascript-basics', lessonId: 'operators' }).at(-1)!
  expect(getTaskSequence(task)).toMatchObject({ next: undefined, nextLesson: { id: 'type-conversion', status: 'ready' } })
})

it('не создаёт следующий урок на границе модуля и цепочку для самостоятельной задачи', () => {
  const task = getLessonTasks({ moduleId: 'javascript-basics', lessonId: 'combined-practice' }).at(-1)!
  expect(getTaskSequence(task)).toMatchObject({ next: undefined, nextLesson: undefined })
  expect(getTaskSequence(demoWorkbenchTask)).toBeUndefined()
})
