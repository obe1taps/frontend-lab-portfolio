import type { TypeScriptCheck, TypeScriptRequest } from '@/shared/lib/typescript-playground/protocol'
import type { CodeTaskMaterial, TaskCase } from './model'
import type { PlaygroundFiles } from './playground-files'
import { getFrameworkTask } from './framework-catalog'
import { expansionTypeScriptTasks } from './typescript-expansion'

export interface TypeScriptTask extends Pick<TypeScriptRequest, 'bindings' | 'checks' | 'forbidAny' | 'forbidAssertions' | 'framework'> {
  starter: PlaygroundFiles
  entryFile?: keyof PlaygroundFiles
  label?: string
  instructions?: string
  manual?: readonly string[]
  previewEntry?: string
  runtime?: Pick<CodeTaskMaterial, 'cases' | 'entry' | 'promiseResult' | 'comparison' | 'preserveInputs' | 'freshResult'>
  renderChecks?: readonly RenderCheck[]
}

export interface RenderCheck {
  kind: 'text' | 'items' | 'contains' | 'excludes' | 'number' | 'distinct'
  selector?: string
}

const assertion = (label: string, source: string): TypeScriptCheck => ({ label, source })
const exercise = (bindings: readonly string[], checks: readonly TypeScriptCheck[], runtime?: TypeScriptTask['runtime']): TypeScriptTask =>
  ({ bindings, checks, runtime, starter: { 'solution.ts': '// Напишите решение здесь.' } })

const behaviour = (name: string, args: string, cases: readonly [TaskCase, ...TaskCase[]], promiseResult?: boolean) =>
  ({ entry: `__lab.__frontendLab_${name}(${args})`, cases, promiseResult })

