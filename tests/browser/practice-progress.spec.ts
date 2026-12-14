import { expect, test, type Page } from '@playwright/test'
import { findPracticeTask } from '@/entities/practice/catalog'
import { automaticCaseCount } from '@/entities/practice/execution'

const modulePath = '/learn/javascript-basics'
const variables = 'Переменные: let, const и var'
const numbers = 'Числа, округление и Math'
const prefix = 'frontend-lab-practice:v1:local:'

async function seedPractice(page: Page) {
  const at = '2026-01-01T10:00:00Z'
  const history = [
    { id: 'legacy-solved', taskId: 'profile-name', passed: true, at },
    { id: 'legacy-later-failure', taskId: 'profile-name', passed: false, at: '2026-01-02T10:00:00Z' },
    { id: 'legacy-failed', taskId: 'rename-draft', passed: false, at },
    { id: 'legacy-solved-2', taskId: 'inventory-snapshot', passed: true, at },
  ].map(({ id, taskId, passed, at }) => ({ id, taskId, mode: 'auto', at,
    results: Array.from({ length: automaticCaseCount(findPracticeTask(taskId)!) }, () => ({ passed, mutated: false })),
  }))
  await page.addInitScript(({ prefix, history, at }) => {
    if (localStorage.getItem('practice-progress-fixture')) return
    for (const attempt of history) localStorage.setItem(prefix + 'attempt:' + attempt.id, JSON.stringify({ attempt, pending: false }))
    localStorage.setItem(prefix + 'draft:cart-counter', JSON.stringify({ saved: { code: 'const result = 5', revision: 'legacy', updatedAt: at } }))
    localStorage.setItem('practice-progress-fixture', '1')
  }, { prefix, history, at })
}

