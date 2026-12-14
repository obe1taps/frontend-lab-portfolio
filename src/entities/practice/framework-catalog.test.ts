import { describe, expect, it } from 'vitest'
import { executeInGuest } from '@/shared/lib/code-execution/quickjs'
import { compileTypeScript } from '@/shared/lib/typescript-playground/compiler'
import { loadCompilerLibraries } from '@/shared/lib/typescript-playground/framework-compiler-libs'
import type { TypeScriptRequest } from '@/shared/lib/typescript-playground/protocol'
import { findPracticeTask, practiceTasks } from './catalog'
import { automaticCaseCount, prepareExecution } from './execution'
import { frameworkTaskIds, getFrameworkTask } from './framework-catalog'
import { readPlaygroundFiles, serializePlaygroundFiles } from './playground-files'
import { checkRenderedMarkup } from './render-checks'
import type { TypeScriptTask } from './typescript-catalog'

const reactLibraries = loadCompilerLibraries('react')
const reduxLibraries = loadCompilerLibraries('redux')

async function compile(request: TypeScriptRequest) {
  return compileTypeScript(request, await (request.framework === 'redux' ? reduxLibraries : reactLibraries))
}

async function assess(task: TypeScriptTask, files: Record<string, string>) {
  const compiled = await compile({ ...task, files, emit: !!task.runtime })
  if ('error' in compiled) throw new Error(compiled.error.message)
  if (!compiled.javascript || !task.runtime) return { report: compiled.report, results: [] }
  const runtime = task.runtime
  const results = await executeInGuest({
    ...prepareExecution(runtime, compiled.javascript, true), framework: task.framework, renderMarkup: !!task.renderChecks,
  })
  return {
    report: compiled.report,
    results: results.map((result, index) => task.renderChecks?.[index]
      ? checkRenderedMarkup(result, task.renderChecks[index]!, runtime.cases[index]!) : result),
  }
}

