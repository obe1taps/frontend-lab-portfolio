import { expect, test, type Locator, type Page } from '@playwright/test'
import { interviewCatalog, questionAudit } from '@/entities/interview/catalog'
import type { InterviewSession } from '@/entities/interview/model'
import { defaultConfig } from '@/entities/interview/selection'
import { changeInterview, newInterview } from '@/entities/interview/session'
import { findPracticeTask } from '@/entities/practice/catalog'

async function setup(page: Page, options: { format?: string; tasks?: number; questions?: number; training?: boolean; preset?: string } = {}) {
  await page.goto(`/interview/setup${options.preset ? `?preset=${options.preset}` : ''}`)
  await expect(page.getByRole('heading', { name: 'Настройка собеседования' })).toBeVisible()
  if (options.format) await page.getByRole('combobox', { name: 'Формат', exact: true }).selectOption(options.format)
  if (options.training) await page.getByRole('combobox', { name: 'Режим', exact: true }).selectOption('training')
  await page.getByText('Дополнительные параметры', { exact: true }).click()
  await page.getByLabel('Случайный подбор', { exact: true }).uncheck()
  if (options.questions !== undefined) await page.getByLabel('Количество вопросов').fill(String(options.questions))
  if (options.tasks !== undefined) await page.getByLabel('Количество задач').fill(String(options.tasks))
  await page.getByRole('button', { name: 'Начать интервью', exact: true }).click()
  await expect(page).toHaveURL(/\/interview\/session\//)
}

async function finish(page: Page) {
  await page.getByRole('button', { name: 'Завершить досрочно', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Завершить и посмотреть результаты', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Разбор собеседования', exact: true })).toBeVisible()
}

const position = (page: Page) => page.locator('#interview-position')
const detail = (page: Page) => page.getByRole('heading', { name: 'Разбор заданий', exact: true }).locator('..').locator(':scope > details').first()

const callback = questionAudit.find(({ prompt }) => prompt.includes('аргументом, который уже известен'))!

async function seedSession(page: Page, session: InterviewSession) {
  await page.addInitScript((snapshot) => {
    const key = `frontend-lab-interview:v1:local:${snapshot.id}`
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ session: snapshot, revision: 'seed', base: null }))
  }, session)
}

async function expectCallbackReview(panel: Locator) {
  await expect(panel.getByRole('heading', { name: 'Эталонное объяснение', exact: true })).toHaveCount(1)
  await expect(panel.getByText('Она прочитает id при своём вызове.', { exact: false })).toHaveCount(1)
  await expect(panel.getByRole('heading', { name: 'Критерии оценки', exact: true })).toBeVisible()
  await expect(panel.getByText('Получатель может вызвать переданную функцию без аргументов', { exact: false })).toHaveCount(1)
  await expect(panel.getByRole('heading', { name: 'Типичные ошибки', exact: true })).toBeVisible()
  await expect(panel.getByText('Считать callback всегда асинхронным', { exact: false })).toHaveCount(0)
}

