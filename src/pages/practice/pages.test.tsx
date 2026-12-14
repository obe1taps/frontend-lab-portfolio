import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { toast } from 'sonner'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { getLessonTasks } from '@/entities/practice/catalog'
import { PracticeContext } from '@/entities/practice/context'
import { createPracticeProgress, type PracticeProgress } from '@/entities/practice/progress'
import type { PracticeEditorProps } from '@/features/practice/editor'
import { PracticeScope } from '@/features/practice/scope'
import type { ExecutionResult } from '@/shared/lib/code-execution/protocol'
import { runCode } from '@/shared/lib/code-execution/runner'
import { TaskPage } from './pages'

vi.mock('@/features/practice/editor', () => ({
  default: ({ value, onEdit }: PracticeEditorProps) => <label>Редактор<textarea value={value} onChange={(event) => onEdit(event.target.value)} /></label>,
}))
vi.mock('@/shared/lib/code-execution/runner', () => ({ runCode: vi.fn() }))

beforeEach(() => {
  localStorage.clear()
  vi.mocked(runCode).mockReset()
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function CurrentLocation() {
  return <p>{useLocation().pathname}</p>
}

function showTask(id: string, controller?: PracticeProgress) {
  const router = <MemoryRouter initialEntries={[`/practice/${id}`]}><Routes>
    <Route path="/practice/:taskId" element={<TaskPage />} />
    <Route path="/learn/:moduleId/:lessonId" element={<CurrentLocation />} />
    <Route path="/learn" element={<CurrentLocation />} />
  </Routes></MemoryRouter>
  render(controller ? <PracticeContext.Provider value={controller}>{router}</PracticeContext.Provider> : <PracticeScope>{router}</PracticeScope>)
}

function check() {
  fireEvent.click(screen.getByRole('button', { name: 'Проверить решение' }))
}

function notifications() {
  return within(screen.getByRole('region', { name: /Уведомления о проверке/ }))
}

const correct = (value: string): ExecutionResult => ({ passed: true, mutated: false, logs: [], value })
const failed = (value: string): ExecutionResult => ({ ...correct(value), passed: false })
const correctResults = [correct('440'), correct('5')]

it('прячет учебные подсказки в режиме собеседования, сохраняя запуск и проверку', async () => {
  showTask('order-total')
  await screen.findByText('Редактор')
  expect(screen.getByRole('link', { name: 'Связанная теория' })).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Показать решение и разбор' }))
  expect(screen.queryByRole('heading', { name: 'Эталонное решение' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Открыть решение' }))
  expect(screen.getByRole('heading', { name: 'Эталонное решение' })).toBeDefined()
  fireEvent.click(screen.getByRole('radio', { name: 'Собеседование' }))
  expect(screen.queryByRole('heading', { name: 'Эталонное решение' })).toBeNull()
  expect(screen.queryByRole('button', { name: 'Подсказка' })).toBeNull()
  expect(screen.queryByRole('link', { name: 'Связанная теория' })).toBeNull()
  expect(screen.getByRole('button', { name: 'Запустить пример' })).toBeDefined()
  expect(screen.getByRole('button', { name: 'Проверить решение' })).toBeDefined()
  fireEvent.click(within(screen.getByRole('navigation', { name: 'Навигация по заданиям' })).getByRole('link', { name: 'Следующее задание' }))
  expect(await screen.findByRole('heading', { name: 'Остаток упаковки' })).toBeDefined()
  expect((screen.getByRole('radio', { name: 'Собеседование' }) as HTMLInputElement).checked).toBe(true)
  expect(screen.queryByRole('link', { name: 'Связанная теория' })).toBeNull()
})

it('показывает успех и подтверждённое локальное сохранение, одно уведомление при повторе и быстрый переход', async () => {
  vi.mocked(runCode).mockResolvedValue({ results: correctResults })
  showTask('order-total')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Редактор' }), { target: { value: 'const result = price * quantity + shipping' } })
  check()
  expect(await notifications().findByText('Задача решена!')).toBeDefined()
  expect(notifications().getByText('Решение сохранено в браузере.')).toBeDefined()
  expect(toast.getToasts().at(-1)).toMatchObject({ duration: 4500 })
  const nav = within(screen.getByRole('navigation', { name: 'Навигация по заданиям' }))
  expect((nav.getByRole('button', { name: 'Предыдущее задание' }) as HTMLButtonElement).disabled).toBe(true)
  expect(nav.getByText('Решено 1 из 5')).toBeDefined()

  check()
  expect(await screen.findByText('История попыток · 2')).toBeDefined()
  expect(notifications().getAllByText('Задача решена!')).toHaveLength(1)
  fireEvent.click(notifications().getByRole('button', { name: 'Закрыть уведомление' }))
  expect(screen.getByRole('heading', { name: 'Сумма заказа с доставкой' })).toBeDefined()
  const result = within(screen.getByRole('region', { name: 'Результаты тестов' }))
  fireEvent.click(result.getByRole('link', { name: 'Следующее задание' }))
  expect(await screen.findByRole('heading', { name: 'Остаток упаковки' })).toBeDefined()
})

it('показывает статус сохранения в облаке только после подтверждения кода и попытки', async () => {
  vi.mocked(runCode).mockResolvedValue({ results: correctResults })
  const controller = createPracticeProgress({
    namespace: 'toast-cloud', storage: localStorage,
    repository: { load: vi.fn(), saveDraft: vi.fn(), saveAttempts: vi.fn() },
  })
  showTask('order-total', controller)
  fireEvent.change(await screen.findByRole('textbox', { name: 'Редактор' }), { target: { value: 'const result = price * quantity + shipping' } })
  check()
  expect(await notifications().findByText('Задача решена!')).toBeDefined()
  expect(notifications().queryByText(/Решение сохранено/)).toBeNull()
  const { drafts, attempts } = controller.state.getState()
  const attempt = Object.values(attempts)[0]!
  const pending = drafts['order-total']!.pending!
  act(() => controller.state.setState({ attempts: { [attempt.attempt.id]: { ...attempt, pending: false } } }))
  expect(notifications().queryByText(/Решение сохранено/)).toBeNull()
  act(() => controller.state.setState({ drafts: { 'order-total': { saved: pending } } }))
  expect(notifications().getByText('Решение сохранено в облаке.')).toBeDefined()
})

it('показывает причину ошибки, раскрывает первый непройденный тест и сохраняет черновики при переходах', async () => {
  vi.mocked(runCode).mockResolvedValue({ results: [failed('13'), failed('2')] })
  showTask('order-total')
  fireEvent.change(await screen.findByRole('textbox', { name: 'Редактор' }), { target: { value: 'const result = 13' } })
  check()
  expect(await notifications().findByText('Решение не прошло проверку')).toBeDefined()
  expect(notifications().getByText('Первый непройденный тест · 1')).toBeDefined()
  expect(notifications().getByText('440')).toBeDefined()
  expect(notifications().getByText('13')).toBeDefined()
  expect(toast.getToasts().at(-1)).toMatchObject({ duration: 7500 })
  const results = screen.getByRole('region', { name: 'Результаты тестов' })
  expect(Array.from(results.querySelectorAll('details'), (item) => item.open)).toEqual([true, false])
  expect(within(results).queryByRole('link', { name: 'Следующее задание' })).toBeNull()
  const navigation = () => within(screen.getByRole('navigation', { name: 'Навигация по заданиям' }))
  fireEvent.click(navigation().getByRole('link', { name: 'Следующее задание' }))
  expect(await screen.findByRole('heading', { name: 'Остаток упаковки' })).toBeDefined()
  expect(screen.queryByRole('region', { name: 'Результаты тестов' })).toBeNull()
  fireEvent.change(await screen.findByRole('textbox', { name: 'Редактор' }), { target: { value: 'const result = stock % size' } })
  fireEvent.click(navigation().getByRole('link', { name: 'Предыдущее задание' }))
  expect((await screen.findByRole('textbox', { name: 'Редактор' }) as HTMLTextAreaElement).value).toBe('const result = 13')
  expect(within(screen.getByRole('region', { name: 'Результаты тестов' })).getByText('Пройдено 0 из 2 · не пройдено 2')).toBeDefined()
  fireEvent.click(navigation().getByRole('link', { name: 'Следующее задание' }))
  expect((await screen.findByRole('textbox', { name: 'Редактор' }) as HTMLTextAreaElement).value).toBe('const result = stock % size')
})

it.each([
  ['syntax', 'Синтаксическая ошибка'],
  ['runtime', 'Ошибка при выполнении'],
  ['timeout', 'Превышен лимит времени'],
  ['environment', 'Ошибка среды выполнения'],
] as const)('показывает уведомление для ошибки %s и оставляет подробности в панели', async (kind, label) => {
  const error = { kind, message: 'Диагностика среды' }
  vi.mocked(runCode).mockResolvedValue(kind === 'environment' ? { error } : {
    results: [{ ...failed(''), value: undefined, error }, correct('5')],
  })
  showTask('order-total')
  await screen.findByRole('textbox', { name: 'Редактор' })
  check()
  expect(await notifications().findByText(label)).toBeDefined()
  expect(within(screen.getByRole('region', { name: 'Консоль и результаты' })).getAllByText(label).length).toBeGreaterThan(0)
})

it('предлагает следующий урок или программу на границах и оставляет каталог для самостоятельной задачи', async () => {
  const last = getLessonTasks({ moduleId: 'javascript-basics', lessonId: 'operators' }).at(-1)!
  const lastInModule = getLessonTasks({ moduleId: 'javascript-basics', lessonId: 'combined-practice' }).at(-1)!
  showTask(last.id)
  fireEvent.click(screen.getByRole('link', { name: 'Следующий урок' }))
  expect(screen.getByText('/learn/javascript-basics/type-conversion')).toBeDefined()
  cleanup()
  showTask(lastInModule.id)
  fireEvent.click(screen.getByRole('link', { name: 'К программе обучения' }))
  expect(screen.getByText('/learn')).toBeDefined()
  cleanup()
  showTask('sum-numbers')
  expect(screen.getByRole('heading', { name: 'Самостоятельное задание' })).toBeDefined()
  expect(screen.queryByRole('link', { name: 'Следующее задание' })).toBeNull()
  expect(screen.getByRole('link', { name: 'К каталогу заданий' }).getAttribute('href')).toBe('/practice')
  await screen.findByRole('textbox', { name: 'Редактор' })
})

it('позволяет подтвердить ручную задачу и не показывает кнопку автопроверки DOM', async () => {
  showTask('dom-literal-badge')
  await screen.findByText('Редактор')
  expect(screen.queryByRole('button', { name: 'Проверить решение' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Подтвердить ручную проверку' }))
  expect(screen.getByRole('button', { name: 'Подтверждено вручную' })).toBeDefined()
})
