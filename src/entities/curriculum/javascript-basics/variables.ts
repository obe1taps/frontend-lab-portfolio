import type { ReadyLesson } from '../model'
import { example, exercises, multiple, note, output, paragraph, single, table } from './helpers'

export const variables: ReadyLesson = {
  id: 'variables', status: 'ready', order: 1, title: 'Переменные: let, const и var',
  description: 'Давайте имена значениям, обновляйте состояние и определяйте, где доступна переменная.',
  durationMinutes: 18, difficulty: 'beginner',
  keywords: ['переменная', 'переменные', 'variable', 'let', 'const', 'var', 'scope', 'область видимости', 'tdz', 'hoisting'],
  objectives: ['Объявлять переменные и читать значения по имени.', 'Выбирать между let и const.', 'Понимать границы блока и узнавать var в старом коде.'],
  sections: [
    { id: 'binding', title: 'Имя и значение', blocks: [
      paragraph('Переменная связывает имя со значением. Представьте счётчик товаров в корзине. Вместо числа по всему коду можно читать `items` и понимать назначение значения.'),
      example('Объявляем и выводим значение', "const shopName = 'Маяк'\nconsole.log(shopName)",
        '`const` объявляет имя `shopName`. Правая часть задаёт начальное значение. Кавычки обозначают строку, то есть текст.',
        '`console.log(...)` выводит в консоль значение внутри скобок. Вы увидите текст «Маяк».',
        'В строке `console.log(shopName)` имя пишется без кавычек. Иначе в консоль попадёт само слово shopName.'),
      note('Регистр имеет значение. Имена `items` и `Items` обозначают разные переменные. Выбирайте имена, по которым можно понять назначение значения.'),
    ] },
    { id: 'declarations', title: 'Когда использовать let, const и var', blocks: [
      paragraph('Объявление вводит имя, а присваивание связывает уже существующее имя с новым значением. При первом объявлении можно сразу задать значение. Для `const` это обязательно.'),
      example('Изменяем счётчик корзины', "let items = 0\nitems = items + 1\nconsole.log(items) // 1",
        '`let` создаёт переменную со значением 0.', 'Справа от `=` вычисляется `items + 1`. Получается 1.', 'Слева `items` получает новое значение. Второй раз писать `let` не нужно.'),
      table('Сравнение объявлений', ['Ключевое слово', 'Можно присвоить новое значение', 'Область видимости'], [
        ['const', 'Нет', 'Текущий блок'], ['let', 'Да', 'Текущий блок'], ['var', 'Да', 'Функция или верхний уровень файла, где объявлена переменная'],
      ]),
      note('В новом коде начните с `const`. Переходите к `let`, когда появится повторное присваивание. `var` полезно уметь читать в существующих проектах.'),
    ] },
    { id: 'scope', title: 'Блок и доступ к переменной', blocks: [
      paragraph('Блок — участок кода между `{` и `}`. В примере самостоятельный блок нужен, чтобы увидеть границы доступа. В следующих уроках блоки будут группировать инструкции для условий и циклов.'),
      example('Внутреннее и внешнее имя', "const label = 'Каталог'\n{\n  const label = 'Корзина'\n  console.log(label) // Корзина\n}\nconsole.log(label) // Каталог",
        'Сначала создаётся внешнее имя `label`.', 'Внутри блока объявляется отдельное имя с тем же написанием. Ближайшее объявление даёт текст «Корзина».',
        'Когда блок заканчивается, внутреннее имя перестаёт быть доступным. Снаружи читается «Каталог».'),
      example('Что меняет var в старом коде', "var count = 1\n{\n  var count = 3\n}\nconsole.log(count) // 3",
        'Самостоятельный блок не создаёт отдельной области видимости для `var`.', 'Оба объявления относятся к одному имени, поэтому последнее присваивание сохраняется после блока.'),
    ] },
  ],
  mistakes: [
    { title: 'Читать let или const до объявления', explanation: 'Имя внутри области видимости до инициализации находится во временной мёртвой зоне. Чтение вызывает `ReferenceError`. Перенесите объявление выше первого использования.' },
    { title: 'Присваивать новое значение const', explanation: 'Строка `price = 20` после `const price = 10` вызывает `TypeError`. Используйте `let`, если новое значение ожидается по смыслу.' },
    { title: 'Путать присваивание и новое объявление', explanation: 'Два объявления `let total` в одном блоке дают `SyntaxError`. Для обновления напишите `total = 12`.' },
  ],
  cheatSheet: ['`const name = value` — объявление с обязательным начальным значением.', '`let name = value` — объявление с возможностью присваивать новое значение.', '`name = value` — обновление существующей переменной.', '`let` и `const` видны внутри блока. `var` выходит за границы обычного блока.'],
  questions: [
    single('declaration', 'Что делает запись const currency = "RUB"?', ['Выводит RUB в консоль', 'Объявляет имя currency со строковым значением', 'Создаёт число', 'Обновляет уже объявленное имя'], 1, 'Ключевое слово `const` объявляет связь между именем и значением. Кавычки задают строку.'),
    multiple('reassign', 'Каким переменным можно присвоить другое значение после объявления?', ['Объявленным через let', 'Объявленным через const', 'Объявленным через var'], [0, 2], 'Повторное присваивание разрешено для `let` и `var`. У `const` оно вызывает ошибку.'),
    output('counter', 'Что выведет код?', 'let count = 1\ncount = count + 2\nconsole.log(count)', ['1', '2', '3', 'Ошибка'], 2, 'Сначала читается 1, справа вычисляется 1 + 2, а затем 3 присваивается имени `count`.'),
    output('shadow', 'Какое значение выводится после блока?', "let label = 'Внешнее'\n{ const label = 'Внутреннее' }\nconsole.log(label)", ['Внешнее', 'Внутреннее', 'undefined', 'Ошибка'], 0, 'Внутреннее объявление отдельно от внешнего. После блока доступно внешнее имя.'),
    single('before', 'Что произойдёт при чтении let перед строкой объявления в том же блоке?', ['Появится 0', 'Появится undefined', 'Будет ReferenceError', 'Появится последнее значение'], 2, 'До инициализации `let` чтение имени запрещено временной мёртвой зоной.'),
    output('var-block', 'Что увидите в консоли?', 'var count = 2\n{ var count = 4 }\nconsole.log(count)', ['2', '4', 'undefined', 'Ошибка'], 1, 'Обычный блок не изолирует `var`. Второе присваивание изменяет ту же переменную.'),
  ],
  interview: [
    { question: 'Чем различаются let, const и var?', answer: '`let` и `const` ограничены блоком. `let` можно переназначать, `const` требует начального значения и запрещает повторное присваивание. `var` имеет область видимости функции или верхнего уровня.' },
    { question: 'Что такое временная мёртвая зона?', answer: 'Участок области видимости до инициализации `let` или `const`. Попытка прочитать имя в этом участке вызывает `ReferenceError`.' },
    { question: 'Гарантирует ли const неизменность объекта?', answer: 'Нет. `const` защищает связь имени со значением. Когда значение — объект, менять его свойства можно. Объекты подробно разбираются в отдельной теме.' },
  ],
  sources: [
    { label: 'MDN · Объявления, область видимости и типы', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types' },
    { label: 'MDN · Объявление const', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const' },
  ],
}

export const variableTasks = exercises(variables.id, [
  { id: 'profile-name', title: 'Имя для профиля', difficulty: 'beginner',
    description: 'Дано имя в переменной entry. Объявите постоянную переменную result для имени, которое получит карточка профиля.',
    criteria: ['Значение result совпадает с entry, включая пробелы.', 'result объявлена как const.'],
    cases: [{ inputs: { entry: 'Лена' }, expected: 'Лена' }, { inputs: { entry: 'Анна Мария' }, expected: 'Анна Мария' }],
    solution: 'const result = entry', explanation: 'Справа читаем уже объявленное имя `entry`. Слева создаём новую связь с тем же строковым значением.' },
  { id: 'cart-counter', title: 'Счётчик корзины', difficulty: 'beginner',
    description: 'В корзине initial товаров. Пользователь добавил два товара друг за другом. Сохраните текущий счётчик в result и обновите его после каждого добавления.',
    criteria: ['У счётчика два последовательных увеличения на 1.', 'Начальное значение initial сохраняется.'],
    cases: [{ inputs: { initial: 0 }, expected: 2 }, { inputs: { initial: 5 }, expected: 7 }],
    solution: 'let result = initial\nresult = result + 1\nresult = result + 1', explanation: 'Счётчик переназначается дважды, поэтому объявляем его через `let`.' },
  { id: 'rename-draft', title: 'Переименование черновика', difficulty: 'beginner',
    description: 'В интерфейсе показано исходное название initialTitle. Пользователь подтвердил новое название editedTitle. Представьте обе стадии в одной переменной result.',
    criteria: ['Изначально result содержит исходное название.', 'Затем result содержит новое название без изменений.'],
    cases: [{ inputs: { initialTitle: 'Черновик', editedTitle: 'План' }, expected: 'План' }, { inputs: { initialTitle: 'v1', editedTitle: 'v1' }, expected: 'v1' }],
    solution: 'let result = initialTitle\nresult = editedTitle', explanation: 'Имя остаётся прежним. После присваивания оно связано с другим значением.' },
  { id: 'block-label', title: 'Подпись за пределами блока', difficulty: 'basic',
    description: 'Панель и временный предпросмотр имеют разные подписи. Сохраните код предпросмотра с отдельной переменной label внутри блока. Объявите result после блока так, чтобы интерфейс получил подпись панели.',
    starter: "const pageLabel = 'Каталог'\nconst previewLabel = 'Черновик'\nconst label = pageLabel\n{\n  const label = previewLabel\n  console.log(label)\n}\n// Объявите result здесь",
    criteria: ['Подпись внутри блока остаётся равной previewLabel.', 'result получает подпись панели из внешней переменной.'],
    cases: [{ inputs: { pageLabel: 'Каталог', previewLabel: 'Черновик' }, expected: 'Каталог' }, { inputs: { pageLabel: 'Поиск', previewLabel: 'Пусто' }, expected: 'Поиск' }],
    solution: 'const label = pageLabel\n{\n  const label = previewLabel\n  console.log(label)\n}\nconst result = label', explanation: 'После закрывающей скобки внутреннее имя не видно, поэтому `result` читается из внешнего `label`.' },
  { id: 'inventory-snapshot', title: 'Остаток после отгрузки', difficulty: 'challenge',
    description: 'На складе received единиц товара. Сначала отгрузили одну единицу, затем вернули returned единиц. Сохраните исходное количество отдельно, а итоговый остаток запишите в result.',
    criteria: ['Исходный снимок количества остаётся неизменным.', 'result отражает обе операции в заданном порядке.'],
    cases: [{ inputs: { received: 5, returned: 2 }, expected: 6 }, { inputs: { received: 1, returned: 0 }, expected: 0 }, { inputs: { received: 8, returned: 1 }, expected: 8 }],
    solution: 'const original = received\nlet result = original\nresult = result - 1\nresult = result + returned', explanation: '`original` хранит снимок, а `result` отражает состояние после отгрузки и возврата.' },
])
