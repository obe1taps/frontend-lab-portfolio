import { beforeEach, describe, expect, it } from 'vitest'
import { publishedTopics } from '@/entities/curriculum/catalog'
import { interviewCatalog, questionAudit, topicKey } from './catalog'
import { answerFeedback, answerStatus, codingOutcome, gradeAnalysis, interviewRecommendations, summarizeInterview } from './evaluation'
import type { InterviewAnswer } from './model'
import { defaultConfig, presets, selectInterview } from './selection'
import { boundedSubmission, changeInterview, expireInterview, interviewElapsed, newInterview, remainingTime, timeLabel, validSession } from './session'
import { createInterviewStore, type InterviewRepository, type RemoteInterview } from './store'

const now = Date.parse('2026-12-04T10:00:00Z')
const seed = 'interview-tests'
const questions = selectInterview(defaultConfig, { seed }).items

describe('Аудит и подбор', () => {
  it('классифицирует все 268 вопросов и связывает их с реальными темами и задачами', () => {
    expect(questionAudit).toHaveLength(268)
    expect(questionAudit.every((item) => item.topic && item.explanation && item.minutes && item.related.length)).toBe(true)
    const source = publishedTopics.flatMap(({ lesson }) => lesson.interview.map((question) => ({
      prompt: question.question,
      explanation: question.answer,
      criteria: question.criteria ?? [],
      mistakes: lesson.mistakes.filter(({ title }) => question.mistakeTitles?.includes(title))
        .map(({ title, explanation }) => `${title} — ${explanation}`),
    })))
    expect(questionAudit.map(({ prompt, explanation, criteria, mistakes }) => ({ prompt, explanation, criteria, mistakes: mistakes ?? [] })))
      .toEqual(source)
    expect(new Set(interviewCatalog.map(({ id }) => id)).size).toBe(interviewCatalog.length)
    expect(questionAudit.filter(({ exclusion }) => exclusion)).not.toHaveLength(0)
  })

  it('подбирает материал для всех девяти сценариев', () => {
    expect(presets).toHaveLength(9)
    for (const { id, config } of presets) {
      const { items, missingQuestions, missingTasks } = selectInterview(config, { seed: id })
      expect([id, missingQuestions, missingTasks]).toEqual([id, 0, 0])
      expect(validSession(newInterview('local', config, items, now), 'local')).toBe(true)
    }
  })

  it('воспроизводит набор по seed без повторов и соблюдает технологию, сложность и время', () => {
    const config = { ...defaultConfig, modules: ['javascript-advanced'], level: 'advanced' as const, duration: 15 as const, questions: 3 }
    const first = selectInterview(config, { seed })
    expect(first).toEqual(selectInterview(config, { seed }))
    expect(new Set(first.items.map(({ id }) => id)).size).toBe(3)
    expect(first.items.every((item) => item.moduleId === 'javascript-advanced' && item.level === 'advanced')).toBe(true)
    expect(new Set(first.items.map(({ ref }) => topicKey(ref))).size).toBe(3)
    expect(first.minutes).toBeLessThanOrEqual(15)
  })

  it('распознаёт нехватку материала и учитывает изученные, слабые и недавние темы', () => {
    const [item, another] = questions
    const moduleId = topicKey(item!.ref)
    const config = { ...defaultConfig, studied: true, recent: true, weak: true }
    expect(selectInterview(config, { seed, studied: new Set(), recent: new Set() }).missingQuestions).toBe(5)
    const result = selectInterview(config, { seed, studied: new Set([moduleId, topicKey(another!.ref)]),
      recent: new Set([item!.id]), weak: new Set([moduleId]) })
    expect(result.items[0]?.ref).toEqual(item!.ref)
    expect(result.items.some(({ id }) => id === item!.id)).toBe(false)
  })

  it('сохраняет объективную проверку доступных форматов', () => {
    for (const technology of ['javascript-basics', 'html', 'css', 'typescript', 'react', 'redux-toolkit']) {
      expect(interviewCatalog.some((item) => item.moduleId === technology && item.kind === 'coding' && item.checking !== 'manual')).toBe(true)
    }
  })
})

