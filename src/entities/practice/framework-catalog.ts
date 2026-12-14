import type { ExerciseValue, TaskCase } from './model'
import type { RenderCheck, TypeScriptTask } from './typescript-catalog'

type TypedCheck = TypeScriptTask['checks'][number]
type RenderCase = TaskCase & { render: RenderCheck }

function reactTypes(label: string, source: string): TypedCheck {
  return { label, source: `import type { ComponentProps } from 'react';\n${source}` }
}

function renderCase(label: string, props: Readonly<Record<string, ExerciseValue>>, expected: ExerciseValue,
  kind: RenderCheck['kind'] = 'text', selector?: string): RenderCase {
  const expectedLabel = kind === 'distinct' ? 'Два разных сообщения без устаревших данных'
    : kind === 'excludes' ? `Нет текста «${String(expected)}»`
      : kind === 'number' ? `Отображается число ${String(expected)}`
        : kind === 'contains' ? `Есть текст «${String(expected)}»` : undefined
  return { label, inputs: { props }, expected, expectedLabel, render: { kind, selector } }
}

const reactElement = '__labPackages.react.createElement'
const renderMarkup = '__labPackages.renderToStaticMarkup'
const binding = (name: string) => `__lab.__frontendLab_${name}`
const renderComponent = (name: string, props = 'props', children = '') =>
  `${reactElement}(${binding(name)}, ${props}${children && ', ' + children})`

function rendered(
  name: string, checks: readonly TypedCheck[], cases: readonly [RenderCase, ...RenderCase[]],
  settings: Pick<TypeScriptTask, 'starter' | 'bindings' | 'instructions' | 'manual' | 'previewEntry'>,
  tree = renderComponent(name),
): TypeScriptTask {
  return {
    ...settings, framework: 'react', entryFile: 'App.tsx', checks,
    label: settings.manual ? 'React · типы, рендеринг и ручная проверка' : 'React · типы и рендеринг',
    runtime: { cases, entry: `${renderMarkup}(${tree})` }, renderChecks: cases.map(({ render }) => render),
  }
}

function redux(
  entryFile: 'slice.ts' | 'store.ts' | 'selectors.ts', starter: TypeScriptTask['starter'], bindings: readonly string[],
  checks: readonly TypedCheck[], runtime?: TypeScriptTask['runtime'], format = 'проверка типов',
): TypeScriptTask {
  return { framework: 'redux', entryFile, starter, bindings, checks, runtime, label: `Redux Toolkit · ${format}` }
}

