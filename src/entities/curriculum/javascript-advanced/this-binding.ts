import type { ReadyLesson } from '../model'
import { exercise, multiple, output, section, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'this-binding', status: 'ready', order: 2, title: 'Контекст this и call, apply, bind',
  description: 'Определяйте контекст по способу вызова и передавайте методы как обработчики.',
  durationMinutes: 25, difficulty: 'basic', keywords: ['this', 'call', 'apply', 'bind', 'контекст', 'receiver', 'метод', 'strict mode'],
  objectives: ['Определять this у обычного метода.', 'Различать явный вызов и привязку.', 'Объяснять лексическое this стрелочной функции.'],
  sections: [
    section('receiver', 'Получатель определяется вызовом', 'В обычном вызове `cart.total()` this внутри total указывает на cart. Если метод вынести в переменную и вызвать отдельно, получатель теряется. В строгом режиме отдельный вызов обычной функции получает undefined как this. В ES-модулях строгий режим включён автоматически. Поэтому при передаче методов обработчику обращайте внимание на то, кто выполнит вызов.', [
      'Один метод, разные получатели', "function title() { return this.name }\nconst first = { name: 'Чай', title }\nconst second = { name: 'Кофе', title }\nconsole.log(first.title()) // Чай\nconsole.log(second.title()) // Кофе",
      'Функция одна. При разных формах вызова слева от точки разные объекты.', 'Читается поле конкретного получателя.',
    ]),
    section('explicit', 'Явный получатель и отложенный вызов', '`call(receiver, arg1, arg2)` вызывает функцию сразу с перечисленными аргументами. `apply(receiver, args)` делает то же, но принимает аргументы списком или массивоподобным объектом. `bind(receiver, initialArg)` создаёт новую функцию с заданным this и указанными начальными аргументами. Она начнёт работу только при следующем вызове.', [
      'Переиспользуем формат подписи', "function format(prefix, suffix) { return prefix + this.name + suffix }\nconst product = { name: 'Чай' }\nconsole.log(format.call(product, '[', ']')) // [Чай]\nconsole.log(format.apply(product, ['(', ')'])) // (Чай)\nconst label = format.bind(product, '#')\nconsole.log(label('!')) // #Чай!",
      'call и apply возвращают строку сразу.', 'bind заранее задаёт получателя и префикс. Суффикс передаётся при вызове label.',
    ]),
    section('arrow', 'Стрелка наследует this', 'Стрелка не назначает this по форме вызова. Она берёт ближайший внешний this; call, apply и bind не могут изменить его у стрелки. Стрелки удобны как вложенные callbacks, когда нужно сохранить this обычного метода. Для метода объекта, которому нужен получатель, используйте обычный синтаксис метода.', [
      'Сохраняем объект во вложенной функции', "const menu = { name: 'Каталог', makeLabel() { return () => this.name } }\nconst label = menu.makeLabel()\nconsole.log(label.call({ name: 'Корзина' })) // Каталог",
      'Обычный makeLabel получает menu как this.', 'Стрелка наследует это значение. Переданный позднее получатель на неё не влияет.',
    ]),
  ],
  mistakes: [{ title: 'Передавать объектный метод напрямую', explanation: '`const task = menu.makeLabel` переносит функцию без получателя. Сохраните вызов в обёртке или используйте bind.' }, { title: 'Создавать новый bind при удалении обработчика', explanation: 'Каждый вызов bind создаёт другую функцию. Для снятия подписки храните ссылку на ранее привязанный обработчик.' }],
  cheatSheet: ['Обычная функция получает this по способу вызова.', 'call — аргументы отдельно, apply — списком.', 'bind возвращает новую функцию.', 'Стрелка захватывает this окружающего кода.'],
  questions: [
    output('method', 'Что выведет вызов?', 'const item = { price: 8, get() { return this.price } }\nconsole.log(item.get())', ['8', 'undefined', '0'], 0, 'Получатель вызова item.get() — item.'),
    output('apply', 'Что получится?', 'function add(a, b) { return this.base + a + b }\nconsole.log(add.apply({ base: 10 }, [2, 3]))', ['5', '15', '1023'], 1, 'apply передаёт числа как отдельные аргументы и объект как this.'),
    multiple('immediate', 'Какие методы вызывают исходную функцию сразу?', ['call', 'apply', 'bind'], [0, 1], 'bind только создаёт новую функцию.'),
    single('receiver', 'Что получает this при обычном отдельном вызове строгой функции?', ['globalThis', 'undefined', 'Первый аргумент'], 1, 'В строгом режиме подстановка глобального объекта не происходит.'),
    single('arrow-this', 'Изменит ли call значение this стрелочной функции?', ['Да', 'Нет', 'Только с первым аргументом null'], 1, 'Стрелка использует лексическое this.'),
  ],
  interview: [{ question: 'Как передать метод как callback и сохранить объект?', answer: 'Использовать обёртку `() => object.method()` либо заранее привязать метод через bind.' }, { question: 'Когда выбрать apply вместо call?', answer: 'Оба вызывают функцию сразу. apply удобно передаёт уже собранный массив аргументов.' }],
  sources: [{ label: 'MDN · this', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this' }, { label: 'MDN · Function.bind', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind' }],
  related: [{ moduleId: 'javascript-basics', lessonId: 'arrow-functions' }, { moduleId: 'javascript-advanced', lessonId: 'scope-closures' }],
}
export const tasks = [
  exercise('context-price-label', 'Подпись для выбранной карточки', 'beginner', 'Вызовите одну общую функцию форматирования с card как this. Функция должна взять card.name и добавить prefix.', ['Подпись читает имя из получателя.'], [
    { inputs: { card: { name: 'Чай' }, prefix: '#' }, expected: '#Чай' }, { inputs: { card: { name: '' }, prefix: '' }, expected: '' },
  ], 'function format(value) { return value + this.name }\nconst result = format.call(card, prefix)', 'call задаёт получателя и передаёт prefix первым аргументом.'),
  exercise('context-apply-range', 'Расчёт со списком аргументов', 'basic', 'Вызовите функцию, которая прибавляет два переданных числа из values к config.base. Используйте config как this, values уже содержит два аргумента.', ['Используются оба значения в массиве.'], [
    { inputs: { config: { base: 2 }, values: [3, 5] }, expected: 10 }, { inputs: { config: { base: 0 }, values: [-5, 5] }, expected: 0 },
  ], 'function total(a, b) { return this.base + a + b }\nconst result = total.apply(config, values)', 'apply берёт аргументы из массива и задаёт получателя.'),
  exercise('context-deferred-label', 'Подготовка отложенного обработчика', 'challenge', 'Создайте функцию подписи, которая работает после передачи в переменную callback. Зафиксируйте card как this и prefix как первый аргумент, затем вызовите callback с suffix.', ['Привязка не исполняет функцию сразу.', 'Суффикс передаётся позже.'], [
    { inputs: { card: { name: 'Лена' }, prefix: '[', suffix: ']' }, expected: '[Лена]' }, { inputs: { card: { name: '0' }, prefix: '', suffix: '!' }, expected: '0!' },
  ], 'function label(first, last) { return first + this.name + last }\nconst callback = label.bind(card, prefix)\nconst result = callback(suffix)', 'bind связывает получателя и префикс, вызывающий код добавляет суффикс.'),
]