describe('Разбор ответов', () => {
  it('использует только критерии и ошибки, явно относящиеся к вопросу, даже для сохранённого интервью', () => {
    const callbackQuestions = questionAudit.filter(({ ref }) => ref.lessonId === 'callbacks')
    const item = callbackQuestions.find(({ prompt }) => prompt.includes('аргументом, который уже известен'))!
    const legacy = { ...item, criteria: ['Передайте функцию-обёртку, например `() => save(id)`.', 'Она прочитает id при своём вызове.'],
      mistakes: ['Считать callback всегда асинхронным'] }
    expect(answerFeedback(legacy)).toEqual({ criteria: item.criteria, mistakes: item.mistakes })
    expect(answerFeedback(legacy).mistakes).toHaveLength(1)
    expect(answerFeedback(callbackQuestions.find(({ id }) => id !== item.id)!)).toEqual({ criteria: [], mistakes: [] })
    expect(legacy.criteria).toHaveLength(2)
    expect(legacy.mistakes).toEqual(['Считать callback всегда асинхронным'])
  })

  it('скрывает критерии, совпадающие с частями объяснения, и повторные тезисы', () => {
    const item = interviewCatalog.find(({ id }) => id === 'repair:order-total')!
    const explanation = 'Цена умножается на количество. Затем прибавляется доставка.'
    const repeated = ['Цена умножается на количество', 'ЗАТЕМ прибавляется доставка!']
    expect(answerFeedback({ ...item, explanation, criteria: repeated })).toEqual({ criteria: [], mistakes: [] })
    expect(answerFeedback({ ...item, explanation, criteria: [...repeated, 'Проверьте нулевое количество.', 'Проверьте нулевое количество'] }).criteria)
      .toEqual(['Проверьте нулевое количество.'])
  })

  it.each<[InterviewAnswer | undefined, string]>([
    [undefined, 'Ответ отсутствует'],
    [{ text: 'Черновик' }, 'Сохранён черновик'],
    [{ state: 'answered' }, 'Ответ сохранён'],
    [{ state: 'oral' }, 'Устный ответ без записи'],
    [{ state: 'unknown' }, 'Отмечено «Не знаю»'],
    [{ state: 'skipped' }, 'Пропущено'],
    [{ state: 'answered', objective: 'pass' }, 'Автопроверка пройдена'],
    [{ state: 'answered', objective: 'fail' }, 'Автопроверка выявила ошибку'],
    [{ state: 'answered', objective: 'unavailable' }, 'Среда не смогла завершить автопроверку'],
  ])('формирует один статус для ответа %j', (answer, status) => {
    expect(answerStatus(answer, true)).toBe(status)
    if (answer?.objective) expect(answerStatus(answer)).toBe('Ответ сохранён')
  })
})

