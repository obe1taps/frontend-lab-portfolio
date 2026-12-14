import { expect, test, type Page } from '@playwright/test'

const variableKey = 'javascript-basics/variables'
const day = '2026-12-03'
const moment = `${day}T08:00:00.000Z`
const reviewSection = (page: Page) => page.getByRole('region', { name: 'Сессия повторения' })
const planSection = (page: Page) => page.getByRole('region', { name: 'План на сегодня' })

async function seedMistakes(page: Page) {
  await page.addInitScript(({ key, at }) => {
    if (localStorage.getItem('frontend-lab-progress')) return
    localStorage.setItem('frontend-lab-progress', JSON.stringify({
      version: 1, state: { record: {
        currentLesson: { moduleId: 'javascript-basics', lessonId: 'variables' },
        readAt: { [key]: at }, bookmarks: {},
        attempts: { [key]: [
          { id: 'old-1', submittedAt: at, score: 0, total: 2, incorrectQuestionIds: ['declaration', 'reassign'], answers: { declaration: [0], reassign: [0] } },
          { id: 'old-2', submittedAt: at, score: 0, total: 1, incorrectQuestionIds: ['declaration'], answers: { declaration: [0] } },
        ] },
      } },
    }))
  }, { key: variableKey, at: moment })
}

test('новый пользователь запускает план, завершает теорию и видит результат после перезагрузки', async ({ page }) => {
  await page.clock.install({ time: new Date(`${day}T08:30:00Z`) })
  await page.goto('/app')
  const plan = planSection(page)
  await expect(plan.getByText('Переменные: let, const и var', { exact: true })).toBeVisible()
  await plan.getByLabel('Время на обучение').selectOption('15')
  await plan.getByRole('button', { name: 'Начать план' }).click()
  await plan.getByRole('link', { name: 'Продолжить план' }).click()
  await expect(page).toHaveURL(/variables$/)
  await page.getByRole('button', { name: 'Завершить изучение теории' }).click()
  await page.goto('/app')
  await expect(plan.getByText('Выполнено 1 из 1', { exact: false })).toBeVisible()
  await plan.getByRole('button', { name: 'Завершить план' }).click()
  await page.reload()
  await expect(plan.getByText('план завершён', { exact: false })).toBeVisible()
  await page.clock.setSystemTime(new Date('2026-12-06T09:00:00Z'))
  await page.clock.runFor(15_000)
  await expect(plan.getByRole('button', { name: 'Начать план' })).toBeVisible()
  await page.goto('/settings')
  await expect(page.getByLabel('Ежедневное время')).toHaveValue('15')
  await page.getByRole('button', { name: 'Включить светлую тему' }).click()
  await page.goto('/progress')
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  await page.getByRole('tab', { name: 'Карта знаний' }).click()
  await expect(page.getByRole('heading', { name: 'Карта знаний' })).toBeVisible()
  for (const width of [1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
})

test('восстанавливает сессию, проверяет ответ офлайн и переносит историческую ошибку в исправленные', async ({ page, context }) => {
  await seedMistakes(page)
  await page.goto('/review')
  const review = reviewSection(page)
  await review.getByRole('button', { name: 'Начать повторение' }).click()
  await expect(review.getByText(/Вопрос 1 из/)).toBeVisible()
  await expect(review.getByText('Правильный ответ:', { exact: true })).toHaveCount(0)
  await page.reload()
  await expect(review.getByText(/Вопрос 1 из/)).toBeVisible()
  await page.getByRole('tab', { name: 'Практика' }).click()
  await expect(page.getByRole('link', { name: 'Продолжить повторение' })).toBeVisible()
  await page.getByRole('link', { name: 'Продолжить повторение' }).click()
  await expect(review.getByText(/Вопрос 1 из/)).toBeVisible()
  await context.setOffline(true)
  try {
    await review.getByRole('radio', { name: 'Объявляет имя currency со строковым значением' }).check()
    await review.getByRole('button', { name: 'Проверить ответ' }).click()
    await expect(review.getByText('Ответ верный')).toBeVisible()
    await expect(review.getByText('Правильный ответ:', { exact: true })).toBeVisible()
  } finally { await context.setOffline(false) }
  await page.reload()
  await expect(review.getByText('Ответ верный')).toBeVisible()
  await review.getByRole('button', { name: /Следующий вопрос|Показать итог/ }).click()
  if (await review.getByRole('button', { name: 'Пропустить вопрос' }).isVisible()) {
    await review.getByRole('button', { name: 'Пропустить вопрос' }).click()
  }
  await expect(review.getByRole('heading', { name: 'Итог сессии' })).toBeVisible()
  await expect(review.getByText(/верных 1 · ошибок 0/)).toBeVisible()
  await page.getByRole('tab', { name: 'Ошибки' }).click()
  await page.getByLabel('Статус ошибки').selectOption('fixed')
  const errors = page.getByRole('region', { name: 'Работа над ошибками' })
  await expect(errors.getByText('Исправлено', { exact: true })).toBeVisible()
  await expect(errors.getByText(/Неудачных попыток 2/)).toBeVisible()
  await errors.getByText('История ответов и проверок', { exact: true }).click()
  await expect(errors.getByText(/всего попыток 3/)).toBeVisible()
})

test('на телефоне работают план, фильтры, карта и обе темы без загрузки редактора', async ({ browser }) => {
  const phone = await browser.newContext({ viewport: { width: 375, height: 850 }, isMobile: true, hasTouch: true, timezoneId: 'Europe/Moscow' })
  try {
    const page = await phone.newPage()
    await seedMistakes(page)
    const heavy: string[] = []
    const errors: string[] = []
    page.on('request', (request) => { if (/monaco|compiler\.worker|runner\.worker/i.test(request.url())) heavy.push(request.url()) })
    page.on('pageerror', (error) => errors.push(error.message))
    for (const [url, heading] of [['/app', 'План на сегодня'], ['/review?tab=errors', 'Работа над ошибками'], ['/progress#knowledge-map', 'Карта знаний'], ['/settings', 'Настройки обучения']]) {
      await page.goto(url!)
      await expect(page.getByRole('heading', { name: heading })).toBeVisible()
      for (const width of [375, 768]) {
        await page.setViewportSize({ width, height: 850 })
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      }
    }
    await page.getByRole('button', { name: 'Включить светлую тему' }).click()
    await page.getByLabel('Предлагать интервальные повторения').uncheck()
    await page.getByLabel('React', { exact: true }).check()
    await page.reload()
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
    await expect(page.getByLabel('React', { exact: true })).toBeChecked()
    await expect(page.getByLabel('Предлагать интервальные повторения')).not.toBeChecked()
    await page.goto('/review?tab=errors')
    await page.getByText('Фильтры', { exact: true }).click()
    await page.getByLabel('Число ошибок').selectOption('3')
    await expect(page.getByText('По выбранным фильтрам ошибок нет.')).toBeVisible()
    expect(heavy).toEqual([])
    expect(errors).toEqual([])
  } finally { await phone.close() }
})

test('повторная практика открывает шаблон, сохраняет старое решение и показывает обе попытки', async ({ page }) => {
  test.setTimeout(60_000)
  const editor = page.locator('.monaco-editor .view-lines')
  const result = page.getByRole('region', { name: 'Результаты тестов', exact: true })
  async function edit(value: string) {
    await page.getByRole('textbox', { name: 'Редактор решения' }).focus()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(value)
    await expect(editor).toContainText(value)
  }
  await page.goto('/practice/order-total')
  const original = 'const result = price * quantity + shipping'
  await edit(original)
  await page.getByRole('button', { name: 'Проверить решение' }).click()
  await expect(result.getByText('Все обязательные тесты пройдены')).toBeVisible({ timeout: 15_000 })
  await page.getByRole('link', { name: 'Решить заново' }).click()
  await expect(page.getByRole('heading', { name: 'Повторное решение' })).toBeVisible()
  await expect(editor).toBeVisible()
  await expect(editor).not.toContainText(original)
  await expect(page.getByText(/История попыток ·/)).toHaveCount(0)
  await edit('const result = 0')
  await page.reload()
  await expect(editor).toContainText('const result = 0')
  await page.getByRole('button', { name: 'Проверить решение' }).click()
  await expect(result.getByText('Есть непройденные тесты')).toBeVisible({ timeout: 15_000 })
  await page.getByText('Сравнить результаты', { exact: true }).click()
  await expect(page.getByText('Предыдущая попытка', { exact: true })).toBeVisible()
  await expect(page.getByText('Последнее повторение', { exact: true })).toBeVisible()
  await page.getByText('История попыток · 2').click()
  const history = page.locator('details.practice-history').filter({ has: page.getByText('История попыток · 2', { exact: true }) })
  const archivedCode = history.getByText('Код попытки', { exact: true }).last()
  await archivedCode.click()
  await expect(archivedCode.locator('..').locator('code')).toContainText(original)
  await page.getByRole('link', { name: 'К обычному решению' }).click()
  await expect(editor).toContainText(original)
  for (const width of [1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.goto('/review?tab=history')
  await page.getByText(/История повторной практики/).click()
  await expect(page.getByText('Автопроверка не пройдена', { exact: false })).toBeVisible()
})
