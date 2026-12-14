import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { themeStorageKey, useTheme } from '@/features/theme/model'
import { learningStorageKey, learningStore } from '@/entities/learning-progress/model'
import { selectGuestTab } from '@/shared/config/workspace'
import { routes } from './router'

function renderRoute(pathname: string) {
  const router = createMemoryRouter(routes, { initialEntries: [pathname] })
  render(<RouterProvider router={router} />)
}

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
  useTheme.getState().setTheme('dark')
  localStorage.removeItem(themeStorageKey)
  learningStore.setState(learningStore.getInitialState())
  localStorage.removeItem(learningStorageKey)
  selectGuestTab(false)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('Маршруты Frontend Lab', () => {
  it.each([
    ['/', 'Изучай frontend. Пиши код. Готовься к собеседованиям.'],
    ['/app', 'Ваше обучение'],
    ['/demo?to=%2Flearn', 'Программа обучения'],
    ['/demo?to=%2Flearn%2F..%2F%2Fexample.test', 'Ваше обучение'],
    ['/register', 'Создать аккаунт'],
    ['/learn', 'Программа обучения'],
    ['/learn/javascript-basics', 'JavaScript — основы'],
    ['/learn/javascript-basics/variables', 'Переменные: let, const и var'],
    ['/learn/javascript-basics/functions', 'Функции, параметры, аргументы и return'],
    ['/practice', 'Практика'],
    ['/practice/sum-numbers', 'Сумма элементов массива'],
    ['/quiz', 'Тестирование'],
    ['/review', 'Повторение'],
    ['/interview', 'Подготовка к собеседованиям'],
    ['/progress', 'Прогресс'],
    ['/bookmarks', 'Избранное'],
    ['/settings', 'Настройки'],
    ['/missing', 'Страница не найдена'],
    ['/learn/missing', 'Модуль не найден'],
    ['/learn/css/functions', 'Урок не найден'],
    ['/practice/missing', 'Задача не найдена'],
  ])('открывает %s', async (pathname, heading) => {
    renderRoute(pathname)
    expect(await screen.findByRole('heading', { level: 1, name: heading }, { timeout: 5000 })).toBeDefined()
  })

  it('открывает текущий урок с главной страницы', async () => {
    renderRoute('/app')
    fireEvent.click(await screen.findByRole('link', { name: 'Открыть урок' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Переменные: let, const и var' })).toBeDefined()
  })
})

describe('Обучение', () => {
  const lessonPath = '/learn/javascript-basics/variables'

  it('засчитывает теорию только после явного завершения', async () => {
    renderRoute(lessonPath)
    expect(learningStore.getState().record.readAt).toEqual({})
    fireEvent.click(await screen.findByRole('button', { name: 'Завершить изучение теории' }))
    expect(screen.getByText('Теория прочитана', { selector: '[role="status"]' })).toBeDefined()
    expect(Object.keys(learningStore.getState().record.attempts)).toHaveLength(0)
  })

  it('показывает реальные закладки и позволяет удалить сохранённый урок', async () => {
    learningStore.getState().toggleBookmark({ moduleId: 'javascript-basics', lessonId: 'variables' })
    renderRoute('/bookmarks')
    expect(await screen.findByRole('link', { name: /Переменные/ })).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Удалить из избранного' }))
    expect(await screen.findByRole('heading', { name: 'Пока пусто' })).toBeDefined()
  })

  it('скрывает ответы до проверки и при повторном прохождении', async () => {
    renderRoute(lessonPath)
    fireEvent.click(await screen.findByRole('button', { name: 'Начать тест' }))
    expect(screen.queryByText('Правильный ответ:')).toBeNull()
    fireEvent.click(screen.getAllByRole('radio')[0]!)
    fireEvent.click(screen.getByRole('button', { name: 'Следующий вопрос' }))
    fireEvent.click(screen.getAllByRole('checkbox')[0]!)
    fireEvent.click(screen.getByRole('button', { name: 'Следующий вопрос' }))
    for (let step = 0; step < 4; step += 1) {
      fireEvent.click(screen.getAllByRole('radio')[0]!)
      fireEvent.click(screen.getByRole('button', { name: step === 3 ? 'Проверить ответы' : 'Следующий вопрос' }))
    }
    expect(screen.getByText('Результат: 1 из 6', { selector: 'h3' })).toBeDefined()
    expect(screen.getAllByText('Правильный ответ:')).toHaveLength(6)
    fireEvent.click(screen.getByRole('button', { name: 'Пройти тест ещё раз' }))
    expect(screen.getByText('Вопрос 1 из 6')).toBeDefined()
    expect(screen.queryByText('Правильный ответ:')).toBeNull()
    expect(screen.getAllByRole<HTMLInputElement>('radio').every((radio) => !radio.checked)).toBe(true)
  })
})

describe('Тема оформления', () => {
  it('применяет тёмную тему по умолчанию и сохраняет новый выбор', async () => {
    renderRoute('/')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    fireEvent.click(await screen.findByRole('button', { name: 'Включить светлую тему' }))
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(JSON.parse(localStorage.getItem(themeStorageKey) ?? '{}')).toMatchObject({ state: { theme: 'light' } })
  })

  it('восстанавливает сохранённую светлую тему', async () => {
    localStorage.setItem(themeStorageKey, JSON.stringify({ state: { theme: 'light' }, version: 0 }))
    await useTheme.persist.rehydrate()
    renderRoute('/settings')
    expect((await screen.findByRole<HTMLInputElement>('radio', { name: 'Светлая' })).checked).toBe(true)
    expect(document.documentElement.style.colorScheme).toBe('light')
  })
})
