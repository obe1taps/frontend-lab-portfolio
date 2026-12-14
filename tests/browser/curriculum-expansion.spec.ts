import { expect, test } from '@playwright/test'
import { findPracticeTask } from '@/entities/practice/catalog'

const basics = '/learn/javascript-basics'
const numbers = 'Числа, округление и Math'
const order = '/learn/javascript-advanced/microtask-order'
const persistedKey = 'frontend-lab-progress'
const oldKey = 'javascript-basics/variables'

test('старый прогресс сохраняется, а новые урок и задача доступны гостю из плана и поиска', async ({ page }) => {
  const at = new Date().toISOString()
  await page.addInitScript(({ at, key, legacyLesson }) => {
    if (localStorage.getItem(key)) return
    localStorage.setItem(key, JSON.stringify({
      version: 1,
      state: {
        record: {
          currentLesson: { moduleId: 'javascript-basics', lessonId: 'conditionals' },
          readAt: Object.fromEntries(['variables', 'data-types', 'operators', 'type-conversion', 'conditionals']
            .map((id) => ['javascript-basics/' + id, at])),
          bookmarks: { [legacyLesson]: at },
          attempts: {
            [legacyLesson]: [{ id: 'legacy-quiz-11', submittedAt: at, score: 1, total: 1, incorrectQuestionIds: [], answers: { declaration: [1] } }],
          },
        },
      },
    }))
  }, { at, key: persistedKey, legacyLesson: oldKey })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/demo')
  await expect(page.getByText('Демонстрационный режим. Прогресс хранится в браузере.')).toBeVisible()
  const plan = page.getByRole('region', { name: 'План на сегодня' })
  await expect(plan.getByText(numbers, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Поиск по материалам' }).click()
  const search = page.getByRole('dialog')
  await search.getByRole('searchbox').fill(numbers)
  await search.getByRole('link', { name: new RegExp(numbers) }).click()
  await expect(page).toHaveURL(basics + '/numbers-math')
  await expect(page.getByRole('heading', { name: 'Перед началом' })).toBeVisible()
  await expect(page.getByRole('article').getByRole('link', { name: 'Условные конструкции', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Завершить изучение теории' }).click()
  await page.getByRole('link', { name: /Количество страниц каталога/ }).click()
  await expect(page).toHaveURL('/practice/math-catalog-pages')
  await page.getByRole('textbox', { name: 'Редактор решения' }).focus()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText('const result = Math.ceil(count / size)')
  await page.getByRole('button', { name: 'Проверить решение' }).click()
  const checks = page.getByRole('region', { name: 'Результаты тестов' })
  await expect(checks.getByText('Все обязательные тесты пройдены')).toBeVisible()
  await expect(checks).toContainText('Пройдено 4 из 4')
  await page.reload()
  await expect(checks.getByText('Все обязательные тесты пройдены')).toBeVisible()
  const stored = await page.evaluate(({ key, legacyLesson }) => {
    const record = JSON.parse(localStorage.getItem(key) ?? '{}').state.record
    return { completion: record.readAt[legacyLesson], bookmark: record.bookmarks[legacyLesson],
      attempt: record.attempts[legacyLesson][0].id, current: record.readAt['javascript-basics/numbers-math'] }
  }, { key: persistedKey, legacyLesson: oldKey })
  expect(stored).toMatchObject({ completion: at, bookmark: at, attempt: 'legacy-quiz-11', current: expect.any(String) })
  await page.goto('/progress#knowledge-map')
  await expect(page.getByRole('heading', { name: 'Карта знаний' })).toBeVisible()
  await page.getByText('JavaScript — основы · прочитано 6 из 25', { exact: true }).click()
  await expect(page.getByRole('link', { name: numbers, exact: true })).toBeVisible()
  expect(errors).toEqual([])
})

test('новая углублённая тема работает на телефоне и доступна в каталоге интервью', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/demo?to=' + encodeURIComponent(order))
  await expect(page.getByRole('heading', { name: 'Порядок задач, микрозадач и рендера', exact: true })).toBeVisible()
  for (const width of [375, 768]) {
    await page.setViewportSize({ width, height: 850 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await page.getByRole('button', { name: 'Включить светлую тему' }).click()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  await page.getByRole('button', { name: 'Начать тест' }).click()
  for (let question = 1; question <= 5; question++) {
    await page.locator('#quiz input').first().check()
    await page.getByRole('button', { name: question === 5 ? 'Проверить ответы' : 'Следующий вопрос' }).click()
  }
  await expect(page.getByRole('heading', { name: /Результат: \d из 5/ })).toBeVisible()
  await page.goto('/interview?tab=catalog')
  const prompt = 'Почему реакция Promise может выполниться раньше таймера с задержкой 0?'
  await page.getByLabel('Поиск вопросов').fill(prompt)
  await expect(page.getByText('Найдено вопросов: 1')).toBeVisible()
  await page.getByText(prompt, { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Критерии оценки', exact: true })).toBeVisible()
  await expect(page.getByText(/Считать setTimeout с нулём немедленным/).first()).toBeVisible()
  await expect(page.getByRole('link', { name: 'Связанная теория', exact: true }).first()).toHaveAttribute('href', order)
  expect(errors).toEqual([])
})

test('эталоны ручных DOM-задач выполняются в браузере', async ({ page }) => {
  async function openReference(taskId: string) {
    const task = findPracticeTask(taskId)
    if (task?.kind !== 'analysis' || task.solution?.language !== 'xml') {
      throw new Error('В задаче отсутствует HTML-эталон: ' + taskId)
    }
    await page.setContent(task.solution.code)
  }

  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await openReference('dom-build-notifications')
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('listitem')).toHaveText('<em>Новое</em>')
  await expect(page.locator('#notices em')).toHaveCount(0)

  await openReference('dom-keep-focus')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Обновить' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status')).toHaveText('Обновлено: 1')
  await expect(page.getByRole('button', { name: 'Обновить' })).toBeFocused()

  await page.goto('about:blank')
  await openReference('event-dynamic-row-button')
  await page.getByText('Открыть', { exact: true }).click()
  await expect(page.getByRole('status')).toHaveText('open')

  const trace: string[] = []
  page.on('console', (message) => trace.push(message.text()))
  await page.goto('about:blank')
  await openReference('event-form-route')
  await page.getByRole('button', { name: 'Отправить' }).click()
  expect(trace).toEqual(['capture', 'target', 'bubble true'])
  await expect(page).toHaveURL('about:blank')

  await page.goto('about:blank')
  await openReference('lifecycle-remount-listener')
  await expect(page.getByRole('status')).toHaveText('2')
  await page.getByRole('button', { name: 'Действие' }).click()
  await expect(page.getByRole('status')).toHaveText('2')
  expect(errors).toEqual([])
})
