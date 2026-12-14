import release from '@jitl/quickjs-singlefile-browser-release-sync'
import { newQuickJSWASMModuleFromVariant, type QuickJSContext, type QuickJSHandle, type QuickJSWASMModule } from 'quickjs-emscripten-core'
import { guestExecutionError } from './errors'
import { maxRenderLength, maxSourceLength, type ConsoleLine, type ExecutionError, type ExecutionRequest, type ExecutionResult } from './protocol'
import { equalJsonText, formatSnapshot, guestSnapshot, type Snapshot } from './values'

let modulePromise: Promise<QuickJSWASMModule> | undefined

export class ExecutionFailure extends Error {
  constructor(readonly detail: ExecutionError) { super(detail.message) }
}
const guestClone = `(() => {
  const clone = (value, seen) => {
    if (typeof value === 'function' || typeof value === 'symbol') throw new TypeError('Значение нельзя клонировать.')
    if (value === null || typeof value !== 'object') return value
    if (seen.has(value)) return seen.get(value)
    if (value instanceof Date) return new Date(value.getTime())
    const array = Array.isArray(value)
    const proto = Object.getPrototypeOf(value)
    if (!array && proto !== null && proto !== Object.prototype) throw new TypeError('Поддерживаются массивы, даты и простые объекты.')
    const copy = array ? new Array(value.length) : {}
    seen.set(value, copy)
    for (const key of Object.keys(value)) Object.defineProperty(copy, key, {
      value: clone(value[key], seen), writable: true, enumerable: true, configurable: true,
    })
    return copy
  }
  Object.defineProperty(globalThis, 'structuredClone', { value: value => clone(value, new Map()) })
  Object.defineProperty(globalThis, 'queueMicrotask', { value: callback => {
    if (typeof callback !== 'function') throw new TypeError('Ожидается функция.')
    Promise.resolve().then(callback)
  } })
})()`
const consoleBridge = `(snapshot, write) => {
  const make = level => (...items) => {
    let count = Math.min(items.length, 8)
    for (let i = 0; i < count; i++) write(level, snapshot(items[i]), i === count - 1)
    if (!count) write(level, '["string",""]', true)
  }
  Object.defineProperty(globalThis, 'console', { value: Object.freeze({
    log: make('log'), warn: make('warn'), error: make('error'),
  }), configurable: false, writable: false })
}`
const checkSharedReferences = `(() => {
  const keys = Object.keys, own = Object.getOwnPropertyDescriptor, SetType = Set
  return (inputs, output) => {
    const source = new SetType(), seen = new SetType()
    const visit = (value, visited, compare) => {
      if (value === null || typeof value !== 'object' || visited.has(value)) return false
      if (compare && source.has(value)) return true
      visited.add(value)
      for (const key of keys(value)) {
        if (visit(own(value, key)?.value, visited, compare)) return true
      }
      return false
    }
    visit(inputs, source, false)
    return visit(output, seen, true)
  }
})()`

function guestError(vm: QuickJSContext, value: QuickJSHandle) {
  const type = vm.typeof(value)
  if (type === 'symbol') return 'Выброшено значение Symbol.'
  if (vm.eq(value, vm.null)) return 'Выброшено: null'
  if (type !== 'object' && type !== 'function') {
    const text = vm.getString(value).slice(0, 670)
    return type === 'string' && text ? text : `Выброшено: ${text || '""'}`
  }
  const message = vm.getProp(value, 'message').consume((handle) => vm.getString(handle).slice(0, 700))
  const name = vm.getProp(value, 'name').consume((handle) => vm.getString(handle).slice(0, 80))
  return [name !== 'undefined' ? name : '', message !== 'undefined' ? message : 'Исключение'].filter(Boolean).join(': ') || 'Исключение'
}

