import { expect, test } from '@playwright/test'
import { publishedTopics } from '@/entities/curriculum/catalog'
import { gradeQuiz } from '@/entities/curriculum/quiz'

test('вкладки повторения поддерживают клавиатуру, перезагрузку и прямые ссылки', async ({ page }) => {
  await page.goto('/review')
  const questions = page.getByRole('tab', { name: 'Вопросы' })
  await expect(questions).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByText('Пока нет вопросов к повторению.')).toBeVisible()
  await questions.focus()
  await page.keyboard.press('ArrowRight')
  const practice = page.getByRole('tab', { name: 'Практика' })
  await expect(practice).toBeFocused()
  await expect(practice).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('tabpanel', { name: 'Практика' })).toContainText('Сейчас нет задач к повторению')
  await page.keyboard.press('End')
  await expect(page.getByRole('tab', { name: 'История' })).toBeFocused()
  await expect(page).toHaveURL(/tab=history/)
  await page.reload()
  await expect(page.getByRole('tabpanel', { name: 'История' })).toContainText('История появится')
  await page.getByRole('tab', { name: 'Ошибки' }).click()
  await expect(page.getByRole('tabpanel', { name: 'Ошибки' })).toContainText('Пока нет сохранённых ошибок')
  await expect(page.getByRole('region', { name: 'План на сегодня' })).toHaveCount(0)
  await page.goto('/review#today-plan')
  await expect(page).toHaveURL(/\/app#today-plan$/)
  await expect(page.getByRole('region', { name: 'План на сегодня' })).toBeVisible()
})

test('режим всех задач разбит на страницы, фильтрует реестр и сохраняет запрос', async ({ page }) => {
  await page.goto('/practice')
  await page.getByRole('button', { name: 'Все задания', exact: true }).click()
  const rows = page.getByRole('list', { name: 'Задачи' }).getByRole('listitem')
  await expect(rows).toHaveCount(12)
  await page.getByRole('button', { name: 'Следующая страница' }).click()
  await expect(rows).toHaveCount(12)
  await expect(page).toHaveURL(/page=2/)
  await page.getByLabel('Модуль').selectOption('html')
  await page.getByText('Фильтры', { exact: true }).click()
  await page.getByLabel('Тип проверки').selectOption('playground')
  await expect(rows.first()).toContainText('HTML')
  await expect(rows.first()).toContainText('Не начато')
  await page.getByLabel('Поиск задач').fill('нет такой задачи')
  await expect(page.getByRole('status').filter({ hasText: 'По этим условиям задач нет' })).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('Поиск задач')).toHaveValue('нет такой задачи')
  await page.getByRole('button', { name: 'Сбросить фильтры' }).click()
  await expect(rows).toHaveCount(12)
})

test('прямые ссылки аналитики и урока открывают нужный раздел', async ({ page }) => {
  await page.goto('/progress#knowledge-map')
  await expect(page.getByRole('tab', { name: 'Карта знаний' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('heading', { name: 'Карта знаний' })).toBeVisible()
  await page.getByRole('tab', { name: 'Активность' }).click()
  await expect(page.getByRole('heading', { name: 'Активность за последние 14 дней' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Карта знаний' })).toHaveCount(0)
  await page.goto('/learn/javascript-basics/variables')
  const actions = page.getByRole('navigation', { name: 'Действия урока' })
  await actions.getByRole('link', { name: 'К самопроверке' }).click()
  await expect(page).toHaveURL(/#quiz$/)
  await actions.getByRole('link', { name: 'К практике' }).click()
  await expect(page).toHaveURL(/#practice$/)
  await page.goto('/learn/javascript-basics')
  await expect(page.getByRole('link', { name: /Переменные.*Текущий урок/ })).toBeVisible()
})

test('на телефоне ошибки загружаются порциями и находятся по теме', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const submittedAt = new Date().toISOString()
  const attempts = Object.fromEntries(publishedTopics.slice(0, 5).map(({ ref, lesson }, index) => {
    const answers = Object.fromEntries(lesson.questions.map((question) => {
      const wrong = question.options.map((_, option) => [option]).find((choices) => {
        const result = gradeQuiz([question], { [question.id]: choices })
        return result?.score === 0
      })
      return [question.id, wrong ?? [0]]
    }))
    const result = gradeQuiz(lesson.questions, answers)!
    return [`${ref.moduleId}/${ref.lessonId}`, [{ ...result, id: `ux-mistakes-${index}`, submittedAt, answers }]]
  }))
  await page.addInitScript((attempts) => {
    localStorage.setItem('frontend-lab-progress', JSON.stringify({
      version: 1, state: { record: { readAt: {}, bookmarks: {}, attempts } },
    }))
  }, attempts)
  await page.goto('/review?tab=errors')
  const rows = page.locator('.review-error-list > li')
  await expect(rows).toHaveCount(12)
  await page.getByRole('button', { name: 'Показать ещё', exact: true }).click()
  await expect(rows.nth(12)).toBeVisible()
  await page.getByRole('searchbox', { name: 'Поиск ошибок', exact: true }).fill('переменные')
  await expect(rows.first()).toContainText('JavaScript — основы')
  await expect(rows.first()).toContainText('Переменные')
  await expect(rows.nth(12)).toHaveCount(0)
  const moduleFilter = page.getByRole('combobox', { name: 'Модуль', exact: true })
  await expect(moduleFilter).toBeHidden()
  await page.getByText('Фильтры', { exact: true }).click()
  await expect(moduleFilter).toBeVisible()
})
