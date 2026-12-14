import { expect, test, type Page } from '@playwright/test'
import { findPracticeTask } from '@/entities/practice/catalog'

const modulePath = '/learn/typescript'
const arraysPath = modulePath + '/arrays-tuples'
const apiPath = modulePath + '/narrowing-api'
const title = 'Безопасная асинхронная загрузка названия'
const checkRoute = '/practice/ts-api-async-catalog'
const staleMessage = 'Результат относится к предыдущей версии черновика.'

function referenceSolution() {
  const task = findPracticeTask('ts-api-async-catalog')
  if (task?.kind !== 'analysis' || !task.solution) throw new Error('В задаче должен быть эталон')
  return task.solution.code
}

async function replaceSolution(page: Page, code: string) {
  await page.getByRole('textbox', { name: 'Редактор решения' }).focus()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(code)
}

const runtimeResult = (page: Page) => page.getByRole('region', { name: 'Проверка выполнения' })

test('новая теория на телефоне проверяет варианты в Worker без Monaco и открывает вопросы интервью', async ({ page }) => {
  const resources: string[] = []
  page.on('request', (request) => resources.push(request.url()))
  await page.setViewportSize({ width: 375, height: 850 })
  await page.goto('/demo?to=' + encodeURIComponent(modulePath + '/literal-const-types'))
  await expect(page.getByRole('heading', { name: 'Литералы и as const', exact: true })).toBeVisible()
  await page.getByText('Сравнить изменяемое поле и точный литерал', { exact: true }).click()
  expect(resources.some((url) => /compiler\.worker/.test(url))).toBe(false)
  await page.getByRole('button', { name: 'Проверить типы примера' }).click()
  const result = page.getByRole('status', { name: 'Результат проверки примера' })
  await expect(result).toContainText('Компилятор обнаружил ошибку типа.')
  await page.getByRole('combobox', { name: 'Вариант примера' }).selectOption('1')
  await page.getByRole('button', { name: 'Проверить типы примера' }).click()
  await expect(result).toContainText('Ошибок типов нет.')
  expect(resources.some((url) => /compiler\.worker/.test(url))).toBe(true)
  expect(resources.some((url) => /monaco|editor\.worker|ts\.worker|code-execution\/runner\.worker/i.test(url))).toBe(false)
  await page.getByRole('button', { name: 'Включить светлую тему' }).click()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await page.goto('/interview?tab=catalog')
  await page.getByLabel('Поиск вопросов').fill('Чем const отличается от as const для объекта')
  await expect(page.getByText('Чем const отличается от as const для объекта?', { exact: true })).toBeVisible()
})

test('новая асинхронная задача работает в Monaco, обновляет счётчик и попадает в очередь повторения', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-01-03T11:00:00Z'))
  await page.goto('/demo?to=' + encodeURIComponent(apiPath))
  await expect(page.getByRole('heading', { name: 'Асинхронная граница HTTP' })).toBeVisible()
  await page.getByRole('link', { name: new RegExp(title + '.*Не начато') }).click()
  await replaceSolution(page, referenceSolution())
  await page.getByRole('button', { name: 'Проверить решение' }).click()
  await expect(page.getByRole('region', { name: 'Диагностика TypeScript' })).toContainText('Проверка типов пройдена')
  await expect(page.getByRole('region', { name: 'Проверка выполнения' })).toContainText('Все обязательные тесты пройдены')
  await page.goto(modulePath)
  await expect(page.getByRole('link', { name: /Типизация HTTP и проверка ответов API.*Практика: 1\/5/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Массивы и кортежи.*Практика: 0\/3/ })).toHaveAttribute('href', arraysPath)
  await page.clock.setFixedTime(new Date('2026-01-18T11:00:00Z'))
  await page.goto('/practice?module=typescript&topic=typescript%2Fnarrowing-api&status=solved&repeat=1')
  const found = page.getByRole('status').filter({ hasText: /^Найдено задач: 1 ·/ })
  await expect(found).toBeVisible()
  const group = page.locator('.practice-topic-group').first()
  await expect(group.getByRole('listitem')).toContainText('Решено')
  await expect(group.getByRole('listitem')).toContainText('К повторению')
  await group.getByRole('link', { name: new RegExp('Повторить.*' + title) }).click()
  await expect(page).toHaveURL(/\/practice\/ts-api-async-catalog\?repeat=2026-01-18$/)
  await expect(page.locator('.monaco-editor .view-lines')).toContainText('Напишите решение здесь')
  await page.goBack()
  await expect(found).toBeVisible()
  await page.goto('/practice/ts-api-async-catalog')
  await expect(page.locator('.monaco-editor .view-lines')).toContainText('function loadCaption')
  await expect(page.getByRole('region', { name: 'Проверка выполнения' })).toContainText('Все обязательные тесты пройдены')
})