describe('Ответы и время', () => {
  it('различает типы и порядок, а также ошибки выполнения и компиляции', () => {
    for (const [value, wrong] of [['1', '"1"'], ['null', 'undefined'], ['NaN', '"NaN"'], ['true', '"true"'], ['[1,2]', '[2,1]'], ['-0', '0']]) {
      expect(gradeAnalysis({ type: 'value', value: value! }, value!)).toBe(true)
      expect(gradeAnalysis({ type: 'value', value: value! }, wrong!)).toBe(false)
    }
    expect(gradeAnalysis({ type: 'runtime', value: 'ReferenceError' }, 'ReferenceError')).toBe(true)
    expect(gradeAnalysis({ type: 'compile', value: 'TS2322' }, '2322')).toBe(true)
    expect(gradeAnalysis({ type: 'runtime', value: 'ReferenceError' }, 'TS2322')).toBe(false)
    expect(gradeAnalysis({ type: 'value', value: 'true' }, '1 === 1')).toBe(false)
  })

  it('восстанавливает время из дат и сохраняет черновик при истечении времени', () => {
    const session = newInterview('local', { ...defaultConfig, duration: 15 }, questions, now)
    const draft = changeInterview(session, { kind: 'text', value: 'Сохранённый текст' }, now + 2000)
    const hydrated = JSON.parse(JSON.stringify(draft))
    expect(remainingTime(hydrated, now + 10_000)).toBe(890_000)
    const expired = expireInterview(hydrated, now + 1_000_000)
    expect(expired.status).toBe('expired')
    expect(expired.endedAt).toBe(now + 900_000)
    expect(expired.answers[questions[0]!.id]).toEqual({ text: 'Сохранённый текст', elapsed: 900_000 })
    expect(changeInterview(expired, { kind: 'text', value: 'После таймера' }, now + 1_050_000)).toBe(expired)
  })

  it('разрешает паузу в учебной тренировке и суммирует время на задании', () => {
    const session = newInterview('local', { ...defaultConfig, mode: 'training', duration: 15 }, questions, now)
    const paused = changeInterview(session, { kind: 'pause' }, now + 5000)
    expect(remainingTime(paused, now + 500_000)).toBe(895_000)
    expect(changeInterview(paused, { kind: 'text', value: 'пауза' }, now + 8000)).toBe(paused)
    const resumed = changeInterview(paused, { kind: 'resume' }, now + 20_000)
    const moved = changeInterview(resumed, { kind: 'move', index: 1 }, now + 22_000)
    const returned = changeInterview(moved, { kind: 'move', index: 0 }, now + 23_000)
    const ended = changeInterview(returned, { kind: 'finish' }, now + 26_000)
    expect(ended.answers[questions[0]!.id]?.elapsed).toBe(10_000)
    expect(interviewElapsed(ended, now + 30_000)).toBe(11_000)
  })

  it('в строгом режиме сохраняет черновики при переходах и допускает только следующее задание', () => {
    const start = newInterview('local', defaultConfig, questions, now)
    const draft = changeInterview(start, { kind: 'text', value: 'Ответ' }, now + 1000)
    const answered = changeInterview(draft, { kind: 'state', state: 'answered' }, now + 2000)
    expect(changeInterview(answered, { kind: 'pause' }, now + 2000)).toBe(answered)
    expect(changeInterview(answered, { kind: 'move', index: 2 }, now + 2000)).toBe(answered)
    const next = changeInterview(answered, { kind: 'move', index: 1 }, now + 3000)
    expect(changeInterview(next, { kind: 'move', index: 0 }, now + 4000)).toBe(next)
    expect(next.answers[questions[0]!.id]).toMatchObject({ text: 'Ответ', state: 'answered' })
  })

  it('фиксирует ответ и позицию за одну операцию и игнорирует повтор для прежнего вопроса', () => {
    const [first, second] = questions
    const session = newInterview('local', defaultConfig, [first!, second!], now)
    const draft = changeInterview(session, { kind: 'text', value: 'Сохранённый ответ' }, now + 1000)
    const action = { kind: 'resolve', itemId: first!.id, response: { kind: 'state', state: 'answered' } } as const
    const next = changeInterview(draft, action, now + 2000)
    expect(next).toMatchObject({ index: 1, status: 'active', answers: { [first!.id]: { text: 'Сохранённый ответ', state: 'answered', elapsed: 2000 } } })
    expect(changeInterview(next, action, now + 2000)).toBe(next)
    const end = changeInterview(next, { kind: 'resolve', itemId: second!.id,
      response: { kind: 'state', state: 'unknown' } }, now + 3000)
    expect(end).toMatchObject({ status: 'completed', endedAt: now + 3000, answers: { [second!.id]: { state: 'unknown' } } })
  })

  it('после последнего учебного разбора завершает сессию, а пропуск завершает её сразу', () => {
    const [item] = questions
    const session = newInterview('local', { ...defaultConfig, mode: 'training' }, [item!], now)
    const reviewed = changeInterview(session, { kind: 'resolve', itemId: item!.id, response: { kind: 'state', state: 'oral' } }, now + 1000)
    expect(reviewed.status).toBe('active')
    expect(changeInterview(reviewed, { kind: 'continue', itemId: item!.id }, now + 2000).status).toBe('completed')
    const skipped = changeInterview(session, { kind: 'resolve', itemId: item!.id, response: { kind: 'state', state: 'skipped' } }, now + 2000)
    expect(skipped).toMatchObject({ status: 'completed', answers: { [item!.id]: { state: 'skipped' } } })
  })

  it('показывает отдельную самооценку, статус пропуска и основание рекомендации', () => {
    const initial = newInterview('local', defaultConfig, questions, now)
    const oral = changeInterview(initial, { kind: 'state', state: 'oral' }, now)
    const next = changeInterview(oral, { kind: 'move', index: 1 }, now)
    const skipped = changeInterview(next, { kind: 'state', state: 'skipped' }, now)
    const ended = changeInterview(skipped, { kind: 'finish', interrupted: true }, now + 1800)
    const result = changeInterview(ended, { kind: 'grade', id: questions[0]!.id, grade: 1 }, now + 2000)
    expect(result.status).toBe('interrupted')
    expect(summarizeInterview(result)).toMatchObject({ answered: 1, skipped: 1, pass: 0, fail: 0, self: [0, 1, 0, 0] })
    expect(interviewRecommendations(result).some(({ reasons }) => reasons.has('Самооценка'))).toBe(true)
    expect(interviewRecommendations(result).some(({ reasons }) => reasons.has('Пропущено'))).toBe(true)
    const retry = newInterview('local', result.config, result.items, now + 5000)
    expect(retry.id).not.toBe(result.id)
    expect(retry.items).toEqual(result.items)
    expect(retry.answers).toEqual({})
  })

  it('исключает «Не знаю» из ожидающих самооценки и учитывает ранее записанную оценку', () => {
    const item = questions[0]!
    const start = newInterview('local', defaultConfig, [item], now)
    const finished = changeInterview(start, { kind: 'resolve', itemId: item.id,
      response: { kind: 'state', state: 'unknown' } }, now + 12_500)
    expect(summarizeInterview(finished)).toMatchObject({ unknown: 1, pending: 0, self: [0, 0, 0, 0] })
    expect(changeInterview(finished, { kind: 'grade', id: item.id, grade: 1 }, now + 14_000)).toBe(finished)
    const legacy = { ...finished, answers: { [item.id]: { ...finished.answers[item.id], grade: 0 as const } } }
    expect(validSession(legacy, 'local')).toBe(true)
    expect(summarizeInterview(legacy)).toMatchObject({ unknown: 1, pending: 0, self: [1, 0, 0, 0] })
    expect(timeLabel(interviewElapsed(finished, now + 20_000))).toBe('0:12')
    expect(timeLabel(999)).toBe('0:00')
  })

  it('сохраняет снимок кода, ошибки и различает сбой среды и неправильное решение', () => {
    const item = interviewCatalog.find(({ kind, checking }) => kind === 'coding' && checking === 'automatic')!
    const draft = newInterview('local', { ...defaultConfig, format: 'coding' }, [item], now)
    const outcome = boundedSubmission({ source: 'const result = 1', tests: [{ passed: true, mutated: false, actual: '1' }] })
    const submitted = changeInterview(draft, { kind: 'submit', submission: outcome }, now + 2000)
    expect(submitted.answers[item.id]).toMatchObject({ state: 'answered', objective: 'pass', submission: outcome })
    expect(changeInterview(submitted, { kind: 'source', value: 'новый код' }, now + 3000)).toBe(submitted)
    expect(codingOutcome({ source: '', error: { kind: 'platform', message: 'Сбой' } })).toBe('unavailable')
    expect(codingOutcome({ source: '', error: { kind: 'syntax', message: 'Ошибка' } })).toBe('fail')
  })

  it('отбрасывает повреждённые записи, чужого владельца и слишком длинные ответы', () => {
    const initial = newInterview('local', defaultConfig, questions, now)
    expect(validSession({ ...initial, index: 100 }, 'local')).toBe(false)
    expect(validSession({ ...initial, answers: { [questions[0]!.id]: { text: 'x'.repeat(6001) } } }, 'local')).toBe(false)
    expect(validSession({ ...initial, answers: { unknown: { text: 'тест' } } }, 'local')).toBe(false)
    expect(validSession(initial, 'different')).toBe(false)
  })
})

