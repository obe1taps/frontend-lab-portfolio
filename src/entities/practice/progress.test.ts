import { beforeEach, describe, expect, it, vi } from 'vitest'
import { practiceTasks } from './catalog'
import { createPracticePrompt } from './feedback'
import { createPracticeProgress, isDraftConflict, practiceNamespace, repeatDraftKey, type DraftVersion, type PracticeAttempt, type PracticeRepository } from './progress'
import { practiceSummary } from './selectors'
import { readPlaygroundFiles, serializePlaygroundFiles } from './playground-files'
import { getPlaygroundTask } from './playground-catalog'
import { getTypeScriptTask } from './typescript-catalog'

const key = 'order-total'
const exercise = practiceTasks.find((task) => task.id === key)!
const manual = practiceTasks.find((task) => task.kind === 'analysis')!
const valid = { passed: true, actual: '440', mutated: false }
const invalid = { passed: false, actual: '0', mutated: false }
const remoteVersion = { code: 'облако', revision: 'cloud', updatedAt: new Date().toISOString() }

function mockCloud(initial: Record<string, DraftVersion> = {}) {
  const drafts = { ...initial }
  const attempts: PracticeAttempt[] = []
  const load = vi.fn<PracticeRepository['load']>(async () => ({ drafts: { ...drafts }, attempts: [...attempts] }))
  const saveDraft = vi.fn<PracticeRepository['saveDraft']>(async (id, draft) => {
    if (draft.base === (drafts[id]?.revision ?? null)) drafts[id] = draft
    return drafts[id]
  })
  const saveAttempts = vi.fn<PracticeRepository['saveAttempts']>(async (next) => {
    for (const attempt of next) if (!attempts.some(({ id }) => id === attempt.id)) attempts.push(attempt)
  })
  return { drafts, attempts, load, saveDraft, saveAttempts }
}

beforeEach(() => localStorage.clear())

