import { expect, test } from '@playwright/test'
import { markupExpansionFixtures } from './markup-expansion-fixtures'

test('новые автопроверки принимают альтернативы и отклоняют ошибочные решения', async ({ page }) => {
  await page.goto('/')
  const result = await page.evaluate(async (fixtures) => {
    const catalogUrl = '/src/entities/practice/playground-catalog.ts'
    const htmlUrl = '/src/entities/practice/playground-html-expansion.ts'
    const cssUrl = '/src/entities/practice/playground-css-expansion.ts'
    const checksUrl = '/src/entities/practice/playground-checks.ts'
    const filesUrl = '/src/entities/practice/playground-files.ts'
    const [{ getPlaygroundTask }, { htmlExpansionChecks }, { cssExpansionChecks }, { runPlaygroundChecks }, { playgroundSource }] =
      await Promise.all([import(catalogUrl), import(htmlUrl), import(cssUrl), import(checksUrl), import(filesUrl)])
    const registered = { ...htmlExpansionChecks, ...cssExpansionChecks }
    const automatic = Object.keys(registered).filter((id) => getPlaygroundTask(id).checks.length).sort()
    const failures: { id: string; results: readonly string[] }[] = []
    for (const [id, [alternative, incorrect]] of Object.entries(fixtures)) {
      const task = getPlaygroundTask(id)
      const file = task.starter['styles.css'] === undefined ? 'index.html' : 'styles.css'
      const run = (code: string) => runPlaygroundChecks(task.checks,
        playgroundSource({ ...task.starter, [file]: code }, task.fixture), new AbortController().signal)
      const accepted = await run(alternative)
      const rejected = await run(incorrect)
      const errors = accepted.flatMap((check: { passed: boolean; actual: string }, index: number) =>
        check.passed ? [] : [task.checks[index].label + ' · ' + check.actual])
      if (rejected.every((check: { passed: boolean }) => check.passed)) errors.push('Некорректное решение принято')
      if (errors.length) failures.push({ id, results: errors })
    }
    return { automatic, failures, frames: document.querySelectorAll('iframe[title="Проверка предпросмотра"]').length }
  }, markupExpansionFixtures)
  expect(result.automatic).toEqual(Object.keys(markupExpansionFixtures).sort())
  expect(result.failures).toEqual([])
  expect(result.frames).toBe(0)
})

test('визуальный пример меняет ширину без горизонтального переполнения урока', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const path = '/learn/css/responsive-layout'
  await page.goto('/demo?to=' + encodeURIComponent(path))
  await expect(page.getByRole('heading', { name: 'Адаптивная вёрстка и Media Queries', exact: true })).toBeVisible()
  await expect(page.getByRole('article').getByRole('link', { name: 'Основы CSS Grid', exact: true }).first()).toBeVisible()
  const title = 'Переключить ширину адаптивной панели'
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.getByText(title, { exact: true }).click()
  const preview = page.frameLocator('iframe[title="Результат HTML и CSS"]')
  const widths = page.getByLabel('Ширина предпросмотра')
  await widths.selectOption('375')
  await expect(preview.locator('.settings')).toHaveCSS('grid-template-columns', /^\d+(?:\.\d+)?px$/)
  await widths.selectOption('960')
  await expect.poll(async () => (await preview.locator('.settings').evaluate((section) =>
    getComputedStyle(section).gridTemplateColumns)).split(' ').length).toBe(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByRole('button', { name: 'Включить светлую тему' }).click()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  await page.getByText(title, { exact: true }).click()
  await expect(page.locator('iframe')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('гостевая автопроверка CSS сохраняется и новый вопрос HTML открывается в интервью', async ({ page }) => {
  await page.goto('/demo?to=' + encodeURIComponent('/practice/css-responsive-settings'))
  await expect(page.getByRole('heading', { name: 'Раскладка настроек', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Подсказка' }).click()
  await expect(page.getByText('Проверьте 699 и 700px.', { exact: true })).toBeVisible()
  await page.getByRole('textbox', { name: 'Редактор решения' }).focus()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(markupExpansionFixtures['css-responsive-settings']![0])
  await page.getByRole('button', { name: 'Проверить решение' }).click()
  const results = page.getByRole('region', { name: 'Результаты тестов' })
  await expect(results).toContainText('Пройдено 5 из 5')
  await page.reload()
  await expect(results).toContainText('Пройдено 5 из 5')
  await page.goto('/interview?tab=catalog')
  const id = 'Как передать ошибку, сохранив доступное имя поля?'
  await page.getByLabel('Поиск вопросов').fill(id)
  await expect(page.getByText('Найдено вопросов: 1')).toBeVisible()
  await page.getByText(id, { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Критерии оценки' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Связанная теория', exact: true }).first())
    .toHaveAttribute('href', '/learn/html/accessible-names')
})