test('программа показывает отдельные счётчики и состояния задач, раскрытие работает с клавиатуры', async ({ page }) => {
  await seedPractice(page)
  await page.goto(modulePath)
  const heading = page.getByRole('region', { name: 'Темы модуля' })
  await expect(heading.getByText('Прочитано 0 из 25')).toBeVisible()
  await expect(heading.locator('.queue-heading').getByText(/^Практика: 2\//)).toBeVisible()
  const lesson = heading.getByRole('link', { name: /Переменные.*Практика: 2\/5/ })
  await expect(lesson).toHaveAttribute('href', modulePath + '/variables')
  const toggle = heading.getByRole('button', { name: `Задания урока «${variables}»` })
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await toggle.focus()
  await page.keyboard.press('Enter')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('link', { name: /Имя для профиля.*Решено.*К повторению/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Счётчик корзины.*В процессе/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Переименование черновика.*В процессе.*К повторению/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Подпись за пределами блока.*Не начато/ })).toBeVisible()
  await expect(page).toHaveURL(new RegExp(modulePath + '$'))
  await page.reload()
  await expect(lesson).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await toggle.click()
  await page.getByRole('link', { name: /Имя для профиля.*Решено/ }).click()
  await expect(page).toHaveURL(/\/practice\/profile-name$/)
})

test('каталог группирует темы и сохраняет комбинированные фильтры при возврате из задачи', async ({ page }) => {
  await seedPractice(page)
  await page.goto('/practice')
  const groups = page.locator('.practice-topic-group')
  const quick = page.getByRole('group', { name: 'Быстрые фильтры практики' })
  await expect(groups).toHaveCount(12)
  await expect(groups.first().locator('summary')).toContainText(variables)
  await expect(groups.first()).toHaveJSProperty('open', false)
  await expect(quick.getByRole('button', { name: '2 Решено' })).toBeVisible()
  await expect(quick.getByRole('button', { name: '2 В процессе' })).toBeVisible()
  await expect(quick.getByRole('button', { name: '3 К повторению' })).toBeVisible()
  await quick.getByRole('button', { name: '2 Решено' }).click()
  await page.getByRole('combobox', { name: 'Модуль', exact: true }).selectOption('javascript-basics')
  const topic = page.getByRole('combobox', { name: 'Тема', exact: true })
  await expect(topic.getByRole('option', { name: 'Основы CSS Grid' })).toHaveCount(0)
  await topic.selectOption('javascript-basics/variables')
  await page.getByText('Фильтры', { exact: true }).click()
  await page.getByRole('combobox', { name: 'Повторение', exact: true }).selectOption('1')
  await page.getByRole('combobox', { name: 'Сложность', exact: true }).selectOption('beginner')
  await page.getByRole('combobox', { name: 'Тип проверки', exact: true }).selectOption('javascript')
  await expect.poll(() => Object.fromEntries(new URL(page.url()).searchParams)).toMatchObject({
    module: 'javascript-basics', topic: 'javascript-basics/variables', status: 'solved', repeat: '1', difficulty: 'beginner', check: 'javascript',
  })
  await expect(groups).toHaveCount(1)
  if (!await groups.first().getByRole('link', { name: 'Имя для профиля', exact: true }).isVisible()) {
    await groups.first().locator('summary').click()
  }
  await expect(groups.first()).toContainText('Практика: 2/5')
  await expect(groups.first()).toContainText('По фильтрам показано 1 из 5')
  const search = new URL(page.url()).search
  await page.getByRole('link', { name: 'Имя для профиля', exact: true }).click()
  await expect(page).toHaveURL(/\/practice\/profile-name$/)
  await page.getByRole('navigation', { name: 'Хлебные крошки' }).getByRole('link', { name: 'Практика', exact: true }).click()
  expect(new URL(page.url()).search).toBe(search)
  await expect(page.getByRole('status').filter({ hasText: 'Найдено задач: 1' })).toBeVisible()
  await page.getByRole('link', { name: 'Повторить «Имя для профиля»' }).click()
  await expect(page).toHaveURL(/\/practice\/profile-name\?repeat=\d{4}-\d{2}-\d{2}$/)
  await page.goBack()
  expect(new URL(page.url()).search).toBe(search)
  await page.getByRole('button', { name: 'Сбросить фильтры' }).click()
  await expect(groups).toHaveCount(12)
})

test('после решения обновляется прогресс урока и сохраняется на телефоне после перезагрузки', async ({ page }) => {
  await page.goto('/demo?to=' + encodeURIComponent('/practice?module=javascript-basics&topic=javascript-basics%2Fnumbers-math&view=all'))
  const tasks = page.getByRole('list', { name: 'Задачи' })
  const pages = tasks.getByRole('link', { name: 'Количество страниц каталога', exact: true })
  await expect(pages).toBeVisible()
  await pages.click()
  await page.getByRole('textbox', { name: 'Редактор решения' }).focus()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText('const result = Math.ceil(count / size)')
  await page.getByRole('button', { name: 'Проверить решение' }).click()
  await expect(page.getByRole('region', { name: 'Результаты тестов' })).toContainText('Пройдено 4 из 4')
  await page.getByRole('navigation', { name: 'Хлебные крошки' }).getByRole('link', { name: 'Практика', exact: true }).click()
  await expect(tasks.getByRole('listitem').filter({ hasText: 'Количество страниц каталога' })).toContainText('Решено')
  await page.goto(modulePath)
  await expect(page.getByRole('link', { name: /Числа, округление и Math.*Практика: 1\/3/ })).toBeVisible()
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await page.setViewportSize({ width: 375, height: 850 })
  await page.getByRole('button', { name: 'Включить светлую тему' }).click()
  await page.reload()
  await expect(page.getByRole('link', { name: /Числа, округление и Math.*Практика: 1\/3/ })).toBeVisible()
  await page.getByRole('button', { name: `Задания урока «${numbers}»` }).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await expect(page.getByRole('link', { name: /Количество страниц каталога.*Решено/ })).toBeVisible()
  await page.goto('/practice?module=javascript-basics&topic=javascript-basics%2Fnumbers-math&view=all')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await expect(page.getByRole('button', { name: '1 Решено' })).toBeVisible()
  await expect(pages).toHaveCSS('color', 'rgb(24, 33, 51)')
  await page.getByRole('button', { name: 'Включить тёмную тему' }).click()
  await expect(pages).toHaveCSS('color', 'rgb(237, 241, 249)')
  await page.getByRole('button', { name: 'Включить светлую тему' }).click()
  await expect(pages).toHaveCSS('color', 'rgb(24, 33, 51)')
})
