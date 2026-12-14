import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { PracticeCount, TaskProgressBadges } from './task-progress'

it('показывает числовой результат, а для урока без задач скрывает счётчик', () => {
  expect(renderToStaticMarkup(<PracticeCount solved={0} total={0} />)).toBe('')
  expect(renderToStaticMarkup(<PracticeCount solved={0} total={5} />)).toContain('tone-neutral')
  expect(renderToStaticMarkup(<PracticeCount solved={2} total={5} />)).toContain('tone-blue')
  expect(renderToStaticMarkup(<PracticeCount solved={5} total={5} />)).toContain('Практика: 5/5')
  expect(renderToStaticMarkup(<PracticeCount solved={5} total={5} />)).toContain('tone-green')
})

it('показывает выполнение, повторение и ручной критерий одновременно', () => {
  const markup = renderToStaticMarkup(<TaskProgressBadges status="solved" due manualRequired />)
  expect(markup).toContain('Решено')
  expect(markup).toContain('К повторению')
  expect(markup).toContain('Ручная проверка')
})
