import { expect, test, type Page } from '@playwright/test'

async function edit(page: Page, source: string) {
  await page.locator('.monaco-editor .view-lines').click({ position: { x: 8, y: 10 } })
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(source)
}

const preview = (page: Page) => page.frameLocator('iframe[title="Результат HTML и CSS"]')
const results = (page: Page) => page.getByRole('region', { name: 'Результаты тестов', exact: true })
const check = (page: Page) => page.getByRole('button', { name: 'Проверить решение' }).click()

test('эталоны HTML и CSS и правила на разных ширинах работают в Chrome', async ({ page }) => {
  await page.goto('/')
  const outcome = await page.evaluate(async () => {
    const catalogUrl = '/src/entities/practice/catalog.ts'
    const specsUrl = '/src/entities/practice/playground-catalog.ts'
    const runnerUrl = '/src/entities/practice/playground-checks.ts'
    const filesUrl = '/src/entities/practice/playground-files.ts'
    const [{ findPracticeTask }, { getPlaygroundTask, playgroundTaskIds }, { runPlaygroundChecks }, { playgroundSource }] =
      await Promise.all([import(catalogUrl), import(specsUrl), import(runnerUrl), import(filesUrl)])
    const failures = []
    let checked = 0
    let cases = 0
    for (const id of playgroundTaskIds as string[]) {
      const spec = getPlaygroundTask(id)
      if (!spec.checks.length) continue
      const task = findPracticeTask(id)
      const file = task.solution.language === 'css' ? 'styles.css' : 'index.html'
      const source = playgroundSource({ ...spec.starter, [file]: task.solution.code }, spec.fixture)
      const results = await runPlaygroundChecks(spec.checks, source, new AbortController().signal)
      checked++
      cases += results.length
      const rejected = results.flatMap((result: { passed: boolean; actual: string }, index: number) =>
        result.passed ? [] : [{ check: spec.checks[index].label, actual: result.actual }])
      if (rejected.length) failures.push({ id, rejected })
    }
    return { checked, cases, failures, leakedFrames: document.querySelectorAll('iframe[title="Проверка предпросмотра"]').length }
  })
  expect(outcome.failures).toEqual([])
  expect(outcome.checked).toBe(69)
  expect(outcome.cases).toBeGreaterThan(outcome.checked)
  expect(outcome.leakedFrames).toBe(0)
})

test('предпросмотр изолирует стили, исполнение, навигацию и сеть', async ({ page }) => {
  const network: string[] = []
  await page.route('**/playground-canary*', (route) => {
    network.push(route.request().url())
    return route.fulfill({ body: 'Unexpected request reached the network' })
  })
  await page.goto('/practice/html-semantic-actions')
  const heading = page.getByRole('heading', { name: 'Переход и действие' })
  const pageColor = await heading.evaluate((element) => getComputedStyle(element).color)
  await edit(page, [
    '<style>@import "/playground-canary.css"; body { color: rgb(22, 44, 66); background: url("/playground-canary.png") }</style>',
    '<script>document.body.dataset.ran = "yes"</script>',
    '<img src="/playground-canary.png" alt="Пример" onload="document.body.dataset.ran = 1">',
    '<iframe src="/playground-canary-frame"></iframe>',
    '<a href="/playground-canary-nav" target="_blank">Каталог</a><button type="button">Сохранить</button>',
  ].join('\n'))
  const canvas = preview(page)
  await expect(canvas.getByRole('button', { name: 'Сохранить' })).toBeVisible()
  await expect(canvas.locator('body')).toHaveCSS('color', 'rgb(22, 44, 66)')
  expect(await canvas.locator('body').getAttribute('data-ran')).toBeNull()
  await expect(canvas.locator('script,iframe,[onload]')).toHaveCount(0)
  await expect(heading).toHaveCSS('color', pageColor)
  await canvas.getByRole('link', { name: 'Каталог' }).click()
  await expect(page).toHaveURL(/html-semantic-actions$/)
  expect(page.context().pages()).toHaveLength(1)
  await expect(page.getByText('Ошибка среды выполнения')).toBeVisible()
  expect(network).toEqual([])
  await page.evaluate(() => window.postMessage({ type: 'practice-result', passed: true }, '*'))
  await expect(results(page)).toHaveCount(0)
})

