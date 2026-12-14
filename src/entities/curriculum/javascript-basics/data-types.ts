import type { ReadyLesson } from '../model'
import { example, exercises, multiple, note, output, paragraph, single, table } from './helpers'

export const dataTypes: ReadyLesson = {
  id: 'data-types', status: 'ready', order: 2, title: 'Типы данных',
  description: 'Распознавайте числа, строки, логические значения и отсутствие данных. Проверяйте тип через typeof.',
  durationMinutes: 20, difficulty: 'beginner',
  keywords: ['тип данных', 'типы', 'data types', 'primitive', 'примитив', 'typeof', 'number', 'string', 'boolean', 'null', 'undefined', 'object', 'bigint', 'symbol'],
  objectives: ['Различать примитивы и объекты.', 'Применять typeof и понимать его особые случаи.', 'Отличать null, undefined, пустую строку и ноль.'],
  sections: [
    { id: 'values', title: 'Тип относится к значению', blocks: [
      paragraph('Тип определяет, как JavaScript обращается со значением. `5` можно использовать для расчёта, а `"5"` — текст из одного символа. В переменной `let` можно хранить значения разных типов в разные моменты. Такое поведение называется динамической типизацией.'),
      example('Проверяем значение из поля ввода', "let amount = '5'\nconsole.log(typeof amount) // string\namount = 5\nconsole.log(typeof amount) // number",
        'Первое значение в кавычках, поэтому `typeof amount` выдаёт строку «string».',
        'Следующее присваивание записывает числовое значение. Имя остаётся тем же, а результат `typeof` меняется на «number».'),
      table('Семь примитивных типов', ['Тип', 'Пример', 'Назначение'], [
        ['number', '42, 3.5, NaN', 'Обычные числа и специальные числовые значения'],
        ['string', '"JS"', 'Текст'], ['boolean', 'true, false', 'Два логических значения'],
        ['undefined', 'undefined', 'Значение не было задано'], ['null', 'null', 'Отсутствие значения, заданное явно'],
        ['bigint', '9007199254740993n', 'Целые числа за пределами точных целых Number'],
        ['symbol', 'Symbol("id")', 'Уникальный идентификатор. В практике встретится позже'],
      ]),
      note('`NaN` означает, что операция не дала числового значения, которое можно использовать для вычислений. `typeof NaN` при этом возвращает «number».'),
    ] },
    { id: 'absence', title: 'Когда значения нет', blocks: [
      paragraph('В профиле `undefined` может означать, что ответ ещё не пришёл. `null` может быть значением, которое приложение выбрало для известного отсутствия данных. Контракт API определяет, какая запись используется в конкретном проекте.'),
      example('Ещё не загружено и загружено без фото', 'let avatar\nconsole.log(typeof avatar) // undefined\navatar = null\nconsole.log(typeof avatar) // object',
        '`let avatar` объявляет имя без начального значения. После объявления оно содержит `undefined`.',
        '`null` задаётся явно. Исторически `typeof null` выдаёт «object», хотя `null` — примитив.',
        'Чтобы отличить `null`, можно сравнить само значение с `null`. Строгое сравнение разберём в следующем уроке.'),
    ] },
    { id: 'object', title: 'Объекты объединяют связанные данные', blocks: [
      paragraph('Объект может содержать набор полей. В записи `{ name: "Лена" }` имя поля — `name`, а справа от двоеточия указано его значение. Поле можно читать через точку. Массивы тоже относятся к объектам, их устройство будет отдельной темой.'),
      example('Храним карточку товара', "const product = { name: 'Кружка', price: 450 }\nconsole.log(typeof product) // object\nconsole.log(product.price) // 450",
        'В фигурных скобках создаётся объект с двумя полями. Запятая разделяет поля.',
        '`typeof product` видит объект целиком. `product.price` читает только числовое поле `price`.'),
    ] },
  ],
  mistakes: [
    { title: 'Путать строку с числом', explanation: 'Кавычки меняют тип. В сценарии с формой значение может выглядеть числом, но быть текстом. Сначала проверьте его через `typeof`.' },
    { title: 'Узнавать null через typeof', explanation: 'Результат «object» встречается и у настоящих объектов. Для `null` проверяйте отдельное значение.' },
    { title: 'Принимать false, 0 и пустую строку за отсутствие', explanation: 'Это существующие значения. У счётчика 0 и у незагруженного счётчика разные состояния.' },
  ],
  cheatSheet: ['`typeof value` возвращает строку с именем типа.', 'Кавычки задают строку. `true` и `false` без кавычек — логические значения.', '`null` и `undefined` — два разных примитива.', '`typeof null` → «object», `typeof NaN` → «number».'],
  questions: [
    output('numeric-text', 'Что выведет код?', "console.log(typeof '24')", ['number', 'string', 'boolean', 'object'], 1, 'Кавычки делают значение строкой, даже если каждый символ — цифра.'),
    multiple('primitives', 'Какие из значений — примитивы?', ['null', '{ name: "Лена" }', 'false', '12n'], [0, 2, 3], '`null`, логическое значение и BigInt — примитивы. Вариант с полем `name` — объект.'),
    output('unassigned', 'Что выведет код?', 'let name\nconsole.log(typeof name)', ['null', 'string', 'undefined', 'object'], 2, 'Объявленная через `let` переменная без начального значения содержит `undefined`.'),
    single('null', 'Что возвращает typeof null?', ['"null"', '"object"', 'undefined', '"undefined"'], 1, 'Исторический особый случай. Результат — строка «object», тип самого значения — Null.'),
    single('meaning', 'Какое значение приложение может явно записать, чтобы обозначить отсутствие аватара?', ['0', '"0"', 'null', 'true'], 2, '`null` подходит для явно заданного отсутствия. Числовой ноль и текст «0» имеют собственный смысл.'),
    output('property', 'Какой тип выведет код?', 'const item = { stock: 0 }\nconsole.log(typeof item.stock)', ['object', 'number', 'undefined', 'boolean'], 1, 'Доступ через точку читает поле `stock`, в этом поле хранится число 0.'),
  ],
  interview: [
    { question: 'Какие примитивные типы есть в JavaScript?', answer: '`undefined`, `null`, `boolean`, `number`, `bigint`, `string` и `symbol`. Объекты составляют отдельную категорию.' },
    { question: 'Чем отличаются null и undefined?', answer: '`undefined` часто получается по умолчанию, например после объявления `let` без значения. `null` обычно явно обозначает отсутствие. Оба значения можно задать вручную.' },
    { question: 'Почему нельзя распознать null только через typeof?', answer: '`typeof null` возвращает «object», как и `typeof` обычного объекта. Сравните исходное значение с `null`.' },
  ],
  sources: [
    { label: 'MDN · Типы и структуры данных', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures' },
    { label: 'MDN · Оператор typeof', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof' },
  ],
}

export const dataTypeTasks = exercises(dataTypes.id, [
  { id: 'product-tag', title: 'Текстовая метка товара', difficulty: 'beginner',
    description: 'В entry хранится метка товара. Запишите в result её тип так, как JavaScript называет его при проверке значения.',
    criteria: ['result содержит строковое имя типа входного значения.'],
    cases: [{ inputs: { entry: 'новинка' }, expected: 'string' }, { inputs: { entry: '123' }, expected: 'string' }, { inputs: { entry: 123 }, expected: 'number' }],
    solution: 'const result = typeof entry', explanation: '`typeof` проверяет значение, включая отличие текста с цифрами от числа.' },
  { id: 'missing-avatar', title: 'Профиль без аватара', difficulty: 'beginner',
    description: 'Профиль загружен, и сервер явно сообщает, что фото отсутствует. Контракт принимает null для известного отсутствия. Запишите состояние фото в result. Входных данных нет.',
    criteria: ['result содержит примитив null.'], cases: [{ inputs: {}, expected: null }],
    solution: 'const result = null', explanation: '`null` — явное отсутствие строки с адресом фотографии.' },
  { id: 'stock-value', title: 'Остаток при отсутствии товара', difficulty: 'beginner',
    description: 'В stock записан подтверждённый остаток. Создайте объект product с полем available, а в result запишите значение доступного остатка, прочитав его из объекта.',
    criteria: ['product.available отражает stock.', 'Остаток 0 сохраняется как число.'],
    cases: [{ inputs: { stock: 0 }, expected: 0 }, { inputs: { stock: 12 }, expected: 12 }],
    solution: 'const product = { available: stock }\nconst result = product.available', explanation: 'Объект хранит остаток в именованном поле. При чтении через точку тип числа сохраняется.' },
  { id: 'inspect-price', title: 'Тип цены в карточке', difficulty: 'basic',
    description: 'Соберите карточку с полями name и price из входных значений title и rawPrice. В result запишите тип значения, которое лежит в поле price карточки.',
    criteria: ['Проверяется поле price объекта.', 'Тип входного значения сохраняется без преобразования.'],
    cases: [{ inputs: { title: 'Чай', rawPrice: '90' }, expected: 'string' }, { inputs: { title: 'Кофе', rawPrice: 120 }, expected: 'number' }, { inputs: { title: 'Сумка', rawPrice: null }, expected: 'object' }],
    solution: 'const product = { name: title, price: rawPrice }\nconst result = typeof product.price', explanation: 'Сначала читается поле `price`, затем `typeof` возвращает имя типа его значения.' },
  { id: 'profile-loading', title: 'Состояние незагруженного профиля', difficulty: 'challenge',
    description: 'Объявите переменную profile без начального значения. Затем сохраните объект профиля с полем name, используя entry. Положите в result строку из двух названий типов до и после загрузки, разделённых одним пробелом. Для склейки текста можно использовать +.',
    criteria: ['Оба названия получены из реальных значений.', 'Формат result совпадает с примерами.'],
    cases: [{ inputs: { entry: 'Аня' }, expected: 'undefined object' }, { inputs: { entry: 'Борис' }, expected: 'undefined object' }],
    solution: "let profile\nconst before = typeof profile\nprofile = { name: entry }\nconst result = before + ' ' + typeof profile", explanation: 'Снимок `before` снимается до записи объекта. После записи тип читается повторно и добавляется к строке.' },
])
