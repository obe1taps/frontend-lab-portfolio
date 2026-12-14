// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { executeInGuest } from '@/shared/lib/code-execution/quickjs'
import { compileTypeScript } from '@/shared/lib/typescript-playground/compiler'
import { typescriptLessons } from '@/entities/curriculum/typescript'
import { findPracticeTask, practiceTasks } from './catalog'
import { prepareExecution } from './execution'
import { getTypeScriptTask, typeScriptTaskIds } from './typescript-catalog'
import { expansionSubmissions } from './typescript-expansion.fixtures'

const alternatives = {
  'ts-base-price': ["const total = (price: number, count: number): number => count * price", "const total = (price: number | string, count: number) => Number(price) * count"],
  'ts-base-status': ["type Status = keyof { idle: 0; loading: 0; done: 0 }; let status: Status = 'idle'; status = 'loading'", "type Status = string; let status: Status = 'idle'; status = 'loading'"],
  'ts-base-external': ["const clean = (value: unknown) => { if (typeof value !== 'string') return ''; return value.trim() }", "const clean = (value: string) => value.trim()"],
  'ts-object-catalog': ["type Card = { id: number; title: string; description?: string }; const cards: Array<Card> = [{ id: 7, title: 'HTML' }]", "type Card = { id: string; title: string }; const cards: Card[] = []"],
  'ts-object-combine': ["interface Row { name: string; revision: number }; const row: Row = { revision: 0, name: '' }", "const row = { name: 'Запись', revision: '2' }"],
  'ts-object-load-alternative': ["interface OK { status: 'success'; items: Array<number> }; interface Failure { status: 'error'; message: string }; type ResponseData = Failure | OK", "type ResponseData = { status: string; items?: number[]; message?: string }"],
  'ts-fn-optional-suffix': ["const label = (name: string, suffix?: string): string => name + (suffix ?? '')", "const label = (name: string, suffix: string) => name + suffix"],
  'ts-fn-custom-format': ["interface Formatter { (price: number): string }; const showPrice = (price: number, render: Formatter) => render(price)", "type Formatter = (price: number) => string; function showPrice(price: string, fn: Formatter) { return fn(Number(price)) }"],
  'ts-fn-async-order': ["const title = (order: Promise<number>): Promise<string> => order.then(id => 'Заказ ' + id)", "async function title(order: number) { return 'Заказ ' + order }"],
  'ts-generic-pair': ["const pair = <T>(left: T, right: T): readonly [T, T] => [left, right]", "function pair<T>(a: T, b: T): T[] { return [a, b] }"],
  'ts-generic-field': ["const read = <T, K extends keyof T>(entry: T, key: K) => entry[key]", "function read<T>(entry: T, key: keyof T): T[keyof T] { return entry[key] }"],
  'ts-generic-patch': ["import type { Profile } from './profile'; type ProfilePatch = { [K in 'name' | 'email']?: Profile[K] }", "import type { Profile } from './profile'; type ProfilePatch = Partial<Profile>"],
  'ts-guard-label': ["function format(value: string | number) { if (typeof value === 'string') return value.trim(); return value.toString() }", "function format(value: any): string { return String(value).trim() }"],
  'ts-guard-visibility': ["type Load = {status:'loading'} | {status:'ready';rows:string[]} | {status:'error';message:string}; function rowCount(load: Load) { switch (load.status) { case 'ready': return load.rows.length; default: return null } }", "type Load = {status: string; rows?: string[]}; const rowCount = (load: Load): number | null => load.rows?.length ?? null"],
  'ts-guard-unknown-request': ["interface Product { id: number; title: string }; const isProduct = (value: unknown): value is Product => value !== null && typeof value === 'object' && 'id' in value && 'title' in value && typeof value.id === 'number' && typeof value.title === 'string'", "type Product = { id: number; title: string }; function isProduct(value: unknown): boolean { return !!value }"],
} as const

