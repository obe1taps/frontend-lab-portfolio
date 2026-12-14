import { expect, test, type BrowserContext } from '@playwright/test'
import { findPracticeTask } from '@/entities/practice/catalog'

const headline = 'Изучай frontend. Пиши код. Готовься к собеседованиям.'
const cloud = 'http://127.0.0.1:4196'
const lesson = '/learn/javascript-basics/variables'
const authOrigin = 'https://auth.example.test'
const accounts = {
  alice: '00000000-0000-4000-8000-000000000001',
  bob: '00000000-0000-4000-8000-000000000002',
}
type TestAccount = keyof typeof accounts

function authorization(name: TestAccount) {
  const user = { id: accounts[name], email: `${name}@example.test`, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2025-01-01T00:00:00Z' }
  const expires = Math.floor(Date.now() / 1000) + 3600
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
  return { access_token: `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: user.id, exp: expires })}.test`, expires_at: expires, expires_in: 3600, token_type: 'bearer', refresh_token: `test-refresh-${name}`, user }
}

async function mockCloud(context: BrowserContext, practice: Partial<Record<TestAccount, readonly object[]>> = {}) {
  const calls: { path: string; method: string; owner?: string; body: Record<string, unknown> | null }[] = []
  const ownLessons = new Map<string, { lesson_key: string; completed_at: string }[]>()
  await context.route('https://js.hcaptcha.com/**', (route) => route.fulfill({ contentType: 'application/javascript', body:
    'window.hcaptcha = { render(node, options) { node.textContent = "Проверка пройдена"; options.callback("test-captcha"); return "test" }, remove() {} }; window.frontendLabCaptchaReady();',
  }))
  await context.route(`${authOrigin}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const { pathname: path, searchParams } = url
    const method = request.method()
    const body = request.postDataJSON() as Record<string, unknown> | null
    const tokenBody = request.headers().authorization?.split('.')[1]
    const requester = tokenBody ? (JSON.parse(Buffer.from(tokenBody, 'base64url').toString('utf8')) as { sub?: string }).sub : undefined
    const account = (Object.keys(accounts) as TestAccount[]).find((name) => accounts[name] === requester)
    const owner = searchParams.get('user_id')?.replace(/^eq\./, '') ?? body?.owner_id as string | undefined
    calls.push({ path, method, owner, body })
    if (path === '/auth/v1/token') {
      if (body?.password === 'bad-test-password') return route.fulfill({ status: 400, json: { error_code: 'invalid_credentials', msg: 'Invalid login credentials' } })
      return route.fulfill({ json: authorization(body?.email === 'bob@example.test' ? 'bob' : 'alice') })
    }
    if (path === '/auth/v1/user') return route.fulfill({ json: authorization(account ?? 'alice').user })
    if (path === '/auth/v1/logout') return route.fulfill({ status: 204 })
    if (path === '/auth/v1/signup') return route.fulfill({ json: authorization('alice').user })
    if (path === '/auth/v1/resend' || path === '/auth/v1/recover') return route.fulfill({ json: {} })
    if (path === '/rest/v1/rpc/apply_learning_changes') {
      const completed = (body?.changes ?? []) as { kind: string; lessonKey: string; at: string }[]
      const previous = ownLessons.get(owner ?? '') ?? []
      for (const change of completed) {
        if (change.kind === 'completion' && !previous.some((row) => row.lesson_key === change.lessonKey)) previous.push({ lesson_key: change.lessonKey, completed_at: change.at })
      }
      ownLessons.set(owner ?? '', previous)
    }
    if (path === '/rest/v1/lesson_completions') return route.fulfill({ json: ownLessons.get(owner ?? '') ?? [] })
    if (path === '/rest/v1/practice_attempts' && method === 'GET') {
      return route.fulfill({ json: account && owner === accounts[account] ? practice[account] ?? [] : [] })
    }
    return route.fulfill({ json: [] })
  })
  return calls
}

test('счётчик практики получает прежнюю облачную попытку, сохраняется офлайн и изолирован от гостя', async ({ page, context }) => {
  const calls = await mockCloud(context, { alice: [{
    task_id: 'math-catalog-pages', attempt_id: '00000000-0000-4000-8000-000000000033', mode: 'auto',
    submitted_at: '2026-01-01T10:00:00Z', total: 4, passed: 4, repeat_day: null, has_source_snapshot: false,
    results: Array.from({ length: 4 }, () => ({ passed: true, mutated: false })),
  }] })
  await page.goto(`${cloud}/login`)
  await page.getByLabel('Email').fill('alice@example.test')
  await page.getByLabel('Пароль').fill('test-long-password')
  await page.getByRole('button', { name: 'Войти', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Ваше обучение' })).toBeVisible()
  const catalog = '/practice?module=javascript-basics&topic=javascript-basics%2Fnumbers-math&view=all'
  await page.goto(cloud + catalog)
  const row = page.getByRole('listitem').filter({ hasText: 'Количество страниц каталога' }).filter({ has: page.getByRole('link', { name: 'Количество страниц каталога', exact: true }) })
  await expect(row).toContainText('Решено')
  await expect(row).toContainText('К повторению')
  await context.setOffline(true)
  try { await expect(row).toContainText('Решено') }
  finally { await context.setOffline(false) }
  await page.reload()
  await expect(row).toContainText('Решено')
  await page.goto(cloud + '/demo?to=' + encodeURIComponent(catalog))
  await expect(row).toContainText('Не начато')
  expect(calls.some(({ path, method, owner }) => path === '/rest/v1/practice_attempts' && method === 'GET' && owner === accounts.alice)).toBe(true)
  expect(calls.filter(({ path, method }) => path === '/rest/v1/practice_attempts' && method !== 'GET')).toEqual([])
})

test('расширенный TypeScript сохраняет старую облачную попытку и отделяет её от новых уроков и деморежима', async ({ page, context }) => {
  const calls = await mockCloud(context, { alice: [{
    task_id: 'ts-base-price', attempt_id: '00000000-0000-4000-8000-000000000034', mode: 'auto',
    submitted_at: '2026-01-01T10:00:00Z', total: 5, passed: 5, repeat_day: null, has_source_snapshot: false,
    results: Array.from({ length: 5 }, () => ({ passed: true, mutated: false })),
  }] })
  await page.goto(cloud + '/login')
  await page.getByLabel('Email').fill('alice@example.test')
  await page.getByLabel('Пароль').fill('test-long-password')
  await page.getByRole('button', { name: 'Войти', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Ваше обучение' })).toBeVisible()
  await page.goto(cloud + '/learn/typescript')
  await expect(page.getByRole('link', { name: /TypeScript: назначение и базовые типы.*Практика: 1\/3/ })).toHaveAttribute('href', '/learn/typescript/basics')
  await expect(page.getByRole('link', { name: /Массивы и кортежи.*Практика: 0\/3/ })).toBeVisible()
  const practice = '/practice?module=typescript&topic=typescript%2Fbasics&view=all'
  await page.goto(cloud + practice)
  const row = page.getByRole('listitem').filter({ has: page.getByRole('link', { name: 'Аннотации для расчёта' }) })
  await expect(row).toContainText('Решено')
  await context.setOffline(true)
  try { await expect(row).toContainText('Решено') }
  finally { await context.setOffline(false) }
  await page.reload()
  await expect(row).toContainText('Решено')
  await page.goto(cloud + '/demo?to=' + encodeURIComponent(practice))
  await expect(row).toContainText('Не начато')
  expect(calls.some(({ path, method, owner }) => path === '/rest/v1/practice_attempts' && method === 'GET' && owner === accounts.alice)).toBe(true)
  expect(calls.filter(({ path, method }) => path === '/rest/v1/practice_attempts' && method !== 'GET')).toEqual([])
})

test('ожидание облачного сохранения не делает результат проверенного черновика устаревшим', async ({ page, context }) => {
  const task = findPracticeTask('ts-api-async-catalog')
  if (task?.kind !== 'analysis' || !task.solution) throw new Error('В задаче должен быть эталон')
  await mockCloud(context)
  let releaseFirstSave = () => {}
  const acknowledge = new Promise<void>((resolve) => { releaseFirstSave = resolve })
  let first = true
  let draft: { task_id: string; source: string; revision: string; updated_at: string } | undefined
  const attempts = new Map<string, Record<string, unknown>>()
  await context.route(new RegExp(authOrigin + '/rest/v1/(practice_(drafts|attempts)|rpc/save_practice_draft)(?:\\?|$)'), async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.pathname.endsWith('/practice_drafts')) return route.fulfill({ json: draft ? [draft] : [] })
    if (url.pathname.endsWith('/practice_attempts')) {
      if (request.method() === 'GET') return route.fulfill({ json: [...attempts.values()] })
      const batch = request.postDataJSON() as { attempt_id: string; source_snapshot: string }[]
      for (const { source_snapshot, ...entry } of batch) attempts.set(entry.attempt_id, { ...entry, has_source_snapshot: !!source_snapshot })
      return route.fulfill({ status: 201 })
    }
    const body = request.postDataJSON() as { task_key: string; source_text: string; next_revision: string }
    if (first) {
      first = false
      await acknowledge
    }
    draft = { task_id: body.task_key, source: body.source_text, revision: body.next_revision, updated_at: new Date().toISOString() }
    return route.fulfill({ json: [draft] })
  })
  try {
    await page.goto(`${cloud}/login`)
    await page.getByLabel('Email').fill('alice@example.test')
    await page.getByLabel('Пароль').fill('test-long-password')
    await page.getByRole('button', { name: 'Войти', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Ваше обучение' })).toBeVisible()
    await page.goto(cloud + '/practice/' + task.id)
    const editor = page.getByRole('textbox', { name: 'Редактор решения' })
    const check = page.getByRole('button', { name: 'Проверить решение' })
    const runtime = page.getByRole('region', { name: 'Проверка выполнения' })
    const stale = page.getByText('Результат относится к предыдущей версии черновика.', { exact: true })
    await editor.focus()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(task.solution.code)
    await check.click()
    await expect(runtime).toContainText('Все обязательные тесты пройдены')
    await expect(page.getByText('Сохранено в браузере · ждёт отправки')).toBeVisible()
    await expect(stale).toHaveCount(0)
    releaseFirstSave()
    await expect(page.getByText('Сохранено в облаке', { exact: true }).first()).toBeVisible()
    await expect(stale).toHaveCount(0)
    await expect.poll(() => attempts.size).toBe(1)
    await page.reload()
    await expect(runtime).toContainText('Все обязательные тесты пройдены')
    await expect(stale).toHaveCount(0)

    await editor.focus()
    await page.keyboard.press('ControlOrMeta+End')
    await page.keyboard.insertText('\n// Обновление после проверки')
    await expect(stale).toBeVisible()
    await expect.poll(() => draft?.source.includes('Обновление после проверки')).toBe(true)
    await page.reload()
    await expect(stale).toBeVisible()
    await check.click()
    await expect(runtime).toContainText('Все обязательные тесты пройдены')
    await expect(stale).toHaveCount(0)
    await expect.poll(() => attempts.size).toBe(2)
    await page.reload()
    await expect(runtime).toContainText('Все обязательные тесты пройдены')
    await expect(stale).toHaveCount(0)
  } finally { releaseFirstSave() }
})

test('лендинг показывает реальные показатели, обе темы и закрытую регистрацию', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: headline })).toBeVisible()
  await expect(page.getByLabel('Показатели каталога').locator('dd')).toHaveText(['11', '131', '406', '662', '268'])
  await expect(page.getByRole('link', { name: 'Создать аккаунт' })).toHaveCount(0)
  for (const width of [375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await page.getByRole('button', { name: 'Включить светлую тему' }).click()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  expect(requests.some((url) => /monaco|quickjs|typescript-playground|supabase-js|app-shell/i.test(url))).toBe(false)
  await page.getByRole('link', { name: /Попробовать без регистрации/ }).click()
  await expect(page).toHaveURL(/\/app$/)
  await expect(page.getByText('Демонстрационный режим. Прогресс хранится в браузере.', { exact: true })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { name: headline })).toBeVisible()
  await page.goForward()
  await expect(page.getByRole('heading', { name: 'Ваше обучение' })).toBeVisible()
  await page.goto('/register')
  await expect(page.getByText('Публичная регистрация пока закрыта.', { exact: false })).toBeVisible()
  await expect(page.locator('form')).toHaveCount(0)
})

test('гостевые урок, тест, практика и интервью работают с настроенным Supabase без облачных записей', async ({ page, context }) => {
  test.setTimeout(60_000)
  const calls = await mockCloud(context)
  await page.goto(`${cloud}/demo?to=${encodeURIComponent(lesson)}`)
  await page.getByRole('button', { name: 'Завершить изучение теории' }).click()
  await page.getByRole('button', { name: 'Начать тест' }).click()
  await page.getByRole('radio').first().check()
  await page.getByRole('button', { name: 'Следующий вопрос' }).click()
  await expect(page.getByText('Вопрос 2 из 6')).toBeVisible()
  for (let question = 2; question <= 6; question++) {
    await page.locator('#quiz input').first().check()
    await page.getByRole('button', { name: question === 6 ? 'Проверить ответы' : 'Следующий вопрос' }).click()
  }
  await expect(page.getByRole('heading', { name: /Результат: \d из 6/ })).toBeVisible()
  await page.reload()
  await expect(page.getByText('Теория прочитана', { exact: true }).first()).toBeVisible()
  const savedQuiz = await page.evaluate(() => JSON.parse(localStorage.getItem('frontend-lab-progress') ?? '{}').state.record.attempts)
  expect(savedQuiz['javascript-basics/variables']).toHaveLength(1)
  await page.goto(`${cloud}/practice/sum-numbers`)
  await page.getByRole('textbox', { name: 'Редактор решения' }).focus()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText('function sumNumbers(numbers) { return numbers.reduce((a, n) => a + n, 0) }')
  await page.getByRole('button', { name: 'Проверить решение' }).click()
  await expect(page.getByText('Задача решена!').first()).toBeVisible()
  await page.goto(`${cloud}/interview/setup?preset=js-quick`)
  await page.getByRole('button', { name: 'Начать интервью' }).click()
  await expect(page.getByRole('timer', { name: 'Таймер собеседования' })).toBeVisible()
  await page.getByRole('button', { name: 'Завершить досрочно' }).click()
  await page.getByRole('button', { name: 'Завершить и посмотреть результаты' }).click()
  await expect(page.getByRole('heading', { name: 'Разбор собеседования' })).toBeVisible()
  expect(calls.filter(({ path }) => path.startsWith('/rest/v1/'))).toEqual([])
})

test('регистрация проверяет пароль, CAPTCHA, подтверждение email и ограничение повтора', async ({ page, context }) => {
  const calls = await mockCloud(context)
  await page.goto(`${cloud}/register`)
  await page.getByLabel('Email', { exact: true }).fill('alice@example.test')
  await page.getByLabel('Пароль', { exact: true }).fill('test-long-password')
  await page.getByLabel('Подтверждение пароля').fill('other-test-password')
  await page.getByRole('button', { name: 'Показать пароли' }).click()
  await expect(page.getByLabel('Пароль', { exact: true })).toHaveAttribute('type', 'text')
  await page.getByRole('button', { name: 'Создать аккаунт' }).click()
  await expect(page.getByRole('alert')).toHaveText('Пароли должны совпадать.')
  await page.getByLabel('Подтверждение пароля').fill('test-long-password')
  await page.clock.install()
  await page.getByRole('button', { name: 'Создать аккаунт' }).click()
  await expect(page.getByRole('status')).toContainText('Откройте ссылку из письма')
  await expect(page.getByRole('button', { name: /Повторная отправка через/ })).toBeDisabled()
  await page.clock.fastForward(61_000)
  await page.getByRole('button', { name: 'Отправить письмо повторно' }).click()
  expect(calls.filter(({ path }) => path === '/auth/v1/signup')).toHaveLength(1)
  expect(calls.find(({ path }) => path === '/auth/v1/signup')?.body?.gotrue_meta_security).toEqual({ captcha_token: 'test-captcha' })
  expect(calls.filter(({ path }) => path === '/auth/v1/resend')).toHaveLength(1)
  await page.goto(`${cloud}/confirm-email#error_code=otp_expired`)
  await expect(page.getByRole('alert')).toContainText('истёк или она уже использована')
  const auth = authorization('alice')
  const mailTab = await context.newPage()
  await mailTab.goto(`${cloud}/confirm-email#${new URLSearchParams({ access_token: auth.access_token, refresh_token: auth.refresh_token, token_type: 'bearer', expires_in: '3600', type: 'signup' })}`)
  await expect(mailTab).toHaveURL(`${cloud}/app`)
  await expect(mailTab.getByRole('navigation', { name: 'Действия в демо' })).toHaveCount(0)
})

test('гость входит, управляет импортом, переключает аккаунты и возвращается в демо', async ({ page, context }) => {
  const calls = await mockCloud(context)
  await page.goto(`${cloud}/demo?to=${encodeURIComponent(lesson)}`)
  await page.getByRole('button', { name: 'Завершить изучение теории' }).click()
  await page.getByRole('navigation', { name: 'Действия в демо' }).getByRole('link', { name: 'Войти' }).click()
  await page.getByLabel('Email').fill('alice@example.test')
  await page.getByLabel('Пароль').fill('bad-test-password')
  await page.getByRole('button', { name: 'Войти', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('Проверьте email и пароль')
  await page.getByLabel('Пароль').fill('test-long-password')
  await page.getByRole('button', { name: 'Войти', exact: true }).click()
  await expect(page).toHaveURL(`${cloud}${lesson}`)
  await expect(page.getByText('Завершённые уроки: 1')).toBeVisible()
  await page.getByRole('button', { name: 'Продолжить без переноса' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Перенести прогресс' })).toHaveCount(0)
  await page.goto(`${cloud}/settings`)
  await page.getByRole('button', { name: 'Перенести прогресс' }).click()
  await expect(page.getByText('Локальный прогресс объединён с данными этого аккаунта.')).toBeVisible()
  await page.goto(`${cloud}/demo?to=%2Fsettings`)
  await expect(page.getByRole('navigation', { name: 'Действия в демо' })).toBeVisible()
  await expect(page.getByText('alice@example.test', { exact: true })).toHaveCount(0)
  await page.getByRole('navigation', { name: 'Действия в демо' }).getByRole('link', { name: 'Войти' }).click()
  await expect(page.getByText('alice@example.test', { exact: true })).toBeVisible()
  const tab = await context.newPage()
  await tab.goto(`${cloud}/settings`)
  await expect(tab.getByText('alice@example.test', { exact: true })).toBeVisible()
  const demoTab = await context.newPage()
  await demoTab.goto(`${cloud}/demo?to=%2Flearn%2Fjavascript-basics%2Farrays`)
  await demoTab.getByRole('button', { name: 'Завершить изучение теории' }).click()
  await demoTab.close()
  await page.getByRole('button', { name: 'Выйти из аккаунта' }).click()
  await expect(page.getByText('alice@example.test', { exact: true })).toHaveCount(0)
  await expect(tab.getByRole('navigation', { name: 'Действия в демо' })).toBeVisible()
  await page.getByRole('link', { name: 'На сайт' }).click()
  await page.getByRole('link', { name: /Прочитать урок/ }).click()
  await expect(page.getByText('Теория прочитана', { exact: true }).first()).toBeVisible()
  await page.getByRole('link', { name: 'Настройки', exact: true }).first().click()
  await page.getByRole('navigation', { name: 'Действия в демо' }).getByRole('link', { name: 'Войти' }).click()
  await page.getByLabel('Email').fill('bob@example.test')
  await page.getByLabel('Пароль').fill('test-long-password')
  await page.getByRole('button', { name: 'Войти', exact: true }).click()
  await expect(page.getByText('bob@example.test', { exact: true })).toBeVisible()
  await expect(page.getByText('alice@example.test', { exact: true })).toHaveCount(0)
  const imports = calls.filter(({ path, body }) => path === '/rest/v1/rpc/apply_learning_changes'
    && (body?.changes as { kind: string }[]).some(({ kind }) => kind === 'completion'))
  expect(new Set(imports.map(({ owner }) => owner))).toEqual(new Set([accounts.alice]))
})

test('восстановление пароля использует callback Auth и сохраняет новую сессию', async ({ page, context }) => {
  const calls = await mockCloud(context)
  await page.goto(`${cloud}/forgot-password`)
  await page.getByLabel('Email').fill('alice@example.test')
  await page.getByRole('button', { name: 'Отправить ссылку' }).click()
  await expect(page.getByRole('status')).toContainText('Если аккаунт существует')
  expect(calls.find(({ path }) => path === '/auth/v1/recover')?.body?.gotrue_meta_security).toEqual({ captcha_token: 'test-captcha' })
  const auth = authorization('alice')
  await page.goto(`${cloud}/reset-password#${new URLSearchParams({ access_token: auth.access_token, refresh_token: auth.refresh_token, token_type: 'bearer', expires_in: '3600', type: 'recovery' })}`)
  await page.locator('input[name=password]').fill('another-test-password')
  await page.getByLabel('Повторите пароль').fill('another-test-password')
  await page.getByRole('button', { name: 'Сохранить пароль' }).click()
  await expect(page.getByText('Пароль обновлён.')).toBeVisible()
  expect(calls.some(({ path, method }) => path === '/auth/v1/user' && method === 'PUT')).toBe(true)
})