test('теория JavaScript, устный ответ, пропуск, самооценка, рекомендации и новое прохождение', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await setup(page, { questions: 3 })
  await expect(position(page)).toHaveText('Задание 1 из 3')
  await expect(page.getByRole('heading', { name: 'Эталонное объяснение' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Следующее задание' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /ChatGPT/ })).toHaveCount(0)
  await page.getByLabel('Ваш ответ').fill('Своими словами про область видимости.')
  await page.getByRole('button', { name: 'Сохранить и продолжить' }).click()
  await expect(position(page)).toHaveText('Задание 2 из 3')
  await page.getByRole('button', { name: 'Ответил устно' }).click()
  await expect(position(page)).toHaveText('Задание 3 из 3')
  await page.getByRole('button', { name: 'Пропустить', exact: true }).click()
  await expect(page).toHaveURL(/\/interview\/results\//)
  await detail(page).locator('summary').first().click()
  await expect(detail(page).getByText('Своими словами про область видимости.')).toBeVisible()
  await expect(detail(page).getByRole('heading', { name: 'Эталонное объяснение' })).toBeVisible()
  for (const [index, status] of ['Ответ сохранён', 'Устный ответ без записи', 'Пропущено'].entries()) {
    const row = detail(page).locator('..').locator(':scope > details').nth(index)
    if (index > 0) await row.locator('summary').first().click()
    await expect(row.getByText(status, { exact: true })).toHaveCount(1)
  }
  await page.getByLabel('Самооценка задания 1').selectOption('1')
  await expect(page.getByText('Самооценка · Пропущено', { exact: false }).or(page.getByText('Самооценка', { exact: true }).last())).toBeVisible()
  await detail(page).getByRole('button', { name: 'Скопировать запрос по заданию 1' }).click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Своими словами')
  await page.getByRole('button', { name: 'Добавить в план обучения' }).first().click()
  await expect(page.getByRole('status').filter({ hasText: /план|Тема добавлена/ }).first()).toBeVisible()
  const report = page.url()
  await page.getByRole('link', { name: 'К истории' }).click()
  await page.getByRole('combobox', { name: 'Статус', exact: true }).selectOption('completed')
  await page.getByRole('link', { name: /Пользовательское интервью.*Завершено/ }).click()
  await expect(page).toHaveURL(report)
  await page.getByRole('link', { name: 'Повторить сценарий' }).click()
  await page.getByRole('button', { name: 'Повторить тот же набор' }).click()
  await expect(position(page)).toHaveText('Задание 1 из 3')
  await expect(page.getByLabel('Ваш ответ')).toHaveValue('')
})

test('строгое live coding использует Monaco, скрывает тесты и сохраняет отдельный отправленный код', async ({ page }) => {
  test.setTimeout(60_000)
  await setup(page, { format: 'coding', tasks: 1 })
  const taskId = await page.evaluate(() => {
    const key = Object.keys(localStorage).find((key) => key.startsWith('frontend-lab-interview:v1:local:'))!
    return JSON.parse(localStorage.getItem(key)!).session.items[0].taskId as string
  })
  const task = findPracticeTask(taskId)
  if (!task || task.kind === 'analysis') throw new Error('В примере для теста требуется задача JavaScript')
  const ordinaryKey = `frontend-lab-practice:v1:local:draft:${taskId}`
  const ordinary = { saved: { code: 'const ordinaryDraft = 17', updatedAt: new Date().toISOString(), revision: 'ordinary-test-version' } }
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), { key: ordinaryKey, value: JSON.stringify(ordinary) })
  await expect(page.getByRole('heading', { name: task.title })).toBeVisible()
  for (const name of ['Подсказка', 'Показать решение и разбор', 'Разобрать с ChatGPT', 'Проверить решение']) {
    await expect(page.getByRole('button', { name, exact: true })).toHaveCount(0)
  }
  await expect(page.getByText('Что проверяется автоматически', { exact: true })).toHaveCount(0)
  const editor = page.getByRole('textbox', { name: 'Редактор решения' })
  await editor.focus({ timeout: 15_000 })
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(task.solution)
  await page.reload()
  await expect(page.locator('.monaco-editor .view-lines')).toContainText(task.solution.trim().split('\n')[0]!)
  let releaseWorker!: () => void
  const workerReady = new Promise<void>((resolve) => { releaseWorker = resolve })
  await page.route('**/runner.worker.ts*', async (route) => {
    await workerReady
    await route.continue()
  })
  try {
    await page.getByRole('button', { name: 'Отправить и продолжить' }).click()
    await expect(page.getByText('Проверяем отправленное решение…')).toBeVisible()
    await editor.focus()
    await page.keyboard.insertText('unexpectedEdit')
    await expect(page.locator('.monaco-editor .view-lines')).not.toContainText('unexpectedEdit')
  } finally {
    releaseWorker()
  }
  await expect(page).toHaveURL(/\/interview\/results\//, { timeout: 15_000 })
  await detail(page).locator('summary').first().click()
  await expect(detail(page).getByText('Автопроверка пройдена', { exact: true })).toHaveCount(1)
  await expect(detail(page).getByText('Ответ сохранён', { exact: true })).toHaveCount(0)
  await detail(page).getByText('Отправленный код', { exact: true }).click()
  await expect(detail(page).locator('pre[aria-label="Решение"]')).toContainText(task.solution)
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), ordinaryKey)).toEqual(ordinary)
})