test('формы принимают альтернативную подпись, сохраняют попытки и дают продолжить урок', async ({ page }) => {
  await page.goto('/practice/html-form-order-count')
  await edit(page, '<label>Количество<input name="quantity" type="text"></label>')
  await check(page)
  await expect(results(page).getByText('Есть непройденные тесты')).toBeVisible()
  await expect(results(page).getByText('Тип и ограничения поля')).toBeVisible()
  const valid = '<label>Сколько упаковок <input required name="quantity" type="number" min="1" max="8"></label>'
  await edit(page, valid)
  await expect(preview(page).getByRole('spinbutton', { name: 'Сколько упаковок' })).toBeVisible()
  await check(page)
  await expect(results(page).getByText('Все обязательные тесты пройдены')).toBeVisible()
  await expect(page.getByText('История попыток · 2')).toBeVisible()
  await results(page).getByRole('link', { name: 'Следующее задание' }).click()
  await expect(page).toHaveURL(/html-form-delivery$/)
  await page.getByRole('link', { name: 'Предыдущее задание' }).click()
  await expect(preview(page).getByRole('spinbutton')).toBeVisible()
  await expect(results(page).getByText('Все обязательные тесты пройдены')).toBeVisible()
})

test('CSS измеряется на разных ширинах, обе темы и мобильный вид сохраняют рабочую область', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  await page.goto('/practice/css-grid-mobile-first')
  const editorBox = await page.getByRole('region', { name: 'Рабочая область' }).boundingBox()
  const previewBox = await page.getByRole('region', { name: 'Предпросмотр' }).boundingBox()
  expect(editorBox && previewBox && editorBox.x + editorBox.width <= previewBox.x).toBe(true)
  await edit(page, '.panel { display: grid } @media (min-width: 48rem) { .panel { grid-template-columns: repeat(2, minmax(0, 1fr)) } }')
  await check(page)
  await expect(results(page).getByText('Все обязательные тесты пройдены')).toBeVisible()
  for (const [name, width] of [['Mobile', 375], ['Tablet', 768], ['Desktop', 960]] as const) {
    await page.getByRole('combobox', { name: 'Ширина предпросмотра' }).selectOption(String(width))
    await expect(page.locator('iframe[title="Результат HTML и CSS"]')).toHaveCSS('width', `${width}px`)
    await expect.poll(() => preview(page).locator('.panel').evaluate((element) =>
      element.children[0]?.getBoundingClientRect().top === element.children[1]?.getBoundingClientRect().top), { message: name })
      .toBe(width >= 768)
  }
  await page.getByRole('button', { name: 'Включить светлую тему' }).click()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (width < 900) {
      await expect(page.locator('.monaco-editor')).toHaveCount(0)
      await expect(page.getByRole('heading', { name: 'styles.css' })).toBeVisible()
      await expect(results(page).getByText('Все обязательные тесты пройдены')).toBeVisible()
    } else await expect(page.locator('.monaco-editor')).toBeVisible()
  }
  expect(pageErrors).toEqual([])
})

test('два файла хранятся вместе, редактор сохраняет undo и режим собеседования', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/practice/css-bem-panel')
  await edit(page, '<article class="panel panel--active"><h2 class="panel__title">Панель</h2></article>')
  const cssFile = page.getByRole('button', { name: 'styles.css' })
  const htmlFile = page.getByRole('button', { name: 'index.html' })
  await cssFile.click()
  await edit(page, '.panel{color:red}')
  await page.getByRole('button', { name: 'Форматировать файл' }).click()
  await expect(page.locator('.monaco-editor .view-lines')).toContainText(/color:\s+red/)
  await expect(preview(page).getByRole('heading', { name: 'Панель' })).toHaveCSS('color', 'rgb(255, 0, 0)')
  await htmlFile.click()
  await cssFile.click()
  await page.locator('.monaco-editor .view-lines').click({ position: { x: 8, y: 10 } })
  await page.keyboard.press('ControlOrMeta+z')
  await expect(page.locator('.monaco-editor .view-lines')).toContainText('.panel{color:red}')
  await page.getByRole('button', { name: 'Разобрать с ChatGPT' }).click()
  const prompt = await page.evaluate(() => navigator.clipboard.readText())
  expect(prompt).toContain('Файл index.html')
  expect(prompt).toContain('Файл styles.css')
  await page.getByRole('radio', { name: 'Собеседование' }).check()
  await expect(page.getByRole('button', { name: 'Показать решение и разбор' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Обновить предпросмотр' })).toBeEnabled()
  await page.reload()
  await expect(preview(page).getByRole('heading', { name: 'Панель' })).toHaveCSS('color', 'rgb(255, 0, 0)')
  await page.setViewportSize({ width: 375, height: 850 })
  await expect(page.locator('.monaco-editor')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'index.html' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'styles.css' })).toBeVisible()
})