const samples: Record<string, { alternative: string; incorrect: string; behavior?: boolean }> = {
  'react-ui-heading': {
    alternative: 'import React from "react"; const CourseHeading = (props: { title: string }) => React.createElement("h2", null, props.title); const page = <CourseHeading title="CSS"/>;',
    incorrect: 'function CourseHeading({ title }: { title: string }) { return <h1>CSS</h1> } const page = <CourseHeading title="CSS"/>;',
    behavior: true,
  },
  'react-ui-shell': {
    alternative: 'import type { PropsWithChildren } from "react"; const Panel = (p: PropsWithChildren<{ title: string }>) => <article><header>{p.title}</header><div>{p.children}</div></article>; const panel = <Panel title="Панель"><b>Вложение</b></Panel>;',
    incorrect: 'import type { ReactNode } from "react"; const Panel = (p: {title:string;children:ReactNode}) => <article>{p.title}</article>; const panel = <Panel title="Панель"><b>Вложение</b></Panel>;',
    behavior: true,
  },
  'react-condition-empty': {
    alternative: 'export const ListInfo = ({ items }: { items: string[] }) => <p>{items.length ? `Количество: ${items.length}` : "Ничего не найдено"}</p>;',
    incorrect: 'const ListInfo = ({ items }: { items: string[] }) => <p>{items.length}</p>;',
    behavior: true,
  },
  'react-list-course': {
    alternative: 'const Topics = ({ topics }: { topics: { id: string; title: string }[] }) => <div role="list">{topics.map(row => <p key={row.id} role="listitem">{row.title}</p>)}</div>;',
    incorrect: 'const Topics = ({ topics }: { topics: { id: string; title: string }[] }) => <ul>{topics.slice().reverse().map(row => <li key={row.id}>{row.title}</li>)}</ul>;',
    behavior: true,
  },
  'react-context-language': {
    alternative: 'import { createContext, use } from "react"; const Language = createContext("ru"); const Label = () => <strong>{use(Language)}</strong>;',
    incorrect: 'import { createContext } from "react"; const Language = createContext("ru"); const Label = () => <strong>en</strong>;',
    behavior: true,
  },
  'react-router-loading-panel': {
    alternative: 'type State = { status: "loading" } | { status: "error" } | { status: "success"; text: string }; function Status({ load }: { load: State }) { return <section>{load.status === "success" ? load.text : { loading: "Подождите", error: "Не удалось открыть документ" }[load.status]}</section> }',
    incorrect: 'type State = { status: "loading" } | { status: "error" } | { status: "success"; text: string }; function Status({ load }: { load: State }) { return <p>{load.status === "success" ? load.text : "Ожидание"}</p> }',
    behavior: true,
  },
  'ts-react-badge-props': {
    alternative: 'const Badge = (props: { label: string } & Partial<{ active: boolean }>) => <b aria-pressed={props.active}>{props.label}</b>;',
    incorrect: 'function Badge({label, active}: { label?: string; active: string }) { return <span>{label}{active}</span> }',
  },
  'ts-react-input-handler': {
    alternative: 'import type { ChangeEventHandler } from "react"; const Search = ({ onQuery }: { onQuery(value: string): void }) => { const update: ChangeEventHandler<HTMLInputElement> = ({currentTarget}) => onQuery(currentTarget.value); return <input onChange={update}/> };',
    incorrect: 'const Search = ({ onQuery }: { onQuery(value: HTMLInputElement): void }) => <input onChange={e => onQuery(e.currentTarget)}/>;',
  },
  'ts-react-state-forms': {
    alternative: 'type State = { status: "editing" } | { status: "saved"; id: number }; const Result = ({ state }: {state: State}) => <output>{state.status === "saved" ? `Номер: ${state.id}` : "Черновик"}</output>;',
    incorrect: 'type State = { status: "editing" } | { status: "saved"; id: number }; const Result = ({ state }: {state: State}) => <output>{state.status === "saved" ? 0 : "Черновик"}</output>;',
    behavior: true,
  },
  'rtk-cart-slice': {
    alternative: 'import {createSlice, type PayloadAction} from "@reduxjs/toolkit"; const cart = createSlice({name:"basket", initialState:{count:0}, reducers:{ add: ({count}, {payload}:PayloadAction<number>) => ({count:count+payload}) }});',
    incorrect: 'import {createSlice, type PayloadAction} from "@reduxjs/toolkit"; const cart = createSlice({name:"basket", initialState:{count:0}, reducers:{ add: (state, {payload}:PayloadAction<number>) => ({count:payload}) }});',
    behavior: true,
  },
  'rtk-configure-tree': {
    alternative: 'import { configureStore, combineReducers } from "@reduxjs/toolkit"; import { cart, ui } from "./slice"; const store = configureStore({ reducer: combineReducers({ui:ui.reducer,cart:cart.reducer}) }); const action = cart.actions.add(); store.dispatch(action); const { cart: { count } } = store.getState();',
    incorrect: 'import { configureStore } from "@reduxjs/toolkit"; import { cart, ui } from "./slice"; const store = configureStore({reducer:{ui:ui.reducer,cart:cart.reducer}}); const count = store.getState().cart.count;',
    behavior: true,
  },
  'rtk-selector-derived': {
    alternative: 'import { createSelector } from "@reduxjs/toolkit"; const selectCount = createSelector([(s: {cart:{ids:readonly string[]}}) => s.cart.ids], ids => ids.length);',
    incorrect: 'const selectCount = (s: {cart:{ids:string[]}}) => new Set(s.cart.ids).size;',
    behavior: true,
  },
  'rtk-react-typed-reads': {
    alternative: 'import { configureStore } from "@reduxjs/toolkit"; import { useSelector, type TypedUseSelectorHook } from "react-redux"; const store = configureStore({ reducer: {settings: (s={theme:"light"}) => s} }); type RootState=ReturnType<typeof store.getState>; const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;',
    incorrect: 'import { configureStore } from "@reduxjs/toolkit"; import { useSelector } from "react-redux"; const store = configureStore({ reducer: {settings: (s={theme:"light"}) => s} }); const useAppSelector = useSelector;',
  },
}