test('учебное live coding показывает результат после отправки и оставляет отдельное завершение', async ({ page }) => {
  test.setTimeout(60_000)
  await setup(page, { format: 'coding', tasks: 1, training: true })
  const taskId = await page.evaluate(() => {
    const key = Object.keys(localStorage).find((key) => key.startsWith('frontend-lab-interview:v1:local:'))!
    return JSON.parse(localStorage.getItem(key)!).session.items[0].taskId as string
  })
  const task = findPracticeTask(taskId)
  if (!task || task.kind === 'analysis') throw new Error('В примере для теста требуется задача JavaScript')
  await page.getByRole('textbox', { name: 'Редактор решения' }).focus({ timeout: 15_000 })
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(task.solution)
  await page.getByRole('button', { name: 'Отправить решение' }).click()
  await expect(page.getByText('Автопроверка пройдена', { exact: true })).toHaveCount(1, { timeout: 15_000 })
  await expect(page.getByRole('heading', { name: 'Эталонное объяснение' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Отправить решение' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Завершить интервью', exact: true }).click()
  await expect(page).toHaveURL(/\/interview\/results\//)
})

test('строгий анализ проверяет тип своего значения и открывает результат после завершения', async ({ page }) => {
  await setup(page, { format: 'analysis', questions: 1 })
  await expect(page.locator('.interview-question pre')).toContainText('console.log(count)')
  await page.getByLabel('Ваш ответ').fill('"3"')
  await page.getByRole('button', { name: 'Сохранить и продолжить' }).click()
  await expect(page).toHaveURL(/\/interview\/results\//)
  await detail(page).locator('summary').first().click()
  await expect(detail(page).getByText('Автопроверка выявила ошибку', { exact: true })).toHaveCount(1)
})

test('исправление ошибочного фрагмента проверяется по результату, а не по тексту решения', async ({ page }) => {
  const item = interviewCatalog.find(({ id }) => id === 'repair:order-total')!
  const session = newInterview('local', { ...defaultConfig, format: 'analysis', questions: 1 }, [item])
  await page.addInitScript(({ session }) => {
    const key = `frontend-lab-interview:v1:local:${session.id}`
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ session, revision: 'repair-start', base: null }))
  }, { session })
  await page.goto(`/interview/session/${session.id}`)
  await expect(page.locator('.monaco-editor .view-lines')).toContainText('const result = price + quantity + shipping')
  await page.getByRole('textbox', { name: 'Редактор решения' }).focus()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText('const result = shipping + (quantity * price)')
  await page.getByRole('button', { name: 'Отправить и продолжить' }).click()
  await expect(page).toHaveURL(/\/interview\/results\//, { timeout: 15_000 })
  await detail(page).locator('summary').first().click()
  await expect(detail(page).getByText('Автопроверка пройдена')).toBeVisible()
})

test('перезагрузка восстанавливает позицию, ответ и время, таймер сохраняет черновик', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-04T11:00:00Z') })
  await setup(page, { questions: 3 })
  await page.getByRole('button', { name: 'Пропустить', exact: true }).click()
  await page.getByLabel('Ваш ответ').fill('Черновик ответа при истечении времени')
  await page.clock.fastForward(10_000)
  await page.reload()
  await expect(position(page)).toHaveText('Задание 2 из 3')
  await expect(page.getByLabel('Ваш ответ')).toHaveValue('Черновик ответа при истечении времени')
  await expect(page.getByRole('timer', { name: 'Таймер собеседования' })).toHaveText(/^29:/)
  await page.clock.fastForward(30 * 60_000)
  await expect(page.getByRole('heading', { name: 'Разбор собеседования' })).toBeVisible()
  await expect(page.getByText(/Завершено по таймеру/)).toBeVisible()
  await expect(page.getByText('Теория · 30:00 · Заданий 3', { exact: true })).toBeVisible()
  const second = page.getByRole('heading', { name: 'Разбор заданий' }).locator('..').locator(':scope > details').nth(1)
  await second.locator('summary').first().click()
  await expect(second.getByText('Черновик ответа при истечении времени')).toBeVisible()
})

test('учебный режим даёт паузу, разбор и возврат к предыдущему заданию', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-04T11:00:00Z') })
  await setup(page, { questions: 2, training: true })
  await page.getByLabel('Ваш ответ').fill('Письменный ответ')
  await page.getByRole('button', { name: 'Сохранить ответ' }).click()
  await expect(page.getByRole('heading', { name: 'Эталонное объяснение' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Сохранить ответ' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Пауза', exact: true }).click()
  const clock = page.getByRole('timer', { name: 'Таймер собеседования' })
  const paused = await clock.textContent()
  await page.clock.fastForward(60_000)
  await expect(clock).toHaveText(paused!)
  await page.getByRole('button', { name: 'Продолжить', exact: true }).click()
  await page.getByRole('button', { name: 'Продолжить', exact: true }).click()
  await page.getByRole('button', { name: 'Предыдущее задание' }).click()
  await expect(page.getByText('Письменный ответ', { exact: true })).toBeVisible()
})

