import { expect, test, type Page } from '@playwright/test'

const typePanel = (page: Page) => page.getByRole('region', { name: 'Диагностика TypeScript', exact: true })
const runtimePanel = (page: Page) => page.getByRole('region', { name: 'Проверка выполнения', exact: true })
const editor = (page: Page) => page.locator('.monaco-editor .view-lines')
const check = (page: Page) => page.getByRole('button', { name: 'Проверить решение' }).click()
const preview = (page: Page) => page.frameLocator('iframe[title="Результат рендеринга React"]')

async function edit(page: Page, code: string) {
  await page.getByRole('textbox', { name: 'Редактор решения' }).focus({ timeout: 8_000 })
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(code)
  await expect(editor(page)).toContainText(code, { timeout: 8_000 })
}

test('React проверяет многофайловое решение, рендерит HTML и восстанавливает попытку после перехода', async ({ page, context }) => {
  test.setTimeout(65_000)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  await page.goto('/practice/react-ui-shell')
  await page.getByRole('button', { name: 'Component.tsx' }).click()
  await edit(page, 'import type { ReactNode } from "react"; export function Panel({title,children}: {title:string;children:ReactNode}) { return <section><h2>{title}</h2>{children}</section> }')
  await check(page)
  await expect(typePanel(page).getByText('Проверка типов пройдена')).toBeVisible({ timeout: 18_000 })
  await expect(runtimePanel(page).getByText('Все обязательные тесты пройдены')).toBeVisible()
  await expect(preview(page).getByRole('heading', { name: 'Поиск' })).toBeVisible()
  await expect(page.getByTitle('Результат рендеринга React')).toHaveAttribute('sandbox', 'allow-same-origin')
  await page.getByRole('button', { name: 'Разобрать с ChatGPT' }).click()
  const prompt = await page.evaluate(() => navigator.clipboard.readText())
  expect(prompt).toContain('Файл App.tsx')
  expect(prompt).toContain('Файл Component.tsx')
  expect(prompt).toContain('Отображается переданная вложенная разметка')
  await page.getByRole('radio', { name: 'Собеседование' }).check()
  await expect(page.getByRole('button', { name: 'Показать решение и разбор' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Связанная теория' })).toHaveCount(0)
  await runtimePanel(page).getByRole('link', { name: 'Следующее задание' }).click()
  await expect(page).toHaveURL(/react-ui-prop-owner$/)
  await page.getByRole('link', { name: 'Предыдущее задание' }).click()
  await expect(page).toHaveURL(/react-ui-shell$/)
  await expect(typePanel(page).getByText('Проверка типов пройдена')).toBeVisible()
  await page.getByRole('button', { name: 'Component.tsx' }).click()
  await expect(editor(page)).toContainText('>{children}</section>')
  expect(pageErrors).toEqual([])
})

test('React на desktop и mobile открывает черновик и загружает Workers на телефоне только по действию', async ({ page, browser }) => {
  test.setTimeout(65_000)
  await page.goto('/practice/react-ui-heading')
  await edit(page, 'function CourseHeading({title}: {title:string}) { return <><h1>{title}</h1><img src="https://example.invalid/blocked.png" alt="Пустой ресурс"/></> } const page = <CourseHeading title="CSS"/>')
  await page.getByRole('button', { name: 'Запустить пример' }).click()
  await expect(preview(page).getByRole('heading', { name: 'CSS' })).toBeVisible({ timeout: 18_000 })
  await expect(preview(page).getByRole('img', { name: 'Пустой ресурс' })).not.toHaveAttribute('src', /./)
  await expect(page.getByText('Предпросмотр отключил внешние ресурсы', { exact: false })).toBeVisible()

  for (const theme of ['dark', 'light']) {
    if (theme === 'light') await page.getByRole('button', { name: 'Включить светлую тему' }).click()
    await expect(page.locator('html')).toHaveCSS('color-scheme', theme)
    for (const width of [1024, 1440]) {
      await page.setViewportSize({ width, height: 850 })
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await expect(editor(page)).toBeVisible()
    }
  }
  const phone = await browser.newContext({
    viewport: { width: 375, height: 800 }, isMobile: true, hasTouch: true, storageState: await page.context().storageState(),
  })
  try {
    const mobile = await phone.newPage()
    const requests: string[] = []
    mobile.on('request', (request) => requests.push(request.url()))
    await mobile.goto(page.url())
    await expect(mobile.getByRole('heading', { name: 'App.tsx' })).toBeVisible()
    await expect(mobile.locator('.monaco-editor')).toHaveCount(0)
    expect(requests.some((url) => /compiler\.worker|react-dom-server|playground-runtime|monaco/i.test(url))).toBe(false)
    await mobile.getByRole('button', { name: 'Показать статический предпросмотр' }).click()
    await expect(preview(mobile).getByRole('heading', { name: 'CSS' })).toBeVisible({ timeout: 18_000 })
    await expect(mobile.locator('.monaco-editor')).toHaveCount(0)
    expect(requests.some((url) => /compiler\.worker/.test(url))).toBe(true)
    expect(requests.some((url) => url.includes('example.invalid'))).toBe(false)
    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') await mobile.getByRole('button', { name: 'Включить тёмную тему' }).click()
      await expect(mobile.locator('html')).toHaveCSS('color-scheme', theme)
      for (const width of [375, 768]) {
        await mobile.setViewportSize({ width, height: 850 })
        await expect.poll(() => mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
        await expect(mobile.getByRole('heading', { name: 'Статический предпросмотр React' })).toBeVisible()
      }
    }
  } finally {
    await phone.close()
  }
})

test('Redux Toolkit запускает Store, сохраняет результаты и отделяет ручной критерий React', async ({ page }) => {
  test.setTimeout(65_000)
  await page.goto('/practice/rtk-configure-tree')
  await edit(page, 'import { configureStore } from "@reduxjs/toolkit"; import { cart, ui } from "./slice"; const store = configureStore({ reducer: { cart: cart.reducer, ui: ui.reducer } }); store.dispatch(cart.actions.add()); const count = store.getState().cart.count;')
  await check(page)
  await expect(runtimePanel(page).getByText('Все обязательные тесты пройдены')).toBeVisible({ timeout: 18_000 })
  await expect(runtimePanel(page).getByText('Последовательность действий не меняет ui и предыдущий снимок', { exact: false })).toBeVisible()
  await page.reload()
  await expect(typePanel(page).getByText('Проверка типов пройдена')).toBeVisible()
  await expect(page.getByText('История попыток · 1')).toBeVisible()
  await page.goto('/practice/react-list-course')
  await edit(page, 'const Topics = ({ topics }: { topics: {id:string;title:string}[] }) => <ul>{topics.map((t) => <li key={t.id}>{t.title}</li>)}</ul>')
  await check(page)
  await expect(runtimePanel(page).getByText('Автоматические тесты пройдены')).toBeVisible({ timeout: 18_000 })
  await expect(page.getByText('Решено 0 из 3')).toBeVisible()
  await page.getByRole('checkbox', { name: 'Ключ элемента зависит от id записи и сохраняется при изменении порядка.' }).check()
  await page.getByRole('button', { name: 'Подтвердить ручную проверку' }).click()
  await expect(page.getByText('Решено 1 из 3')).toBeVisible()
})

test('React возвращает тайм-аут, допускает ручную остановку и повторный запуск', async ({ page }) => {
  test.setTimeout(60_000)
  await page.addInitScript(() => {
    const NativeWorker = window.Worker
    window.Worker = class extends NativeWorker {
      private paused = false

      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options)
        this.paused = options?.name === 'frontend-lab-typescript' && sessionStorage.getItem('pause-compiler') === 'yes'
        if (this.paused) sessionStorage.removeItem('pause-compiler')
      }

      postMessage(message: unknown, options?: StructuredSerializeOptions | Transferable[]) {
        if (this.paused) return
        if (Array.isArray(options)) super.postMessage(message, options)
        else super.postMessage(message, options)
      }

      terminate() {
        if (this.paused) sessionStorage.setItem('compiler-terminated', 'yes')
        super.terminate()
      }
    }
  })
  await page.goto('/practice/react-ui-heading')
  await edit(page, 'function CourseHeading({title}: {title:string}) { while (true) {} return <h1>{title}</h1> } const page = <CourseHeading title="CSS"/>;')
  await page.getByRole('button', { name: 'Запустить пример' }).click()
  await expect(page.getByText('Превышен лимит времени', { exact: true })).toBeVisible({ timeout: 18_000 })
  await page.evaluate(() => sessionStorage.setItem('pause-compiler', 'yes'))
  await page.getByRole('button', { name: 'Перезапустить пример' }).click()
  await page.getByRole('button', { name: 'Остановить', exact: true }).click()
  await expect(page.getByText('Запуск остановлен.')).toBeVisible()
  expect(await page.evaluate(() => sessionStorage.getItem('compiler-terminated'))).toBe('yes')
  await expect(page.getByRole('button', { name: 'Перезапустить пример' })).toBeEnabled()
  await edit(page, 'function CourseHeading({title}: {title:string}) { return <h1>{title}</h1> } const page = <CourseHeading title="CSS"/>;')
  await page.getByRole('button', { name: /^(Запустить|Перезапустить) пример$/ }).click({ timeout: 8_000 })
  await expect(preview(page).getByRole('heading', { name: 'CSS' })).toBeVisible({ timeout: 18_000 })
})