function sourceFiles(task: TypeScriptTask, source?: string) {
  return Object.fromEntries(Object.entries({ ...task.starter, ...(source ? { [task.entryFile!]: source } : {}) })
    .filter(([name]) => !name.endsWith('.css')))
}

describe('Аудит React, Redux Toolkit и связанных заданий TSX', () => {
  it('сохраняет ID и учитывает каждый автоматизированный ID один раз', () => {
    expect(new Set(frameworkTaskIds)).toEqual(new Set(Object.keys(samples)))
    expect(practiceTasks.filter((task) => task.moduleId === 'react')).toHaveLength(24)
    expect(practiceTasks.filter((task) => task.moduleId === 'redux-toolkit')).toHaveLength(12)
    expect(practiceTasks.filter((task) => task.moduleId === 'testing')).toHaveLength(12)
    const automated = practiceTasks.filter((task) => automaticCaseCount(task) > 0)
    expect(new Set(automated.map(({ id }) => id)).size).toBe(263)
    expect(practiceTasks).toHaveLength(405)
  })

  it.each(Object.entries(samples))('%s принимает эталон и альтернативу, но отклоняет ошибку', async (id, sample) => {
    const task = getFrameworkTask(id)!
    const material = findPracticeTask(id)
    if (material?.kind !== 'analysis' || !material.solution) throw new Error('Missing reference')
    for (const code of [material.solution.code, sample.alternative]) {
      const outcome = await assess(task, sourceFiles(task, code))
      expect(outcome.report.passed, JSON.stringify(outcome.report)).toBe(true)
      expect(outcome.results.filter(({ passed }) => !passed)).toEqual([])
      expect(outcome.results).toHaveLength(task.runtime?.cases.length ?? 0)
    }
    const wrong = await assess(task, sourceFiles(task, sample.incorrect))
    if (sample.behavior) {
      expect(wrong.report.passed, JSON.stringify(wrong.report)).toBe(true)
      expect(wrong.results.some(({ passed }) => !passed)).toBe(true)
    } else {
      expect(wrong.report.passed).toBe(false)
    }
    const starter = await assess(task, sourceFiles(task))
    expect(starter.report.passed && starter.results.every(({ passed }) => passed)).toBe(false)
  }, 15_000)

  it('разрешает реальный вложенный JSX и импорт TSX, хранит прежние черновики и стили', async () => {
    const task = getFrameworkTask('react-ui-shell')!
    const files = {
      'App.tsx': task.starter['App.tsx']!,
      'Component.tsx': 'import type { ReactNode } from "react"; import { header } from "./content"; export function Panel({title, children}: {title:string;children:ReactNode}) { return <section>{header(title)}{children}</section> }',
      'content.jsx': '/** @param {string} name */\nexport const header = name => <h2>{name}</h2>;',
    }
    expect(readPlaygroundFiles('старое решение', task.starter, task.entryFile)['App.tsx']).toBe('старое решение')
    expect(readPlaygroundFiles(serializePlaygroundFiles(files), { ...task.starter, 'content.jsx': '' })).toEqual(files)
    const outcome = await assess(task, files)
    expect(outcome.report.passed, JSON.stringify(outcome.report)).toBe(true)
    expect(outcome.results.every(({ passed }) => passed)).toBe(true)
  })

  it('блокирует неразрешённый импорт и показывает ошибку в исходном TSX-файле', async () => {
    const req = { framework: 'react', entryFile: 'App.tsx', bindings: ['App'], checks: [], emit: true } as const
    const unsupported = await compile({ ...req, files: { 'App.tsx': 'import { createRoot } from "react-dom/client"; const App = () => <div>{createRoot.length}</div>;' } })
    expect(unsupported).toMatchObject({ report: { passed: false, diagnostics: [{ code: 'FL1004', file: 'App.tsx', line: 1 }] } })
    const syntax = await compile({ ...req, files: { 'App.tsx': 'const App = () => <strong>' } })
    expect(syntax).toMatchObject({ report: { passed: false, diagnostics: expect.arrayContaining([expect.objectContaining({ file: 'App.tsx' })]) } })
    const huge = await compile({ ...req, files: { 'App.tsx': 'x'.repeat(32_001) } })
    expect(huge).toHaveProperty('error.kind', 'platform')
    const many = await compile({ ...req, files: { 'App.tsx': '', ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`part${i}.ts`, ''])) } })
    expect(many).toHaveProperty('error.kind', 'platform')
  })

  it('выполняет начальные Hooks, сбрасывает состояние между случаями и изолирует браузерные API', async () => {
    const code = `
      const { react: R, renderToStaticMarkup: render } = __labPackages;
      const context = R.createContext('fallback');
      let cases = 0;
      function useNumber() {
        const [value] = R.useState(() => ++cases);
        const ref = R.useRef('ref');
        const cb = R.useCallback(() => ref.current, []);
        return R.useMemo(() => R.isValidElement(R.createElement('p')) && [value, cb()], [value, cb]);
      }
      function App() {
        const current = R.useContext(context);
        const info = useNumber();
        R.useEffect(() => { throw new Error('effect must not run'); }, []);
        return R.createElement('p', null, [current, ...info, [typeof document, typeof localStorage, typeof fetch, typeof supabase].join(',')].join(' '));
      }`
    const results = await executeInGuest({
      framework: 'react', renderMarkup: true, code,
      entry: 'render(R.createElement(context.Provider, { value: language }, R.createElement(App)))',
      cases: [{ setup: "const language = 'ru';" }, { setup: "const language = 'en';" }],
    })
    expect(results.map(({ markup }) => markup)).toEqual([
      '<p>ru 1 ref undefined,undefined,undefined,undefined</p>', '<p>en 1 ref undefined,undefined,undefined,undefined</p>',
    ])
  })

  it('завершает цикл во время React-рендера, возвращает ошибку React и затем запускается снова', async () => {
    const run = (body: string) => executeInGuest({
      framework: 'react', renderMarkup: true, code: `function App() { ${body} }`,
      entry: '__labPackages.renderToStaticMarkup(__labPackages.react.createElement(App))',
      cases: [{ setup: '' }],
    })
    expect(await run('while (true) {}')).toMatchObject([{ error: { kind: 'timeout' } }])
    expect(await run('throw new Error("Ой")')).toMatchObject([{ error: { kind: 'runtime', message: 'Error: Ой' } }])
    expect(await run('return __labPackages.react.createElement("p", null, "Работает")')).toMatchObject([{ markup: '<p>Работает</p>' }])
  })

  it('Redux обрабатывает детерминированный Promise thunk, включая отказ и исходное состояние', async () => {
    const code = `
      const { configureStore, createSlice } = __labPackages;
      const slice = createSlice({ name: 'load', initialState: { status: 'idle' }, reducers: {
        pending: (state) => { state.status = 'loading'; },
        success: (state, action) => { state.status = action.payload; },
        error: (state) => { state.status = 'error'; },
      }});
      const store = configureStore({ reducer: slice.reducer });
      const before = store.getState();
      const request = () => allowed ? Promise.resolve('success') : Promise.reject(new Error('offline'));
      async function run() {
        const promise = store.dispatch(async (dispatch) => {
          dispatch(slice.actions.pending());
          try { dispatch(slice.actions.success(await request())); }
          catch { dispatch(slice.actions.error()); }
        });
        const pending = store.getState().status;
        await promise;
        return before.status + ',' + pending + ',' + store.getState().status;
      }`
    const results = await executeInGuest({
      framework: 'redux', code, entry: 'run()', cases: [
        { setup: 'const allowed = true;', promiseResult: true },
        { setup: 'const allowed = false;', promiseResult: true },
      ],
    })
    expect(results.map(({ value }) => value)).toEqual(['"idle,loading,success"', '"idle,loading,error"'])
  })
})