test('быстрое повторное нажатие не пропускает следующий вопрос, последний ответ «Не знаю» завершает интервью', async ({ page }) => {
  await setup(page, { questions: 3 })
  await page.getByRole('button', { name: 'Не знаю', exact: true }).dblclick()
  await expect(position(page)).toHaveText('Задание 2 из 3')
  await page.getByRole('button', { name: 'Ответил устно' }).click()
  await expect(position(page)).toHaveText('Задание 3 из 3')
  await page.getByRole('button', { name: 'Не знаю', exact: true }).click()
  await expect(page).toHaveURL(/\/interview\/results\//)
  await expect(page.getByRole('timer')).toHaveCount(0)
  await expect(detail(page).locator('..').getByText('Отмечено «Не знаю»', { exact: true })).toHaveCount(2)
  await expect(detail(page).locator('..').getByText('Устный ответ без записи', { exact: true })).toHaveCount(1)
  await expect(page.getByText('Ждут оценки', { exact: true }).locator('..').locator('dd')).toHaveText('1')
})

test('ошибка локального сохранения удерживает ответ, повтор без сети сохраняет его до перезагрузки', async ({ page, context }) => {
  await setup(page, { questions: 1 })
  await page.getByLabel('Ваш ответ').fill('Сохранить даже без сети')
  await page.evaluate(() => {
    const setItem = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith('frontend-lab-interview:') && JSON.parse(value).session.status === 'completed') {
        Storage.prototype.setItem = setItem
        throw new DOMException('Storage full', 'QuotaExceededError')
      }
      setItem.call(this, key, value)
    }
  })
  const save = page.getByRole('button', { name: 'Сохранить и продолжить' })
  await save.click()
  await expect(page.getByRole('alert')).toContainText('Изменение не сохранено')
  await expect(page.getByLabel('Ваш ответ')).toHaveValue('Сохранить даже без сети')
  await expect(position(page)).toHaveText('Задание 1 из 1')
  await context.setOffline(true)
  await save.click()
  await expect(page).toHaveURL(/\/interview\/results\//)
  await context.setOffline(false)
  await page.reload()
  await detail(page).locator('summary').first().click()
  await expect(detail(page).getByText('Сохранить даже без сети')).toBeVisible()
})