for (const mode of ['локальном режиме', 'деморежиме']) {
  test(`результат соответствует последнему проверенному тексту в ${mode}`, async ({ page }) => {
    await page.goto(mode === 'деморежиме' ? '/demo?to=' + encodeURIComponent(checkRoute) : checkRoute)
    const check = page.getByRole('button', { name: 'Проверить решение' })
    const notice = page.getByText(staleMessage, { exact: true })
    await replaceSolution(page, referenceSolution())
    await check.click()
    await expect(runtimeResult(page)).toContainText('Все обязательные тесты пройдены')
    await expect(notice).toHaveCount(0)
    await page.reload()
    await expect(runtimeResult(page)).toContainText('Все обязательные тесты пройдены')
    await expect(notice).toHaveCount(0)

    await replaceSolution(page, referenceSolution().replace('title: value.title', "title: value.title || 'Пусто'"))
    await expect(notice).toBeVisible()
    await expect(runtimeResult(page).getByRole('link', { name: 'Следующий урок' })).toHaveCount(0)
    await page.reload()
    await expect(page.locator('.monaco-editor .view-lines')).toContainText('Пусто')
    await expect(notice).toBeVisible()
    await check.click()
    await expect(runtimeResult(page)).toContainText('5 из 6')
    await expect(notice).toHaveCount(0)
    await replaceSolution(page, referenceSolution())
    await expect(notice).toBeVisible()
    await check.click()
    await expect(runtimeResult(page)).toContainText('Все обязательные тесты пройдены')
    await expect(notice).toHaveCount(0)

    await replaceSolution(page, referenceSolution() + '\n// Временная правка')
    await expect(notice).toBeVisible()
    await replaceSolution(page, referenceSolution())
    await expect(notice).toHaveCount(0)
    await page.reload()
    await expect(runtimeResult(page)).toContainText('Все обязательные тесты пройдены')
    await expect(notice).toHaveCount(0)
  })
}

test('проверка дожидается ранее запущенного форматирования TypeScript', async ({ page }) => {
  const workerRequests: string[] = []
  page.on('request', (request) => { if (/worker/i.test(request.url())) workerRequests.push(request.url()) })
  let releaseWorker = () => {}
  const workerReady = new Promise<void>((resolve) => { releaseWorker = resolve })
  await page.route((url) => /\/ts\.worker[.-]/.test(url.pathname)
    && (url.searchParams.has('worker_file') || url.pathname.startsWith('/assets/')), async (route) => {
    await workerReady
    await route.continue()
  })
  try {
    await page.goto('/demo?to=' + encodeURIComponent(checkRoute))
    await replaceSolution(page, referenceSolution().replaceAll('\n', '\n      '))
    const check = page.getByRole('button', { name: 'Проверить решение' })
    await page.getByRole('button', { name: 'Форматировать файл' }).click()
    await expect(page.getByRole('button', { name: 'Форматируем файл…' }), workerRequests.join('\n')).toBeVisible()
    await expect(check).toBeDisabled()
    releaseWorker()
    await expect(check).toBeEnabled()
    await check.click()
    await expect(runtimeResult(page)).toContainText('Все обязательные тесты пройдены')
    await expect(page.getByText(staleMessage, { exact: true })).toHaveCount(0)
    await page.reload()
    await expect(runtimeResult(page)).toContainText('Все обязательные тесты пройдены')
    await expect(page.getByText(staleMessage, { exact: true })).toHaveCount(0)
  } finally { releaseWorker() }
})