function runCase(wasm: QuickJSWASMModule, request: ExecutionRequest, fixture: ExecutionRequest['cases'][number], limit: number, packages?: string): ExecutionResult {
  let expired = false
  const deadline = performance.now() + limit
  const runtime = wasm.newRuntime({
    memoryLimitBytes: 16 * 1024 * 1024,
    maxStackSizeBytes: 512 * 1024,
    interruptHandler: () => expired ||= performance.now() > deadline,
  })
  const vm = runtime.newContext()
  const logs: ConsoleLine[] = []
  const kept: QuickJSHandle[] = []
  let line = ''
  let emitted = 0

  const hold = (handle: QuickJSHandle) => { kept.push(handle); return handle }
  const describe = (handle: QuickJSHandle) => guestError(vm, handle)
  const unwrap = (result: ReturnType<typeof vm.evalCode>, phase: 'setup' | 'user' | 'result' = 'user') => {
    if (result.error) {
      const message = result.error.consume(describe)
      throw new ExecutionFailure(phase === 'setup' ? { kind: 'checker', message }
        : guestExecutionError(message, expired, phase === 'result' && !request.entry))
    }
    return hold(result.value)
  }
  const invoke = (handle: QuickJSHandle, argument: QuickJSHandle) => {
    const encoded = vm.callFunction(handle, vm.undefined, argument)
    if (encoded.error) throw new ExecutionFailure(guestExecutionError(encoded.error.consume(describe), expired))
    return encoded.value.consume((value) => vm.getString(value))
  }
  let jobBudget = 8_000
  function drainJobs() {
    if (!runtime.hasPendingJob()) return
    const settled = runtime.executePendingJobs(jobBudget)
    if (settled.error) throw new ExecutionFailure(guestExecutionError(settled.error.consume(describe), expired))
    jobBudget -= settled.value
    if (runtime.hasPendingJob()) throw new ExecutionFailure({
      kind: 'environment', reason: 'microtasks', message: 'The checker exceeded its microtask limit.',
    })
  }

  try {
    unwrap(vm.evalCode(guestClone), 'setup')
    const snapshot = unwrap(vm.evalCode(guestSnapshot), 'setup')
    const writer = hold(vm.newFunction('write', (kind, encoded, last) => {
      if (!kind || !encoded || !last || logs.length >= 39 || emitted >= 11_000) return
      const level = vm.getString(kind)
      if (level !== 'log' && level !== 'warn' && level !== 'error') return
      const raw = vm.getString(encoded).slice(0, 10_000)
      let text = '[ограничение вывода]'
      try {
        const value = JSON.parse(raw) as Snapshot
        text = value[0] === 'string' ? value[1] : formatSnapshot(value)
      } catch { /* The output exceeded its limit. */ }
      line = (line ? `${line} ${text}` : text).slice(0, 700)
      if (vm.eq(last, vm.true)) {
        emitted += line.length
        logs.push({ level, text: line })
        line = ''
      }
    }))
    unwrap(vm.callFunction(unwrap(vm.evalCode(consoleBridge), 'setup'), vm.undefined, snapshot, writer), 'setup')

    if (packages) unwrap(vm.evalCode(packages, 'packages.js'), 'setup')
    unwrap(vm.evalCode(`"use strict"; ${fixture.setup}`, 'inputs.js'), 'setup')
    // Keep the original object references in the host. A later reassignment of a guest binding is unrelated.
    const references = fixture.referenceBindings ?? []
    const inputs = references.length
      ? unwrap(vm.evalCode(`[${references.join(', ')}]`), 'setup') : undefined
    const deepAliasCheck = fixture.freshResult === 'deep' && inputs ? unwrap(vm.evalCode(checkSharedReferences), 'setup') : undefined
    unwrap(vm.evalCode(`"use strict";\n${request.code}`, 'solution.js'))
    drainJobs()
    const output = request.entry ?? (fixture.expected === undefined ? 'typeof result === "undefined" ? undefined : result' : 'result')
    let value = unwrap(vm.evalCode(`"use strict"; (${output})`, 'result.js'), 'result')
    drainJobs()
    const state = vm.getPromiseState(value)
    if (state.type === 'pending') throw new ExecutionFailure({
      kind: 'environment', reason: 'unsupported', message: 'The result promise is still pending.',
    })
    if (state.type === 'rejected') throw new ExecutionFailure(guestExecutionError(state.error.consume(describe), expired))
    const promiseMismatch = !!fixture.promiseResult && !!state.notAPromise
    if (!state.notAPromise) value = hold(state.value)
    if (request.renderMarkup) {
      const html = vm.typeof(value) === 'string' ? vm.getString(value) : undefined
      if (html === undefined || html.length > maxRenderLength) throw new ExecutionFailure({
        kind: 'environment', message: 'The rendered markup exceeded its size limit.',
      })
      return { markup: html, logs, passed: true, mutated: false }
    }
    const actual = invoke(snapshot, value)
    const actualSnapshot = JSON.parse(actual) as Snapshot
    const mutated = !!inputs && fixture.originalInputs !== undefined && invoke(snapshot, inputs) !== fixture.originalInputs
    const aliased = !!inputs && (deepAliasCheck
      ? vm.eq(unwrap(vm.callFunction(deepAliasCheck, vm.undefined, inputs, value)), vm.true)
      : fixture.freshResult === 'shallow' && references.some((_, index) =>
        vm.getProp(inputs, index).consume((reference) => vm.eq(reference, value))))
    const matches = fixture.expected === undefined || (fixture.comparison === 'json'
      ? equalJsonText(actualSnapshot, JSON.parse(fixture.expected) as Snapshot) : fixture.expected === actual)
    if (logs.length === 39 || emitted >= 11_000) logs.push({ level: 'warn', text: 'Достигнут лимит вывода.' })
    return {
      value: formatSnapshot(actualSnapshot).slice(0, 1_100), logs, mutated, aliased, promiseMismatch,
      passed: !mutated && !aliased && !promiseMismatch && matches,
    }
  } catch (error) {
    const detail = error instanceof ExecutionFailure ? error.detail : {
      kind: 'platform' as const, message: error instanceof Error ? error.message : 'Unknown execution failure.',
    }
    return { error: detail, logs, mutated: false, passed: false }
  } finally {
    for (const handle of kept.reverse()) handle.dispose()
    vm.dispose()
    runtime.dispose()
  }
}

export async function executeInGuest(request: ExecutionRequest, limit = 300) {
  if (request.code.length > maxSourceLength) throw new ExecutionFailure({ kind: 'environment', message: 'The source exceeded its size limit.' })
  if (!request.cases.length || request.cases.length > 24) throw new ExecutionFailure({ kind: 'checker', message: 'Invalid number of test cases.' })
  modulePromise ??= newQuickJSWASMModuleFromVariant(release)
  const packages = request.framework === 'react' ? import('virtual:playground-runtime/react')
    : request.framework === 'redux' ? import('virtual:playground-runtime/redux') : undefined
  const [wasm, bundle] = await Promise.all([modulePromise, packages])
  return request.cases.map((fixture) => runCase(wasm, request, fixture, limit, bundle?.default))
}