describe('Черновики и прогресс практики', () => {
  it('отдельно сохраняет повторное решение, снимки обеих попыток и предыдущий успех', async () => {
    const day = '2026-12-03'
    const id = repeatDraftKey(key, day)
    const first = createPracticeProgress({ storage: localStorage, namespace: 'local' })
    first.edit(key, 'const result = 440')
    const original = first.addAttempt(key, 'auto', [valid, valid], { source: 'const result = 440' })!
    first.edit(id, 'const result = 0')
    const repeated = first.addAttempt(key, 'auto', [valid, invalid], { repeatOn: day, source: 'const result = 0' })!
    first.edit(id, 'const result = -1')
    const previousShape = { id: repeated, taskId: key, mode: 'auto', at: new Date().toISOString(), results: [valid, invalid] }
    const oldCacheKey = `frontend-lab-practice:v1:local:attempt:${repeated}`
    expect(localStorage.getItem(oldCacheKey)).toBeNull()
    localStorage.setItem(oldCacheKey, JSON.stringify({ attempt: previousShape, pending: false }))
    first.storageChanged(oldCacheKey)
    expect(await first.attemptSource(repeated, new AbortController().signal)).toBe('const result = 0')
    const restored = createPracticeProgress({ storage: localStorage, namespace: 'local' })
    const { drafts, attempts } = restored.state.getState()
    expect(drafts[key]?.saved?.code).toBe('const result = 440')
    expect(drafts[id]?.saved?.code).toBe('const result = -1')
    expect(await restored.attemptSource(repeated, new AbortController().signal)).toBe('const result = 0')
    expect(await restored.attemptSource(original, new AbortController().signal)).toBe('const result = 440')
    expect(attempts[repeated]?.attempt.repeatOn).toBe(day)
    expect(practiceSummary([exercise], drafts, Object.values(attempts).map((entry) => entry!.attempt))).toMatchObject({ automatic: 1, errors: 1 })
  })
  it('сохраняет независимые черновики в браузере и восстанавливает после перезагрузки', () => {
    const first = createPracticeProgress({ storage: localStorage, namespace: 'local' })
    first.edit(key, 'const result = 1')
    first.edit('other', 'const result = 2')
    const restored = createPracticeProgress({ storage: localStorage, namespace: 'local' })
    expect(restored.state.getState().drafts[key]?.saved?.code).toBe('const result = 1')
    expect(restored.state.getState().drafts.other?.saved?.code).toBe('const result = 2')
    const cloud = createPracticeProgress({ storage: localStorage, namespace: practiceNamespace('project', 'alice') })
    expect(cloud.state.getState().drafts).toEqual({})
  })

  it('восстанавливает очередь после офлайна и изолирует аккаунты', async () => {
    const cloud = mockCloud()
    const namespace = practiceNamespace('project', 'alice')
    const offline = createPracticeProgress({ storage: localStorage, namespace, repository: cloud, online: () => false })
    const stopOffline = offline.start()
    offline.edit(key, 'const result = 440')
    offline.addAttempt(key, 'auto', [valid, invalid])
    stopOffline()
    const bob = createPracticeProgress({ storage: localStorage, namespace: practiceNamespace('project', 'bob'), repository: cloud })
    expect(bob.state.getState().drafts).toEqual({})
    expect(bob.state.getState().attempts).toEqual({})
    const restored = createPracticeProgress({ storage: localStorage, namespace, repository: cloud, online: () => true })
    const stop = restored.start()
    await restored.sync()
    expect(restored.state.getState().drafts[key]?.pending).toBeUndefined()
    expect(cloud.drafts[key]?.code).toBe('const result = 440')
    expect(cloud.attempts).toHaveLength(1)
    stop()
  })

  it('сохраняет обе версии при конфликте и отправляет выбранную на основе облачной ревизии', async () => {
    const cloud = mockCloud({ [key]: remoteVersion })
    const progress = createPracticeProgress({ storage: localStorage, namespace: 'alice', repository: cloud, online: () => true })
    progress.edit(key, 'моя офлайн-версия')
    const stop = progress.start()
    await progress.sync()
    const draft = progress.state.getState().drafts[key]
    expect(draft?.saved?.code).toBe('облако')
    expect(draft?.pending?.code).toBe('моя офлайн-версия')
    expect(isDraftConflict(draft)).toBe(true)
    expect(cloud.saveDraft).not.toHaveBeenCalled()
    progress.resolve(key, true)
    await progress.sync()
    expect(cloud.saveDraft).toHaveBeenCalledWith(key, expect.objectContaining({ base: 'cloud' }), expect.any(AbortSignal))
    expect(cloud.drafts[key]?.code).toBe('моя офлайн-версия')
    stop()
  })

  it('сворачивает ввод в одну отправку черновика и не повторяет сохранённую попытку', async () => {
    vi.useFakeTimers()
    try {
      const cloud = mockCloud()
      const progress = createPracticeProgress({ storage: localStorage, namespace: 'alice', repository: cloud, online: () => true, debounce: 800 })
      const stop = progress.start()
      await progress.sync()
      progress.edit(key, 'a')
      progress.edit(key, 'ab')
      progress.edit(key, 'abc')
      await vi.advanceTimersByTimeAsync(799)
      expect(cloud.saveDraft).not.toHaveBeenCalled()
      await vi.advanceTimersByTimeAsync(1)
      expect(cloud.saveDraft).toHaveBeenCalledTimes(1)
      expect(cloud.drafts[key]?.code).toBe('abc')
      progress.addAttempt(key, 'auto', [valid, invalid])
      await vi.advanceTimersByTimeAsync(1)
      await progress.sync()
      expect(cloud.saveAttempts).toHaveBeenCalledTimes(1)
      stop()
    } finally { vi.useRealTimers() }
  })

  it('считает полное решение, ошибки последней попытки и ручную практику отдельно', () => {
    const progress = createPracticeProgress({ storage: localStorage, namespace: 'local' })
    progress.addAttempt(key, 'auto', [valid])
    const summarize = () => {
      const { drafts, attempts } = progress.state.getState()
      return practiceSummary([exercise, manual], drafts, Object.values(attempts).flatMap((entry) => entry ? [entry.attempt] : []))
    }
    expect(summarize()).toEqual({ total: 2, started: 0, automatic: 0, manual: 0, errors: 0, attempts: 0 })
    progress.addAttempt(key, 'auto', [valid, invalid])
    expect(summarize()).toMatchObject({ started: 1, automatic: 0, errors: 1, attempts: 1 })
    progress.addAttempt(key, 'auto', [valid, valid])
    progress.addAttempt(manual.id, 'manual', [])
    expect(summarize()).toMatchObject({ started: 2, automatic: 1, manual: 1, attempts: 3 })
  })

  it('не лишает решения после расширения набора тестов и восстанавливает старый черновик дословно', () => {
    const progress = createPracticeProgress({ storage: localStorage, namespace: 'local' })
    const taskId = 'loop-full-batches'
    const code = '// Предыдущий шаблон\nlet result = 0'
    localStorage.setItem(`frontend-lab-practice:v1:local:draft:${taskId}`, JSON.stringify({
      saved: { code, revision: 'old', updatedAt: '2026-11-01T00:00:00Z' },
    }))
    const attempt: PracticeAttempt = { id: 'historic', taskId, mode: 'auto', at: '2026-11-01T00:01:00Z', results: [valid, valid, valid] }
    localStorage.setItem('frontend-lab-practice:v1:local:attempt:historic', JSON.stringify({ attempt, pending: false }))
    const restored = createPracticeProgress({ storage: localStorage, namespace: 'local' })
    expect(restored.state.getState().drafts[taskId]?.saved?.code).toBe(code)
    expect(progress.addAttempt(taskId, 'auto', attempt.results)).toBeUndefined()
    expect(practiceSummary(practiceTasks, restored.state.getState().drafts, [attempt])).toMatchObject({ automatic: 1, errors: 0 })
  })

  it('формирует запрос с ошибками и пользовательским кодом', () => {
    const text = createPracticePrompt({
      title: 'Заказ', topic: 'Операторы', description: 'Вычислите сумму', criteria: ['Проверьте ноль'],
      code: 'const result = 0',
      cases: [{ inputs: 'price = 5', expected: '5', result: invalid }],
      errors: [{ kind: 'runtime', message: 'ReferenceError: value' }],
      logs: [{ level: 'warn', text: 'предупреждение' }],
    })
    for (const value of ['Операторы', 'Заказ', 'Вычислите сумму', 'Проверьте ноль', 'const result = 0', 'price = 5', 'ReferenceError: value']) expect(text).toContain(value)
    expect(text).toMatch(/Не показывай готовое решение, пока я сам не попрошу$/)
  })

  it('восстанавливает оба файла после офлайна и синхронизирует выбранную конфликтующую версию целиком', async () => {
    const taskId = 'css-bem-panel'
    const starter = getPlaygroundTask(taskId)!.starter
    const local = { 'index.html': '<article>Локальный</article>', 'styles.css': 'article { padding: 2px }' }
    const remote = { 'index.html': '<article>Облачный</article>', 'styles.css': 'article { padding: 4px }' }
    const namespace = practiceNamespace('project', 'alice')
    const online = () => true
    const cloud = mockCloud({ [taskId]: { ...remoteVersion, code: serializePlaygroundFiles(remote) } })
    const offline = createPracticeProgress({ storage: localStorage, namespace, repository: cloud, online: () => false })
    offline.edit(taskId, serializePlaygroundFiles(local))
    const other = createPracticeProgress({ storage: localStorage, namespace: practiceNamespace('project', 'bob') })
    expect(other.state.getState().drafts[taskId]).toBeUndefined()
    const restored = createPracticeProgress({ storage: localStorage, namespace, repository: cloud, online })
    const stop = restored.start()
    await restored.sync()
    const draft = restored.state.getState().drafts[taskId]
    expect(readPlaygroundFiles(draft?.pending?.code, starter)).toEqual(local)
    expect(readPlaygroundFiles(draft?.saved?.code, starter)).toEqual(remote)
    expect(isDraftConflict(draft)).toBe(true)
    restored.resolve(taskId, true)
    await restored.sync()
    expect(readPlaygroundFiles(cloud.drafts[taskId]?.code, starter)).toEqual(local)
    stop()
  })

  it('открывает старый CSS-черновик в исходном файле и отличает комбинированное решение', () => {
    const id = 'css-cascade-card'
    const task = practiceTasks.find((item) => item.id === id)!
    const spec = getPlaygroundTask(id)!
    const legacy = '.notice { color: navy }\n'
    const progress = createPracticeProgress({ storage: localStorage, namespace: 'local' })
    progress.edit(id, legacy)
    progress.edit(key, 'let result = 8')
    expect(readPlaygroundFiles(progress.state.getState().drafts[id]?.saved?.code, spec.starter)).toEqual({ 'styles.css': legacy })
    expect(progress.state.getState().drafts[key]?.saved?.code).toBe('let result = 8')
    progress.addAttempt(id, 'auto', spec.checks.map(() => valid))
    const summary = () => practiceSummary([task], {}, Object.values(progress.state.getState().attempts).flatMap((item) => item ? [item.attempt] : []))
    expect(summary()).toMatchObject({ automatic: 0, manual: 0 })
    progress.addAttempt(id, 'manual', [])
    expect(summary()).toMatchObject({ automatic: 0, manual: 1 })
  })

  it('синхронизирует TypeScript-файлы и диагностику, сохраняя прежнюю ревизию и изоляцию аккаунтов', async () => {
    const taskId = 'ts-generic-patch'
    const spec = getTypeScriptTask(taskId)!
    const legacy = 'type ProfilePatch = { name?: string; email?: string }'
    const files = readPlaygroundFiles(legacy, spec.starter)
    expect(files['solution.ts']).toBe(legacy)
    expect(files['profile.ts']).toBe(spec.starter['profile.ts'])
    const draftCode = serializePlaygroundFiles({ ...files, 'solution.ts': legacy + '\n' })
    const namespace = practiceNamespace('project', 'alice')
    const cloud = mockCloud({ [taskId]: { ...remoteVersion, code: legacy } })
    const offline = createPracticeProgress({ storage: localStorage, namespace, repository: cloud, online: () => false })
    offline.edit(taskId, draftCode)
    offline.addAttempt(taskId, 'auto', spec.checks.map((_, index) => ({
      passed: false, actual: 'Type mismatch', mutated: false, ...(index === 0 ? {
        typescript: { passed: false, contracts: [], diagnostics: [{ code: 2322, message: 'Type mismatch', file: 'solution.ts', line: 1, column: 4 }] },
      } : {}),
    })))
    const bob = createPracticeProgress({ storage: localStorage, namespace: practiceNamespace('project', 'bob') })
    expect(bob.state.getState().drafts[taskId]).toBeUndefined()
    expect(bob.state.getState().attempts).toEqual({})
    const restored = createPracticeProgress({ storage: localStorage, namespace, repository: cloud, online: () => true })
    const stop = restored.start()
    await restored.sync()
    expect(restored.state.getState().drafts[taskId]?.saved?.code).toBe(legacy)
    expect(isDraftConflict(restored.state.getState().drafts[taskId])).toBe(true)
    restored.resolve(taskId, true)
    await restored.sync()
    expect(cloud.drafts[taskId]?.code).toBe(draftCode)
    expect(cloud.attempts[0]?.results[0]?.typescript?.diagnostics[0]).toMatchObject({ code: 2322, file: 'solution.ts' })
    stop()
  })

  it('не засчитывает комбинированную задачу после одной проверки типов', () => {
    const taskId = 'ts-base-price'
    const task = practiceTasks.find(({ id }) => id === taskId)!
    const spec = getTypeScriptTask(taskId)!
    const base = spec.checks.map(() => valid)
    const runtime = spec.runtime!.cases.map(() => ({ ...invalid, skipped: true }))
    const progress = createPracticeProgress({ storage: localStorage, namespace: 'local' })
    progress.addAttempt(taskId, 'auto', [...base, ...runtime])
    const summary = () => practiceSummary([task], {}, Object.values(progress.state.getState().attempts).flatMap((item) => item ? [item.attempt] : []))
    expect(summary()).toMatchObject({ automatic: 0, errors: 0 })
    progress.addAttempt(taskId, 'auto', [...base, ...runtime.map(() => valid)])
    expect(summary()).toMatchObject({ automatic: 1, errors: 0 })
  })

  it('переносит React-файлы, диагностику и поведение из офлайна между сессиями одного аккаунта', async () => {
    const taskId = 'react-ui-shell'
    const spec = getTypeScriptTask(taskId)!
    const legacy = 'function Panel() { return null }'
    const cloud = mockCloud({ [taskId]: { ...remoteVersion, code: legacy } })
    const alice = practiceNamespace('project', 'alice')
    const code = serializePlaygroundFiles({ ...spec.starter, 'Component.tsx': 'export const Panel = () => null' })
    const offline = createPracticeProgress({ storage: localStorage, namespace: alice, repository: cloud, online: () => false })
    offline.edit(taskId, code)
    offline.addAttempt(taskId, 'auto', [
      { ...valid, typescript: { passed: true, diagnostics: [], contracts: [{ label: 'Props', passed: true, issues: [] }] } },
      ...spec.runtime!.cases.map(() => ({ ...invalid, actual: 'Пустой вывод' })),
    ])
    const restored = createPracticeProgress({ storage: localStorage, namespace: alice, repository: cloud, online: () => true })
    const stop = restored.start()
    await restored.sync()
    expect(readPlaygroundFiles(restored.state.getState().drafts[taskId]?.saved?.code, spec.starter, spec.entryFile)['App.tsx']).toBe(legacy)
    expect(isDraftConflict(restored.state.getState().drafts[taskId])).toBe(true)
    restored.resolve(taskId, true)
    await restored.sync()
    expect(cloud.drafts[taskId]?.code).toBe(code)
    expect(cloud.attempts[0]?.results[0]?.typescript?.contracts[0]?.label).toBe('Props')
    expect(cloud.attempts[0]?.results[1]?.actual).toBe('Пустой вывод')
    const bob = createPracticeProgress({ storage: localStorage, namespace: practiceNamespace('project', 'bob') })
    expect(bob.state.getState().drafts[taskId]).toBeUndefined()
    expect(bob.state.getState().attempts).toEqual({})
    stop()
  })
})