const catalog: Readonly<Record<string, TypeScriptTask>> = {
  'react-ui-heading': rendered('CourseHeading', [
    reactTypes('title обязателен и принимает строку', `
      const valid: ComponentProps<typeof CourseHeading> = { title: 'CSS' };
      // @ts-expect-error title обязателен
      const missing: ComponentProps<typeof CourseHeading> = {};
      // @ts-expect-error title — строка
      const wrong: ComponentProps<typeof CourseHeading> = { title: 5 };
    `),
  ], [
    renderCase('Подставляется название курса', { title: 'Основы HTML' }, 'Основы HTML', 'text', ':is(h1,h2,h3,h4,h5,h6,[role="heading"])'),
    renderCase('Спецсимволы остаются текстом', { title: 'CSS < Grid & Flex' }, 'CSS < Grid & Flex', 'text', ':is(h1,h2,h3,h4,h5,h6,[role="heading"])'),
  ], {
    starter: { 'App.tsx': `function CourseHeading({ title }: { title: string }) {
  return <h1>Курс</h1>
}

const page = <CourseHeading title="CSS" />`, 'styles.css': '/* Здесь можно оформить заголовок. */' },
    bindings: ['CourseHeading', 'page'], instructions: 'В page покажите свой пример с CourseHeading. В тестах компонент также получает другие названия.',
    previewEntry: `${renderMarkup}(${binding('page')})`,
  }),
  'react-ui-shell': rendered('Panel', [
    reactTypes('Панель принимает заголовок и вложенный элемент', `
      import type { ReactElement } from 'react';
      const valid: ComponentProps<typeof Panel> = { title: 'Ход работы', children: {} as ReactElement };
    `),
  ], [
    renderCase('Заголовок берётся из props', { title: 'Поиск' }, 'Поиск', 'contains'),
    renderCase('Отображается переданная вложенная разметка', { title: 'Итог', note: 'Выберите раздел.' }, 'Выберите раздел.', 'text', '[data-check="child"]'),
    renderCase('Другая разметка также передаётся в панель', { title: 'Далее', note: 'Новый шаг.' }, 'Новый шаг.', 'text', '[data-check="child"]'),
  ], {
    starter: {
      'App.tsx': `import { Panel } from './Component'

const panel = <Panel title="Прогресс"><p>Начните с урока.</p></Panel>`,
      'Component.tsx': `import type { ReactNode } from 'react'

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section><h2>{title}</h2></section>
}`,
    },
    bindings: ['Panel', 'panel'], instructions: 'Panel можно объявить в App.tsx или импортировать из Component.tsx. В panel покажите пример композиции.',
    previewEntry: `${renderMarkup}(${binding('panel')})`,
  }, renderComponent('Panel', '{ title: props.title }', `${reactElement}('p', { 'data-check': 'child' }, props.note)`)),
  'react-condition-empty': rendered('ListInfo', [
    reactTypes('items принимает массив строк', `
      const valid: ComponentProps<typeof ListInfo> = { items: ['', 'CSS'] };
      // @ts-expect-error ожидается массив строк
      const invalid: ComponentProps<typeof ListInfo> = { items: [1] };
    `),
  ], [
    renderCase('Пустой массив', { items: [] }, 'Ничего не найдено', 'text', 'p'),
    renderCase('Одна строка', { items: ['CSS'] }, 1, 'number'),
    renderCase('Несколько строк, включая пустую', { items: ['HTML', '', 'JS'] }, 3, 'number'),
  ], { starter: { 'App.tsx': 'function ListInfo({ items }: { items: string[] }) {\n  return <p>{items.length}</p>\n}' }, bindings: ['ListInfo'] }),
  'react-list-course': rendered('Topics', [
    reactTypes('Компонент принимает записи с id и title', `
      const valid: ComponentProps<typeof Topics> = { topics: [{ id: '42', title: 'React' }] };
      // @ts-expect-error записи требуется id
      const invalid: ComponentProps<typeof Topics> = { topics: [{ title: 'React' }] };
    `),
  ], [
    renderCase('Заголовки идут в порядке входных записей', { topics: [{ id: 'b', title: 'Redux' }, { id: 'a', title: 'React' }] }, ['Redux', 'React'], 'items', 'li,[role="listitem"]'),
    renderCase('После перестановки виден новый порядок', { topics: [{ id: 'a', title: 'React' }, { id: 'b', title: 'Redux' }] }, ['React', 'Redux'], 'items', 'li,[role="listitem"]'),
    renderCase('Пустой массив не добавляет строку', { topics: [] }, [], 'items', 'li,[role="listitem"]'),
  ], {
    starter: { 'App.tsx': 'function Topics({ topics }: { topics: { id: string; title: string }[] }) {\n  return <ul />\n}' }, bindings: ['Topics'],
    manual: ['Ключ элемента зависит от id записи и сохраняется при изменении порядка.'],
  }),
  'react-context-language': rendered('Label', [
    { label: 'Контекст принимает строковое значение', source: `
      import type { ContextType, ReactNode } from 'react';
      const value: ContextType<typeof Language> = 'fr';
      const result: ReactNode = Label();
    ` },
  ], [
    renderCase('Компонент читает провайдер', { language: 'fr' }, 'fr'),
    renderCase('Ближайший провайдер перекрывает внешний', { language: 'uk' }, 'uk'),
  ], {
    starter: { 'App.tsx': `import { createContext } from 'react'

const Language = createContext('ru')
function Label() {
  return <p>ru</p>
}` }, bindings: ['Language', 'Label'],
  }, `${reactElement}(${binding('Language')}.Provider, { value: 'en' },
    ${reactElement}(${binding('Language')}.Provider, { value: props.language }, ${renderComponent('Label', 'null')}))`),
  'react-router-loading-panel': rendered('Status', [
    reactTypes('Данные доступны только в success', `
      type Load = ComponentProps<typeof Status>['load'];
      const pending: Load = { status: 'loading' };
      const failed: Load = { status: 'error' };
      const done: Load = { status: 'success', text: 'Готово' };
      // @ts-expect-error при успехе требуется text
      const invalid: Load = { status: 'success' };
      // @ts-expect-error в error нет поля text
      const leaked: Load = { status: 'error', text: 'старые данные' };
    `),
  ], [
    renderCase('Показывается текст документа при успехе', { load: { status: 'success', text: 'Динамический документ' } }, 'Динамический документ', 'contains'),
    renderCase('Загрузка и ошибка различимы и скрывают устаревшие данные', { trap: 'Данные другого документа' }, true, 'distinct', '[data-check="state"]'),
  ], {
    starter: { 'App.tsx': `type Load = { status: 'loading' } | { status: 'error' } | { status: 'success'; text: string }

function Status({ load }: { load: Load }) {
  return <p>{load.status}</p>
}` }, bindings: ['Status'],
  }, `'load' in props ? ${renderComponent('Status')} : ${reactElement}('div', null,
    ...['loading', 'error'].map(status => ${reactElement}('div', { key: status, 'data-check': 'state' },
      ${renderComponent('Status', '{ load: { status, text: props.trap } }') })))`),
  'ts-react-badge-props': {
    framework: 'react', entryFile: 'App.tsx', label: 'React · проверка типов', bindings: ['Badge'],
    starter: { 'App.tsx': 'function Badge(props: { label: string }) {\n  return <span>{props.label}</span>\n}' },
    checks: [reactTypes('label обязателен, active — необязательный boolean', `
      type Props = ComponentProps<typeof Badge>;
      const labelOnly: Props = { label: 'Готово' };
      const withFlag: Props = { label: 'Готово', active: false };
      // @ts-expect-error без label контракт нарушен
      const missing: Props = { active: true };
      // @ts-expect-error active принимает boolean
      const wrong: Props = { label: '', active: 'yes' };
      // @ts-expect-error label принимает строку
      const wrongLabel: Props = { label: 42 };
    `)],
  },
  'ts-react-input-handler': {
    framework: 'react', entryFile: 'App.tsx', label: 'React · типы и ручная проверка', bindings: ['Search'],
    starter: { 'App.tsx': 'function Search({ onQuery }: { onQuery: (event: unknown) => void }) {\n  return <input aria-label="Поиск" />\n}' },
    checks: [reactTypes('Компонент принимает callback для текста запроса', `
      const valid: ComponentProps<typeof Search> = { onQuery: (text: string) => text.toUpperCase() };
      // @ts-expect-error callback не получает число
      const invalid: ComponentProps<typeof Search> = { onQuery: (input: number) => input };
    `)],
    manual: ['Отдельный обработчик типизирован для поля ввода и передаёт родителю значение поля строкой.'],
  },
  'ts-react-state-forms': rendered('Result', [
    reactTypes('Только saved требует id', `
      type State = ComponentProps<typeof Result>['state'];
      const editing: State = { status: 'editing' };
      const saved: State = { status: 'saved', id: 0 };
      // @ts-expect-error у saved требуется id
      const missing: State = { status: 'saved' };
      // @ts-expect-error id не относится к editing
      const wrong: State = { status: 'editing', id: 1 };
    `),
  ], [
    renderCase('Сохранённый результат показывает id, включая ноль', { state: { status: 'saved', id: 0 } }, 0, 'number'),
    renderCase('Другой сохранённый id также отображается', { state: { status: 'saved', id: 982 } }, 982, 'number'),
    renderCase('Черновик не показывает id', { state: { status: 'editing', id: 739 } }, '739', 'excludes'),
  ], {
    starter: { 'App.tsx': `type State = { status: 'editing' } | { status: 'saved'; id: number }

function Result({ state }: { state: State }) {
  return <p>{state.status}</p>
}` }, bindings: ['Result'],
  }),
  'rtk-cart-slice': redux('slice.ts', {
    'slice.ts': `import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

const cart = createSlice({
  name: 'cart',
  initialState: { count: 0 },
  reducers: {
    add(state, action: PayloadAction<number>) {
      // Обновите счётчик.
    },
  },
})`,
  }, ['cart'], [{ label: 'Действие add принимает число и создаёт числовой payload', source: `
    const action = cart.actions.add(2);
    type Payload = Assert<Equal<typeof action.payload, number>>;
    // @ts-expect-error payload должен быть числом
    cart.actions.add('2');
  ` }], {
    entry: `(() => {
      const cart = ${binding('cart')};
      const before = cart.reducer(undefined, { type: 'init' });
      const actions = amounts.map(amount => cart.actions.add(amount));
      const after = actions.reduce(cart.reducer, before);
      return { initial: before.count, final: after.count, payloads: actions.map(action => action.payload),
        unknownIgnored: cart.reducer(after, { type: 'unrelated' }) === after };
    })()`,
    cases: [
      { label: 'Начальное состояние и последовательность payload', inputs: { amounts: [2, 5] }, expected: { initial: 0, final: 7, payloads: [2, 5], unknownIgnored: true } },
      { label: 'Ноль, отрицательный и повторный payload', inputs: { amounts: [4, 0, -2, 4] }, expected: { initial: 0, final: 6, payloads: [4, 0, -2, 4], unknownIgnored: true } },
      { label: 'Состояние до первого действия', inputs: { amounts: [] }, expected: { initial: 0, final: 0, payloads: [], unknownIgnored: true } },
    ],
  }, 'типы, reducer и actions'),
  'rtk-configure-tree': { ...redux('store.ts', {
    'store.ts': `import { configureStore } from '@reduxjs/toolkit'
import { cart, ui } from './slice'

const store = configureStore({ reducer: { cart: cart.reducer } })
const count = store.getState().cart.count`,
    'slice.ts': `import { createSlice } from '@reduxjs/toolkit'

export const cart = createSlice({
  name: 'cart', initialState: { count: 0 }, reducers: { add(state) { state.count += 1 } },
})
export const ui = createSlice({
  name: 'ui', initialState: { open: false }, reducers: {},
})`,
  }, ['cart', 'store', 'count'], [{ label: 'Тип Store выводит ветки и принимает действие cart', source: `
    const state = store.getState();
    const current: number = state.cart.count;
    const toggle: boolean = state.ui.open;
    const read: number = count;
    store.dispatch(cart.actions.add());
    // @ts-expect-error dispatch требует действие, не строку
    store.dispatch('cart/add');
  ` }], {
    entry: `(() => {
      const store = ${binding('store')}, { add } = ${binding('cart')}.actions;
      const before = store.getState();
      for (let index = 0; index < repeat; index++) store.dispatch(add());
      const after = store.getState();
      return { demonstrated: ${binding('count')}, before: before.cart.count, after: after.cart.count,
        untouched: before.ui === after.ui && !after.ui.open };
    })()`,
    cases: [
      { label: 'Первый dispatch в примере и чтение корзины', inputs: { repeat: 0 }, expected: { demonstrated: 1, before: 1, after: 1, untouched: true } },
      { label: 'Последовательность действий не меняет ui и предыдущий снимок', inputs: { repeat: 3 }, expected: { demonstrated: 1, before: 1, after: 4, untouched: true } },
    ],
  }, 'типы и Store'), instructions: 'Используйте ветки cart.count и ui.open из шаблона. Отправьте cart.actions.add() один раз, затем прочитайте счётчик в count.' },
  'rtk-selector-derived': redux('selectors.ts', {
    'selectors.ts': `type RootState = { cart: { ids: string[] } }

const selectCount = (state: RootState) => 0`,
  }, ['selectCount'], [{ label: 'Селектор принимает корневое состояние и возвращает число', source: `
    const count: number = selectCount({ cart: { ids: ['x'] } });
    // @ts-expect-error в корне требуется ветка cart
    selectCount({ ids: [] });
  ` }], {
    entry: `${binding('selectCount')}(state)`,
    cases: [
      { label: 'Пустая корзина', inputs: { state: { cart: { ids: [] } } }, expected: 0 },
      { label: 'Повторяющиеся значения считаются как записи', inputs: { state: { cart: { ids: ['a', 'a', 'b'] } } }, expected: 3 },
      { label: 'Одна запись', inputs: { state: { cart: { ids: [''] } } }, expected: 1 },
    ],
  }, 'типы и селектор'),
  'rtk-react-typed-reads': redux('store.ts', {
    'store.ts': `import { configureStore } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'

const store = configureStore({ reducer: { settings: (state = { theme: 'light' }) => state } })
const useAppSelector = useSelector`,
  }, ['store', 'useAppSelector'], [{ label: 'Хук выводит состояние settings и тип результата селектора', source: `
    type Root = ReturnType<typeof store.getState>;
    const theme: string = useAppSelector((state) => state.settings.theme);
    const selectNumber = useAppSelector((state) => {
      const root: Root = state;
      return String(root.settings.theme).length;
    });
    type NumberResult = Assert<Equal<typeof selectNumber, number>>;
    // @ts-expect-error отсутствует в состоянии
    useAppSelector((state) => state.missing);
  ` }]),
}

export function getFrameworkTask(id: string) {
  return Object.hasOwn(catalog, id) ? catalog[id] : undefined
}

export const frameworkTaskIds = Object.keys(catalog)