test('досрочное завершение открывает модальное окно и сохраняет незаписанный ответ в разборе', async ({ page }) => {
  await setup(page, { questions: 3 })
  await page.getByRole('button', { name: 'Ответил устно' }).click()
  await page.getByLabel('Ваш ответ').fill('Черновик до завершения')
  const trigger = page.getByRole('button', { name: 'Завершить досрочно' })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Завершить собеседование досрочно?' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('Отвечено 1 из 3 · Осталось 2')
  await expect(dialog.getByRole('button', { name: 'Продолжить собеседование' })).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(dialog.getByRole('button', { name: 'Завершить и посмотреть результаты' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(trigger).toBeFocused()
  await expect(page.getByLabel('Ваш ответ')).toHaveValue('Черновик до завершения')
  await finish(page)
  await expect(page.getByRole('timer')).toHaveCount(0)
  const second = detail(page).locator('..').locator(':scope > details').nth(1)
  await second.locator('summary').first().click()
  await expect(second.getByText('Черновик до завершения')).toBeVisible()
})

test('сохранённый учебный разбор показывает эталон, критерий и ошибку каждый по одному разу', async ({ page }) => {
  const legacy = { ...callback, criteria: ['Передайте функцию-обёртку, например `() => save(id)`.', 'Она прочитает id при своём вызове.'],
    mistakes: ['Считать callback всегда асинхронным'] }
  const session = newInterview('local', { ...defaultConfig, mode: 'training', questions: 1 }, [legacy])
  await seedSession(page, session)
  await page.goto(`/interview/session/${session.id}`)
  await page.getByRole('button', { name: 'Не знаю', exact: true }).click()
  await expect(page.getByText('Отмечено «Не знаю»', { exact: true })).toHaveCount(1)
  await expectCallbackReview(page.locator('.interview-training-review'))
  await expect(page.getByRole('button', { name: 'Сохранить ответ' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Завершить интервью', exact: true }).click()
  await expect(page).toHaveURL(`/interview/results/${session.id}`)
  await detail(page).locator('summary').first().click()
  await expectCallbackReview(detail(page))
  await expect(page.getByText('Отмечено «Не знаю»', { exact: true })).toHaveCount(1)
  const sections = await detail(page).locator('.interview-answer-review').locator('h3, label, a').allTextContents()
  expect(sections.slice(0, 3)).toEqual(['Эталонное объяснение', 'Критерии оценки', 'Типичные ошибки'])
  expect(sections[3]).toBe('Связанная теория')
  await expect(detail(page).getByLabel('Самооценка задания 1')).toHaveCount(0)
  await expect(page.getByText('Ждут оценки', { exact: true }).locator('..').locator('dd')).toHaveText('0')
  await page.getByRole('link', { name: 'К истории' }).click()
  await page.getByRole('link', { name: /Пользовательское интервью.*Завершено/ }).click()
  await detail(page).locator('summary').first().click()
  await expectCallbackReview(detail(page))
  const saved = await page.evaluate((id) => JSON.parse(localStorage.getItem(`frontend-lab-interview:v1:local:${id}`)!), session.id)
  expect(saved.session.items[0]).toEqual(legacy)
})

test('на телефоне каталог показывает одно объяснение и скрывает пустые блоки в обеих темах', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 })
  await page.goto('/interview?tab=catalog')
  await expect(page.getByText('Найдено вопросов: 268')).toBeVisible()
  await page.getByLabel('Поиск вопросов').fill('Callback-функции')
  const selected = page.locator('details').filter({ hasText: callback.prompt })
  await selected.locator('summary').click()
  await expectCallbackReview(selected)
  const other = page.locator('details').filter({ hasText: 'Что такое функция высшего порядка?' })
  await other.locator('summary').click()
  await expect(other.getByRole('heading', { name: 'Эталонное объяснение' })).toHaveCount(1)
  await expect(other.getByRole('heading', { name: /Критерии оценки|Типичные ошибки/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Включить светлую тему' }).click()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  await expectCallbackReview(selected)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('после конфликта открывает локальную копию и оставляет завершённую версию в истории', async ({ page }) => {
  const item = interviewCatalog.find(({ kind }) => kind === 'theory')!
  const now = Date.now()
  const original = newInterview('local', defaultConfig, [item], now)
  const local = changeInterview(original, { kind: 'text', value: 'Сохраняемый ответ телефона' }, now)
  const remote = changeInterview(original, { kind: 'finish' }, now)
  await page.addInitScript(({ local, remote }) => {
    const key = `frontend-lab-interview:v1:local:${local.id}`
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
      session: local, revision: 'local-revision', base: 'base-revision', pending: true,
      conflict: { revision: 'completed-revision', session: remote },
    }))
  }, { local, remote })
  await page.goto(`/interview/session/${original.id}`)
  await expect(page.getByRole('heading', { name: 'Версии на устройствах различаются' })).toBeVisible()
  await page.getByRole('button', { name: 'Сохранить мою версию отдельно' }).click()
  await expect(page.getByLabel('Ваш ответ')).toHaveValue('Сохраняемый ответ телефона')
  expect(page.url()).not.toContain(original.id)
  await page.goto(`/interview/results/${original.id}`)
  await expect(page.getByRole('heading', { name: 'Разбор собеседования', exact: true })).toBeVisible()
})

test('теория и результаты на мобильном и широком экране работают в обеих темах без загрузки редактора', async ({ browser }) => {
  const phone = await browser.newContext({ viewport: { width: 375, height: 850 }, isMobile: true, hasTouch: true })
  try {
    const page = await phone.newPage()
    const heavy: string[] = []
    const errors: string[] = []
    page.on('request', (request) => { if (/monaco|compiler\.worker|runner\.worker/i.test(request.url())) heavy.push(request.url()) })
    page.on('pageerror', (error) => errors.push(error.message))
    await setup(page, { questions: 2, preset: 'js-quick' })
    await page.getByLabel('Ваш ответ').fill('Ответ с телефона')
    await page.reload()
    await expect(page.getByLabel('Ваш ответ')).toHaveValue('Ответ с телефона')
    for (const width of [375, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 })
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
    await page.setViewportSize({ width: 390, height: 850 })
    await page.getByRole('button', { name: 'Включить светлую тему' }).click()
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
    await page.getByRole('button', { name: 'Сохранить и продолжить' }).click()
    await finish(page)
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(heavy).toEqual([])
    expect(errors).toEqual([])
  } finally { await phone.close() }
})
