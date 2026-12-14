import { expect, test, type Page } from '@playwright/test'

const typeResult = (page: Page) => page.getByRole('region', { name: 'Диагностика TypeScript', exact: true })
const typeCheck = (page: Page) => page.getByRole('button', { name: 'Проверить типы' }).click()
const fullCheck = (page: Page) => page.getByRole('button', { name: 'Проверить решение' }).click()
const runtime = (page: Page) => page.getByRole('region', { name: 'Проверка выполнения', exact: true })

async function edit(page: Page, code: string) {
  const lines = page.locator('.monaco-editor .view-lines')
  await lines.click({ position: { x: 8, y: 10 } })
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(code)
}

test('Worker проверяет многофайловый контракт и восстанавливает старый TypeScript-черновик', async ({ page, context }) => {
  test.setTimeout(60_000)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  const legacy = "type Profile = { id: number; name: string; email: string; role: string }; type ProfilePatch = Partial<Pick<Profile, 'name' | 'email'>>"
  await page.goto('/practice/ts-generic-patch')
  await page.evaluate((source) => {
    localStorage.setItem('frontend-lab-practice:v1:local:draft:ts-generic-patch', JSON.stringify({
      saved: { code: source, revision: 'legacy', updatedAt: '2026-11-20T00:00:00.000Z' },
    }))
  }, legacy)
  await page.reload()
  await expect(page.locator('.monaco-editor .view-lines')).toContainText('type ProfilePatch')
  expect(requests.some((url) => /compiler\.worker/.test(url))).toBe(false)
  await expect(page.getByRole('button', { name: 'Запустить пример' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Проверить решение' })).toHaveCount(0)
  await typeCheck(page)
  await expect(typeResult(page).getByText('Проверка типов пройдена')).toBeVisible({ timeout: 15_000 })
  expect(requests.some((url) => /compiler\.worker/.test(url))).toBe(true)
  expect(requests.some((url) => /code-execution\/runner\.worker/.test(url))).toBe(false)
  await edit(page, "import type { Profile } from './profile'; type ProfilePatch = Partial<Pick<Profile, 'name' | 'email'>>")
  await page.keyboard.press('ControlOrMeta+Home')
  for (let position = 0; position < 16; position++) await page.keyboard.press('ArrowRight')
  await page.keyboard.press('F12')
  await expect(page.getByRole('button', { name: 'profile.ts' })).toHaveAttribute('aria-pressed', 'true', { timeout: 8_000 })
  await edit(page, 'export interface Profile { id: number; name: string; email: string; role: string }')
  await typeCheck(page)
  await expect(page.getByText('История попыток · 2')).toBeVisible({ timeout: 15_000 })
  await page.getByRole('button', { name: 'Разобрать с ChatGPT' }).click()
  const prompt = await page.evaluate(() => navigator.clipboard.readText())
  expect(prompt).toContain('Файл solution.ts')
  expect(prompt).toContain('Файл profile.ts')
  expect(prompt).toContain('Проверка типов пройдена.')
  await page.getByRole('radio', { name: 'Собеседование' }).check()
  await expect(page.getByRole('link', { name: 'Связанная теория' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Показать решение и разбор' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Проверить типы' })).toBeEnabled()
  await page.reload()
  await expect(typeResult(page).getByText('Проверка типов пройдена')).toBeVisible()
  await page.getByRole('button', { name: 'profile.ts' }).click()
  await expect(page.locator('.monaco-editor .view-lines')).toContainText('export interface Profile')
})

test('комбинированная задача различает ошибки компиляции, типов и результата QuickJS', async ({ page, browser }) => {
  test.setTimeout(65_000)
  const issues: string[] = []
  const requests: string[] = []
  page.on('pageerror', (error) => issues.push(error.message))
  page.on('request', (request) => requests.push(request.url()))
  await page.goto('/practice/ts-base-price')
  await edit(page, "function total(price: number, qty: number): number { return 'ошибка' }")
  await fullCheck(page)
  await expect(typeResult(page).getByText('TS2322')).toBeVisible({ timeout: 15_000 })
  await expect(typeResult(page).getByText(/solution\.ts:1:/)).toBeVisible()
  await expect(runtime(page).getByText('Выполнение остановлено до исправления типов.')).toBeVisible()
  expect(requests.some((url) => /code-execution\/runner\.worker/.test(url))).toBe(false)

  await edit(page, 'function total(price: number, qty: number): number { return 0 }')
  await fullCheck(page)
  await expect(typeResult(page).getByText('Проверка типов пройдена')).toBeVisible({ timeout: 15_000 })
  await expect(runtime(page).getByText('Есть непройденные тесты')).toBeVisible()

  const solution = 'function total(price: number, qty: number): number { console.log("Проверка"); return price * qty }'
  await edit(page, solution)
  await typeCheck(page)
  await expect(runtime(page).getByText('Тесты выполнения ещё не запускались.')).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText('Решено 0 из 3')).toBeVisible()
  await page.getByRole('button', { name: 'Запустить пример' }).click()
  await expect(page.locator('.practice-console')).toContainText('Проверка', { timeout: 15_000 })
  await expect(page.getByText('Результат запуска')).toContainText('37.5')
  await fullCheck(page)
  await expect(runtime(page).getByText('Все обязательные тесты пройдены')).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText('Решено 1 из 3')).toBeVisible()
  await runtime(page).getByRole('link', { name: 'Следующее задание' }).click()
  await expect(page).toHaveURL(/ts-base-status$/)
  await page.getByRole('link', { name: 'Предыдущее задание' }).click()
  await expect(page).toHaveURL(/ts-base-price$/)
  await expect(runtime(page).getByText('Все обязательные тесты пройдены')).toBeVisible()
  await page.getByRole('button', { name: 'Включить светлую тему' }).click()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  for (const width of [1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await expect(page.locator('.monaco-editor')).toBeVisible()
  }

  const phone = await browser.newContext({
    viewport: { width: 375, height: 800 }, isMobile: true, hasTouch: true, storageState: await page.context().storageState(),
  })
  try {
    const mobile = await phone.newPage()
    const lazyRequests: string[] = []
    mobile.on('request', (event) => {
      if (/monaco|compiler\.worker|ts\.worker|runner\.worker/.test(event.url())) lazyRequests.push(event.url())
    })
    await mobile.goto(page.url())
    await expect(mobile.getByRole('heading', { name: 'solution.ts' })).toBeVisible()
    await expect(typeResult(mobile).getByText('Проверка типов пройдена')).toBeVisible()
    await expect(runtime(mobile).getByText('Все обязательные тесты пройдены')).toBeVisible()
    await expect(mobile.getByText('История попыток · 4')).toBeVisible()
    for (const width of [375, 768]) {
      await mobile.setViewportSize({ width, height: 850 })
      await expect.poll(() => mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
    await expect(mobile.locator('.monaco-editor')).toHaveCount(0)
    expect(lazyRequests).toEqual([])
  } finally {
    await phone.close()
  }
  expect(issues).toEqual([])
})