describe('Локальные записи и облачная очередь', () => {
  beforeEach(() => localStorage.clear())

  it('не меняет позицию при отказе хранилища и восстанавливает сохранённый результат из офлайн-очереди', () => {
    let quotaExceeded = false
    const storage: Storage = {
      get length() { return localStorage.length },
      key: (index) => localStorage.key(index),
      getItem: (key) => localStorage.getItem(key),
      removeItem: (key) => localStorage.removeItem(key),
      clear: () => localStorage.clear(),
      setItem(key, value) {
        if (quotaExceeded) throw new DOMException('Storage full', 'QuotaExceededError')
        localStorage.setItem(key, value)
      },
    }
    const repo: InterviewRepository = { async load() { return [] }, async save(entry) { return entry } }
    const options = { owner: 'account', namespace: 'device', storage, repository: repo, online: () => false, now: () => now }
    const store = createInterviewStore(options)
    const [item] = questions
    const session = newInterview('account', defaultConfig, [item!], now)
    expect(store.add(session)).toBe(true)
    expect(store.change(session.id, { kind: 'text', value: 'Ответ без сети' })).toBe(true)
    const resolve = { kind: 'resolve', itemId: item!.id, response: { kind: 'state', state: 'answered' } } as const
    quotaExceeded = true
    expect(store.change(session.id, resolve)).toBe(false)
    expect(store.state.getState().entries[session.id]?.session.status).toBe('active')
    quotaExceeded = false
    expect(store.change(session.id, resolve)).toBe(true)
    expect(store.state.getState().status).toBe('offline')
    expect(createInterviewStore(options).state.getState().entries[session.id]).toMatchObject({ pending: true,
      session: { status: 'completed', answers: { [item!.id]: { state: 'answered', text: 'Ответ без сети' } } },
    })
    store.start()()
  })

  it('восстанавливает итог при перезагрузке до подтверждения отправки', async () => {
    let markSent!: (entry: RemoteInterview) => void
    let acknowledge!: (entry: RemoteInterview) => void
    const sent = new Promise<RemoteInterview>((resolve) => { markSent = resolve })
    const acknowledged = new Promise<RemoteInterview>((resolve) => { acknowledge = resolve })
    const repo: InterviewRepository = {
      async load() { return [] },
      save(entry) { markSent(entry); return acknowledged },
    }
    const options = { owner: 'account', namespace: 'device', storage: localStorage, repository: repo, online: () => true, now: () => now }
    const store = createInterviewStore(options)
    const [item] = questions
    const session = newInterview('account', defaultConfig, [item!], now)
    const stop = store.start()
    store.add(session)
    store.change(session.id, { kind: 'text', value: 'Сохранён до ответа сервера' })
    store.change(session.id, { kind: 'resolve', itemId: item!.id, response: { kind: 'state', state: 'answered' } })
    const flushing = store.sync()
    const request = await sent
    stop()
    expect(createInterviewStore(options).state.getState().entries[session.id]).toMatchObject({ pending: true,
      revision: request.revision, session: { status: 'completed', answers: { [item!.id]: { text: 'Сохранён до ответа сервера' } } },
    })
    acknowledge(request)
    await flushing
  })

  it('переоткрывает сохранённый набор, сохраняет обычные записи и разделяет аккаунты', () => {
    localStorage.setItem('frontend-lab-progress', '{"existing":3}')
    localStorage.setItem('frontend-lab-practice:v1:local:draft:sample', '{"code":"original"}')
    const options = { owner: 'local', namespace: 'local', storage: localStorage, now: () => now }
    const first = createInterviewStore(options)
    const session = newInterview('local', defaultConfig, questions, now)
    expect(first.add(session)).toBe(true)
    first.change(session.id, { kind: 'text', value: 'Новый ответ' })
    const recovered = createInterviewStore(options).state.getState().entries[session.id]!.session
    expect(recovered.items).toEqual(session.items)
    expect(recovered.answers[questions[0]!.id]?.text).toBe('Новый ответ')
    expect(createInterviewStore({ ...options, owner: 'account', namespace: 'account' }).state.getState().entries).toEqual({})
    expect(localStorage.getItem('frontend-lab-progress')).toBe('{"existing":3}')
    expect(localStorage.getItem('frontend-lab-practice:v1:local:draft:sample')).toBe('{"code":"original"}')
  })

  it('повторно отправляет офлайн-данные после входа и сохраняет обе версии при конфликте', async () => {
    let remote: RemoteInterview | undefined
    let connected = false
    const repo: InterviewRepository = {
      async load() { return remote ? [remote] : [] },
      async save(operation, base) {
        if (!remote || remote.revision === base) remote = operation
        return remote
      },
    }
    const session = newInterview('account', defaultConfig, questions, now)
    const options = { owner: 'account', storage: localStorage, repository: repo, online: () => connected, now: () => now }
    const first = createInterviewStore({ ...options, namespace: 'device-1' })
    const stop = first.start()
    first.add(session)
    first.change(session.id, { kind: 'text', value: 'Офлайн' })
    await first.sync()
    expect(first.state.getState().status).toBe('offline')
    stop()
    connected = true
    const next = createInterviewStore({ ...options, namespace: 'device-1' })
    const dispose = next.start()
    await next.sync(true)
    expect(next.state.getState().entries[session.id]?.pending).toBeUndefined()
    const second = createInterviewStore({ ...options, namespace: 'device-2' })
    const cleanup = second.start()
    await second.sync(true)
    expect(second.state.getState().entries[session.id]?.session.answers[questions[0]!.id]?.text).toBe('Офлайн')
    next.change(session.id, { kind: 'finish' })
    await next.sync()
    second.change(session.id, { kind: 'text', value: 'Вторая версия' })
    await second.sync()
    expect(second.state.getState().entries[session.id]?.conflict?.session.status).toBe('completed')
    const copy = second.copyConflict(session.id)
    second.useCloudVersion(session.id, 'stale-revision')
    expect(second.state.getState().entries[session.id]?.conflict?.session.status).toBe('completed')
    second.useCloudVersion(session.id, copy?.previousRevision)
    expect(second.state.getState().entries[session.id]?.session.status).toBe('completed')
    expect(second.state.getState().entries[copy!.id]?.session.answers[questions[0]!.id]?.text).toBe('Вторая версия')
    dispose()
    cleanup()
  })
})