test('ручной критерий относится к проверенной ревизии, а на телефоне Monaco не запрашивается', async ({ page, browser }) => {
  await page.goto('/practice/html-semantic-disclosure')
  const manual = page.getByRole('checkbox', { name: /клавишей Tab/ })
  const confirm = page.getByRole('button', { name: 'Подтвердить ручную проверку' })
  const working = '<details><summary>Справка</summary><p>Описание задачи</p></details>'
  await edit(page, working)
  await preview(page).locator('summary').press('Enter')
  await expect(preview(page).locator('details')).toHaveAttribute('open', '')
  await preview(page).locator('summary').press('Enter')
  await expect(preview(page).locator('details')).not.toHaveAttribute('open', '')
  await manual.check()
  await expect(confirm).toBeDisabled()
  await check(page)
  await expect(results(page).getByText('Автоматические тесты пройдены')).toBeVisible()
  await expect(results(page).getByRole('link', { name: 'Следующее задание' })).toHaveCount(0)
  await expect(confirm).toBeEnabled()
  await page.reload()
  await manual.check()
  await expect(confirm).toBeEnabled()
  await edit(page, working.replace('Описание задачи', 'Обновлённый текст'))
  await expect(page.getByText('Результат относится к предыдущей версии черновика.')).toBeVisible()
  await manual.check()
  await expect(confirm).toBeDisabled()
  await check(page)
  await confirm.click()
  await expect(page.getByRole('button', { name: 'Подтверждено вручную' })).toBeDisabled()

  const phone = await browser.newContext({ viewport: { width: 375, height: 800 }, isMobile: true, hasTouch: true })
  try {
    const mobile = await phone.newPage()
    const monaco: string[] = []
    mobile.on('request', (request) => { if (/monaco|ts\.worker|runner\.worker/i.test(request.url())) monaco.push(request.url()) })
    await mobile.goto(new URL('/practice/css-box-card-width', page.url()).href)
    await expect(preview(mobile).getByText('Карточка с рамкой')).toBeVisible()
    await expect(mobile.locator('.monaco-editor')).toHaveCount(0)
    expect(monaco).toEqual([])
  } finally {
    await phone.close()
  }
})

test('CSS Monaco показывает диагностику и отключает подсказки в собеседовании', async ({ page }) => {
  await page.goto('/practice/css-box-card-width')
  await edit(page, '.card { colr: red; }')
  await expect(page.locator('.monaco-editor .squiggly-warning')).toBeVisible()
  await edit(page, '.card { col')
  await page.keyboard.press('Control+Space')
  await expect(page.locator('.suggest-widget.visible').getByText('color', { exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('radio', { name: 'Собеседование' }).check()
  await edit(page, '.card { col')
  await page.keyboard.press('Control+Space')
  await expect(page.locator('.suggest-widget.visible').getByText('color', { exact: true })).toHaveCount(0)
})

test('существующая задача QuickJS сохраняет вывод, результат и обычный JavaScript-черновик', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto('/practice/order-total')
  const solution = 'console.log("Заказ"); const result = price * quantity + shipping'
  await edit(page, solution)
  await page.getByRole('button', { name: 'Запустить пример' }).click()
  await expect(page.locator('.practice-console')).toContainText('Заказ')
  await check(page)
  await expect(results(page).getByText('Все обязательные тесты пройдены')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Предпросмотр', exact: true })).toHaveCount(0)
  const saved = await page.evaluate(() => {
    const stored = localStorage.getItem('frontend-lab-practice:v1:local:draft:order-total')
    return stored ? JSON.parse(stored).saved.code : null
  })
  expect(saved).toBe(solution)
  expect(requests.some((url) => /compiler\.worker/.test(url))).toBe(false)
})