const catalog: Readonly<Record<string, TypeScriptTask>> = {
  'ts-base-price': exercise(['total'], [
    assertion('Два числа дают число', `
      const value = total(2, 3);
      type Check = Assert<Equal<typeof value, number>>;
    `),
    assertion('Строки в обоих параметрах отклоняются', `
      // @ts-expect-error Цена должна быть числом
      total('2', 3);
      // @ts-expect-error Количество должно быть числом
      total(2, '3');
    `),
  ], behaviour('total', 'price, quantity', [
    { inputs: { price: 12.5, quantity: 3 }, expected: 37.5 },
    { inputs: { price: 7, quantity: 0 }, expected: 0 },
    { inputs: { price: -2, quantity: 4 }, expected: -8 },
  ])),
  'ts-base-status': exercise(['Status', 'status'], [
    assertion('Допустимы ровно три строковых статуса', `
      type Check = Assert<Equal<Status, 'idle' | 'loading' | 'done'>>;
      type Variable = Assert<Equal<typeof status, Status>>;
    `),
    assertion('Произвольная строка отклоняется', `
      const allowed: Status = 'done';
      // @ts-expect-error Другие строки не являются статусами
      const invalid: Status = 'ready';
    `),
  ]),
  'ts-base-external': {
    ...exercise(['clean'], [
      assertion('Вход имеет тип unknown, выход имеет тип string', `
        type Input = Assert<Equal<Parameters<typeof clean>, [unknown]>>;
        type Output = Assert<Equal<ReturnType<typeof clean>, string>>;
      `),
      assertion('Функция принимает значения неизвестной формы', `
        function verify(input: unknown) { const value: string = clean(input); return value; }
        // @ts-expect-error Аргумент обязателен
        clean();
      `),
    ], behaviour('clean', 'input', [
      { inputs: { input: '  чай  ' }, expected: 'чай' },
      { inputs: { input: '   ' }, expected: '' },
      { inputs: { input: 42 }, expected: '' },
      { inputs: { input: null }, expected: '' },
      { inputs: { input: { trim: 'не метод' } }, expected: '' },
    ])),
    forbidAny: true,
    forbidAssertions: true,
  },
  'ts-object-catalog': exercise(['Card', 'cards'], [
    assertion('Карточка описывает обязательные id и title', `
      const short: Card = { id: 1, title: 'Урок' };
      const full: Card = { id: 2, title: 'Практика', description: 'Описание' };
      type Element = Assert<Equal<(typeof cards)[number], Card>>;
      type Id = Assert<Equal<Card['id'], number>>;
      type Title = Assert<Equal<Card['title'], string>>;
      type Description = Assert<Equal<Card['description'], string | undefined>>;
    `),
    assertion('Неверные значения полей отклоняются', `
      // @ts-expect-error У карточки должен быть числовой id
      const invalidId: Card = { id: '1', title: 'Урок' };
      // @ts-expect-error Заголовок обязателен
      const missingTitle: Card = { id: 1 };
      // @ts-expect-error Описание бывает строкой или отсутствует
      const invalidDescription: Card = { id: 1, title: 'Урок', description: false };
    `),
  ]),
  'ts-object-combine': exercise(['row'], [
    assertion('Запись сохраняет два обязательных поля', `
      const example: typeof row = { name: 'Урок', revision: 5 };
      type Name = Assert<Equal<(typeof row)['name'], string>>;
      type Revision = Assert<Equal<(typeof row)['revision'], number>>;
    `),
    assertion('Отсутствие поля или строковая ревизия отклоняются', `
      // @ts-expect-error Ревизия обязательна
      const missing: typeof row = { name: 'Урок' };
      // @ts-expect-error Ревизия числовая
      const wrong: typeof row = { name: 'Урок', revision: '5' };
    `),
  ]),
  'ts-object-load-alternative': exercise(['ResponseData'], [
    assertion('Варианты ответа поддерживают корректное сужение', `
      const ready: ResponseData = { status: 'success', items: [1, 2] };
      const failure: ResponseData = { status: 'error', message: 'Сбой' };
      function inspect(response: ResponseData) {
        if (response.status === 'success') {
          const items = response.items;
          type List = Assert<Equal<typeof items, number[]>>;
          // @ts-expect-error В успешной ветке нет сообщения ошибки
          response.message;
        } else {
          const message = response.message;
          type Message = Assert<Equal<typeof message, string>>;
        }
      }
    `),
    assertion('Неполные ответы и лишние статусы отклоняются', `
      // @ts-expect-error При успехе нужен список чисел
      const invalid: ResponseData = { status: 'success' };
      // @ts-expect-error Произвольный статус не поддерживается
      const other: ResponseData = { status: 'pending' };
    `),
  ]),
  'ts-fn-optional-suffix': exercise(['label'], [
    assertion('Суффикс можно опустить, результат остаётся строкой', `
      const first = label('Анна');
      const second = label('Анна', '!');
      type Output = Assert<Equal<typeof first | typeof second, string>>;
    `),
    assertion('Имя обязательно, числовой суффикс отклоняется', `
      // @ts-expect-error Имя обязательно
      label();
      // @ts-expect-error Имя должно быть строкой
      label(10);
      // @ts-expect-error Суффикс должен быть строкой
      label('Анна', 1);
    `),
  ], behaviour('label', 'name, suffix', [
    { inputs: { name: 'Анна', suffix: undefined }, expected: 'Анна' },
    { inputs: { name: 'Привет', suffix: '!' }, expected: 'Привет!' },
    { inputs: { name: '', suffix: ' · конец' }, expected: ' · конец' },
  ])),
  'ts-fn-custom-format': exercise(['Formatter', 'showPrice'], [
    assertion('Форматтер получает число и возвращает строку', `
      const format: Formatter = (value) => value.toFixed(2);
      const output = showPrice(12, format);
      type Price = Assert<Equal<Parameters<Formatter>, [number]>>;
      type Result = Assert<Equal<typeof output, string>>;
    `),
    assertion('Посторонние типы цены и результата отклоняются', `
      // @ts-expect-error Цена должна быть числом
      showPrice('12', String);
      // @ts-expect-error Форматтер должен вернуть строку
      showPrice(12, (value) => value);
    `),
  ], behaviour('showPrice', 'amount, (value) => prefix + value.toFixed(2)', [
    { inputs: { amount: 12.4, prefix: '₽ ' }, expected: '₽ 12.40' },
    { inputs: { amount: 0, prefix: '' }, expected: '0.00' },
    { inputs: { amount: -2, prefix: '#' }, expected: '#-2.00' },
  ])),
  'ts-fn-async-order': exercise(['title'], [
    assertion('Промис числа даёт Promise<string>', `
      const value = title(Promise.resolve(1));
      type Output = Assert<Equal<typeof value, Promise<string>>>;
    `),
    assertion('Обычное число и промис строки отклоняются', `
      // @ts-expect-error Функция ожидает промис
      title(1);
      // @ts-expect-error Промис должен содержать число
      title(Promise.resolve('1'));
    `),
  ], behaviour('title', 'Promise.resolve(orderId)', [
    { inputs: { orderId: 4 }, expected: 'Заказ 4' },
    { inputs: { orderId: 0 }, expected: 'Заказ 0' },
    { inputs: { orderId: 81 }, expected: 'Заказ 81' },
  ], true)),
  'ts-generic-pair': exercise(['pair'], [
    assertion('Пара сохраняет тип числа, строки и объекта', `
      const numbers = pair<number>(1, 2);
      const names = pair<string>('a', 'b');
      type Item = { id: number };
      const first: Item = { id: 1 };
      const second: Item = { id: 2 };
      const objects = pair(first, second);
      type PairOf<P, V> = IsAny<P> extends true ? false
        : P extends readonly [infer A, infer B] ? Equal<A, V> extends true ? Equal<B, V> : false : false;
      type Num = Assert<PairOf<typeof numbers, number>>;
      type Text = Assert<PairOf<typeof names, string>>;
      type ObjectPair = Assert<PairOf<typeof objects, Item>>;
    `),
    assertion('Выбранный тип применяется к обоим параметрам', `
      // @ts-expect-error Второй аргумент тоже должен быть числом
      pair<number>(1, 'two');
    `),
  ], behaviour('pair', 'first, second', [
    { inputs: { first: 7, second: 0 }, expected: [7, 0] },
    { inputs: { first: 'а', second: '' }, expected: ['а', ''] },
    { inputs: { first: { id: 4 }, second: { id: 5 } }, expected: [{ id: 4 }, { id: 5 }] },
  ])),
  'ts-generic-field': exercise(['read'], [
    assertion('Ключ определяет точный тип результата', `
      const data = { id: 1, title: 'Курс', settings: { ready: true } };
      const id = read(data, 'id');
      const title = read(data, 'title');
      const settings = read(data, 'settings');
      type Id = Assert<Equal<typeof id, number>>;
      type Title = Assert<Equal<typeof title, string>>;
      type Settings = Assert<Equal<typeof settings, { ready: boolean }>>;
    `),
    assertion('Функция не принимает ключ чужого объекта', `
      // @ts-expect-error У объекта нет поля title
      read({ id: 1 }, 'title');
    `),
  ], behaviour('read', 'record, key', [
    { inputs: { record: { id: 0, label: 'Один' }, key: 'id' }, expected: 0 },
    { inputs: { record: { label: '' }, key: 'label' }, expected: '' },
    { inputs: { record: { settings: { active: false } }, key: 'settings' }, expected: { active: false } },
  ])),
  'ts-generic-patch': {
    ...exercise(['ProfilePatch'], [
      assertion('Можно обновить имя, email или ни одного поля', `
        const none: ProfilePatch = {};
        const nameOnly: ProfilePatch = { name: 'Анна' };
        const emailOnly: ProfilePatch = { email: 'person@example.test' };
        type Fields = Assert<Equal<keyof ProfilePatch, 'name' | 'email'>>;
        type Name = Assert<Equal<ProfilePatch['name'], string | undefined>>;
        type Email = Assert<Equal<ProfilePatch['email'], string | undefined>>;
      `),
      assertion('Служебные поля и неверный тип отклоняются', `
        // @ts-expect-error Служебное поле недоступно
        const revision: ProfilePatch = { id: 1 };
        // @ts-expect-error Роль недоступна
        const role: ProfilePatch = { role: 'viewer' };
        // @ts-expect-error Email должен быть строкой
        const email: ProfilePatch = { email: 1 };
      `),
    ]),
    starter: {
      'solution.ts': "import type { Profile } from './profile'\n\n// Опишите ProfilePatch на основе Profile.",
      'profile.ts': 'export interface Profile {\n  id: number\n  name: string\n  email: string\n  role: string\n}',
    },
  },
  'ts-guard-label': {
    ...exercise(['format'], [
      assertion('Строка и число преобразуются в строку', `
        const first = format(1);
        const second = format(' x ');
        type Input = Assert<Equal<Parameters<typeof format>, [number | string]>>;
        type Output = Assert<Equal<typeof first | typeof second, string>>;
      `),
      assertion('Логическое значение и null отклоняются', `
        // @ts-expect-error Boolean не поддерживается
        format(false);
        // @ts-expect-error null не поддерживается
        format(null);
      `),
    ], behaviour('format', 'value', [
      { inputs: { value: 0 }, expected: '0' },
      { inputs: { value: -3.5 }, expected: '-3.5' },
      { inputs: { value: '  x  ' }, expected: 'x' },
      { inputs: { value: '\t ' }, expected: '' },
    ])),
    forbidAny: true,
    forbidAssertions: true,
  },
  'ts-guard-visibility': exercise(['Load', 'rowCount'], [
    assertion('Три состояния поддерживают корректное сужение', `
      const a: Load = { status: 'loading' };
      const b: Load = { status: 'ready', rows: [] };
      const c: Load = { status: 'error', message: 'Сбой' };
      type Output = Assert<Equal<ReturnType<typeof rowCount>, number | null>>;
      function inspect(load: Load) {
        if (load.status === 'ready') {
          const rows = load.rows;
          type Rows = Assert<Equal<typeof rows, string[]>>;
        }
      }
    `),
    assertion('Готовое состояние требует строки, а ошибка — сообщение', `
      // @ts-expect-error Готовое состояние требует rows
      rowCount({ status: 'ready' });
      // @ts-expect-error Ошибка требует message
      rowCount({ status: 'error' });
      // @ts-expect-error Статус ограничен объявленными вариантами
      rowCount({ status: 'done' });
    `),
  ], behaviour('rowCount', 'load', [
    { inputs: { load: { status: 'ready', rows: ['один', 'два'] } }, expected: 2 },
    { inputs: { load: { status: 'ready', rows: [] } }, expected: 0 },
    { inputs: { load: { status: 'loading' } }, expected: null },
    { inputs: { load: { status: 'error', message: '' } }, expected: null },
  ])),
  'ts-guard-unknown-request': exercise(['Product', 'isProduct'], [
    assertion('Предикат сужает unknown до Product', `
      type Input = Assert<Equal<Parameters<typeof isProduct>, [unknown]>>;
      function inspect(value: unknown) {
        if (isProduct(value)) {
          type Guard = Assert<Equal<typeof value, Product>>;
          type Id = Assert<Equal<Product['id'], number>>;
          type Title = Assert<Equal<Product['title'], string>>;
        }
      }
    `),
    assertion('Простой boolean не открывает свойства unknown', `
      function inspect(value: unknown) {
        if (!isProduct(value)) {
          // @ts-expect-error В отрицательной ветке id недоступен
          value.id;
        }
      }
    `),
  ], behaviour('isProduct', 'input', [
    { inputs: { input: { id: 0, title: '' } }, expected: true },
    { inputs: { input: { id: 2, title: 'Чай', stock: 0 } }, expected: true },
    { inputs: { input: null }, expected: false },
    { inputs: { input: 'чай' }, expected: false },
    { inputs: { input: { id: '2', title: 'Чай' } }, expected: false },
    { inputs: { input: { id: 2 } }, expected: false },
    { inputs: { input: { id: 2, title: false } }, expected: false },
  ])),
}

export function getTypeScriptTask(id: string) {
  if (Object.hasOwn(catalog, id)) return catalog[id]
  return Object.hasOwn(expansionTypeScriptTasks, id) ? expansionTypeScriptTasks[id] : getFrameworkTask(id)
}

export const typeScriptTaskIds = [...Object.keys(catalog), ...Object.keys(expansionTypeScriptTasks)]

export function typeCases(task: TypeScriptTask): TaskCase[] {
  return task.checks.map(({ label }) => ({ label, inputs: {}, expected: 'Контракт типов соблюдён' }))
}