describe('Аудит форматов и контрактов TypeScript', () => {
  const submissions = { ...alternatives, ...expansionSubmissions }
  it('расширяет каталог до 56 заданий и сохраняет три профиля строгой проверки TSX', () => {
    const tasks = practiceTasks.filter((task) => task.moduleId === 'typescript')
    expect(tasks).toHaveLength(56)
    expect(typeScriptTaskIds.slice().sort()).toEqual(Object.keys(submissions).sort())
    expect(tasks.filter((task) => getTypeScriptTask(task.id)?.runtime)).toHaveLength(33)
    expect(tasks.filter((task) => !getTypeScriptTask(task.id))).toHaveLength(12)
    expect(tasks.every((task) => !!task.hint && task.kind === 'analysis' && !!task.solution)).toBe(true)
    expect(tasks.filter((task) => getTypeScriptTask(task.id)?.framework === 'react').map((task) => task.id)).toEqual([
      'ts-react-badge-props', 'ts-react-input-handler', 'ts-react-state-forms',
    ])
  })

  it.each(Object.entries(submissions))('%s принимает эталон и альтернативу, отклоняет ошибку типов или поведения', async (id, [alternative, invalid]) => {
    const task = findPracticeTask(id)
    const spec = getTypeScriptTask(id)!
    expect(task?.kind).toBe('analysis')
    if (task?.kind !== 'analysis' || !task.solution) throw new Error('No published solution')
    expect(task.moduleId).toBe('typescript')
    expect(spec.checks.length + (spec.runtime?.cases.length ?? 0)).toBeLessThanOrEqual(24)

    for (const source of [task.solution.code, alternative]) {
      const files = { ...spec.starter, 'solution.ts': source }
      const reply = compileTypeScript({ ...spec, files, emit: !!spec.runtime })
      if ('error' in reply) throw new Error(reply.error.message)
      expect(reply.report.diagnostics).toEqual([])
      expect(reply.report.contracts.filter(({ passed }) => !passed)).toEqual([])
      if (spec.runtime) {
        expect(reply.javascript).toBeDefined()
        const results = await executeInGuest(prepareExecution(spec.runtime, reply.javascript!, true))
        expect(results.filter(({ passed }) => !passed), source).toEqual([])
      } else expect(reply.javascript).toBeUndefined()
    }
    const wrong = compileTypeScript({ ...spec, files: { ...spec.starter, 'solution.ts': invalid }, emit: !!spec.runtime })
    if ('error' in wrong) throw new Error(wrong.error.message)
    if (!wrong.report.passed) expect(wrong.javascript).toBeUndefined()
    else {
      expect(spec.runtime, 'Отклонение должно произойти в рантайме').toBeDefined()
      expect(wrong.javascript).toBeDefined()
      const results = await executeInGuest(prepareExecution(spec.runtime!, wrong.javascript!, true))
      expect(results.some(({ passed }) => !passed)).toBe(true)
    }
  }, 15_000)

  it('разрешает константные литералы, но запрещает необоснованные assertions и any', () => {
    const spec = getTypeScriptTask('ts-assertion-widget-config')!
    const shape = "type WidgetConfig = { enabled: boolean; scope: 'guest' | 'member' };"
    const value = "{ recap: { enabled: true, scope: 'guest' }, sync: { enabled: false, scope: 'member' } }"
    const check = (code: string) => compileTypeScript({ ...spec, files: { 'solution.ts': code }, emit: false })
    expect(check(shape + 'const widgets = ' + value + ' as const satisfies Record<string, WidgetConfig>')).toMatchObject({ report: { passed: true } })
    expect(check(shape + 'const widgets = ' + value + ' as any')).toMatchObject({ report: {
      passed: false, diagnostics: expect.arrayContaining([expect.objectContaining({ code: 'FL1002' }), expect.objectContaining({ code: 'FL1003' })]),
    } })
  })

  it('подтверждает результат компиляции каждого варианта интерактивных примеров', () => {
    const examples = typescriptLessons.flatMap(({ sections }) => sections.flatMap(({ blocks }) =>
      blocks.filter((block) => block.kind === 'type-example')))
    expect(examples).toHaveLength(2)
    for (const example of examples) {
      expect(new Set(example.variants.map(({ label }) => label)).size).toBe(example.variants.length)
      for (const variant of example.variants) {
        expect(compileTypeScript({ files: { 'solution.ts': variant.code }, checks: [], bindings: [], emit: false }), variant.label)
          .toMatchObject({ report: { passed: variant.passes } })
      }
    }
  })

  it('не принимает корректную сигнатуру с ошибочной логикой', async () => {
    const spec = getTypeScriptTask('ts-guard-unknown-request')!
    const files = { 'solution.ts': 'type Product = { id: number; title: string }; function isProduct(_: unknown): _ is Product { return true }' }
    const reply = compileTypeScript({ ...spec, files, emit: true })
    if ('error' in reply || !reply.javascript) throw new Error('The signature should compile')
    expect(reply.report.passed).toBe(true)
    const results = await executeInGuest(prepareExecution(spec.runtime!, reply.javascript, true))
    expect(results.some(({ passed }) => passed)).toBe(true)
    expect(results.some(({ passed }) => !passed)).toBe(true)
  })
})
