import type { ReadyLesson } from '../model'
import { example, exercises, multiple, note, output, paragraph, single, table } from './helpers'

export const conditionals: ReadyLesson = {
  id: 'conditionals', status: 'ready', order: 5, title: 'Условные конструкции',
  description: 'Выбирайте ветку программы с if, else if, else, switch и условным выражением.', durationMinutes: 26, difficulty: 'basic',
  keywords: ['условие', 'условия', 'ветвление', 'condition', 'control flow', 'if', 'else', 'switch', 'case', 'ternary', 'тернарный'],
  objectives: ['Выбирать одну ветку на основе условия.', 'Проверять ветки в правильном порядке.', 'Применять switch и условное выражение там, где они упрощают код.'],
  sections: [
    { id: 'if-else', title: 'Проверка и две ветки', blocks: [
      paragraph('Код обычно выполняется сверху вниз. Конструкция `if (условие) { ... }` выполняет блок только при истинном условии. Дополнительный блок `else { ... }` выполняется, если условие ложно. Значение условия приводится к boolean по правилам прошлого урока.'),
      example('Показываем состояние корзины', "const items = 0\nlet label\nif (items > 0) {\n  label = 'Оформить заказ'\n} else {\n  label = 'Корзина пуста'\n}\nconsole.log(label)",
        'Сравнение 0 > 0 даёт false, поэтому первая ветка пропускается.',
        'Вторая ветка сохраняет «Корзина пуста». Переменная объявлена до блока, поэтому доступна после него.'),
      note('Если нужно выбрать меньшее из двух чисел, начните с явного сравнения: сохраните первое и замените его вторым только при втором меньшем значении. Готовые операции Math.min и Math.max разбираются после условий.'),
    ] },
    { id: 'else-if', title: 'Несколько условий по порядку', blocks: [
      paragraph('При цепочке if / else if / else JavaScript идёт сверху вниз и выполняет первую подходящую ветку. Цепочка удобна для взаимоисключающих состояний интерфейса. Отдельные if проверяются независимо.'),
      example('Определяем оценку теста', "const score = 85\nlet label\nif (score >= 90) {\n  label = 'Отлично'\n} else if (score >= 60) {\n  label = 'Зачёт'\n} else {\n  label = 'Стоит повторить'\n}\nconsole.log(label)",
        '85 >= 90 ложно, поэтому проверяется следующий порог.', '85 >= 60 истинно. Записывается «Зачёт», остальные ветки пропускаются.',
        'Если проверку от 60 поставить первой, 95 тоже попадёт в «Зачёт». Сначала проверяйте более строгий порог.'),
    ] },
    { id: 'switch', title: 'Перечисление известных значений', blocks: [
      paragraph('`switch (value)` сопоставляет одно значение с вариантами case по правилам строгого сравнения. После совпадения выполняются команды до break или конца switch. default обычно используют для неизвестных значений.'),
      example('Сообщение о состоянии запроса', "const status = 'loading'\nlet message\nswitch (status) {\n  case 'loading':\n    message = 'Загружаем'\n    break\n  case 'ready':\n    message = 'Готово'\n    break\n  default:\n    message = 'Неизвестный статус'\n}\nconsole.log(message)",
        'Строка совпадает с case loading. Первая ветка присваивает сообщение.',
        'break завершает switch. Без него код мог бы продолжить выполнение в следующей ветке.'),
    ] },
    { id: 'choose-value', title: 'Условное выражение для выбора значения', blocks: [
      paragraph('`условие ? значениеЕслиДа : значениеЕслиНет` возвращает результат выбранной ветки. Пригодится для короткой подписи. Если в каждой ветке несколько действий, блок if читается проще.'),
      example('Короткая подпись переключателя', "const isEnabled = false\nconst label = isEnabled ? 'Включено' : 'Выключено'\nconsole.log(label)",
        'Проверяем isEnabled. Значение false направляет вычисление к правой части после двоеточия.', 'Текст «Выключено» присваивается label.'),
      table('Как выбрать конструкцию', ['Конструкция', 'Для чего'], [
        ['if / else', 'Выполнить один из блоков действий'], ['else if', 'Выбрать среди нескольких условий'],
        ['switch', 'Сопоставить одно значение с фиксированными вариантами'], ['? :', 'Получить одно короткое значение'],
      ]),
      note('Когда 0 допустим, проверяйте его по смыслу. Условие if (value) отбрасывает и ноль, и отсутствие значения. Для конкретного случая используйте явное сравнение.'),
    ] },
  ],
  mistakes: [
    { title: 'Случайно написать = внутри if', explanation: 'Присваивание меняет переменную и возвращает присвоенное значение. Для проверки равенства используйте ===.' },
    { title: 'Забыть break в switch', explanation: 'Следующий блок выполнится после совпадения, даже если его case не совпал. Завершайте ветку через break либо явно объясняйте нужный переход.' },
    { title: 'Объявить нужное снаружи имя только внутри блока', explanation: 'Имена let и const ограничены блоком. Объявите переменную до ветвления или вычислите компактное значение условным выражением.' },
  ],
  cheatSheet: ['if выполняет блок при истинном условии. else срабатывает при ложном.', 'Цепочка else if останавливается на первом совпадении.', 'switch сравнивает строго. break завершает выполнение ветки.', 'Условное выражение ? : выбирает значение.'],
  questions: [
    output('if-empty', 'Что выведет код?', "if ('') { console.log('Есть') } else { console.log('Пусто') }", ['Есть', 'Пусто', 'Оба значения', 'Ничего'], 1, 'Пустая строка приводится к false, поэтому выполняется else.'),
    single('first-match', 'Какая ветка сработает для score = 95, если сначала проверить >= 60, а затем >= 90 через else if?', ['Ветка >= 90', 'Обе ветки', 'Ветка >= 60', 'Ни одна'], 2, 'Первая проверка уже истинна. Следующий else if пропускается.'),
    multiple('switch-rules', 'Какие правила switch верны?', ['Сравнение выполняется строго', 'default можно опустить', 'Каждая ветка автоматически заканчивается', 'case 1 совпадёт со строкой "1"'], [0, 1], 'Строгое сравнение различает число и строку. default необязателен. Для выхода из ветки обычно нужен break.'),
    output('ternary', 'Какое значение выведет код?', "const age = 18\nconsole.log(age >= 18 ? 'Да' : 'Нет')", ['Да', 'Нет', '18', 'false'], 0, 'Порог включён. Истинное условие выбирает значение непосредственно после ?.'),
    output('without-break', 'Что выведет код?', "let label\nswitch ('a') {\n  case 'a': label = 'A'\n  case 'b': label = 'B'\n}\nconsole.log(label)", ['A', 'B', 'undefined', 'Ошибка'], 1, 'После совпадения case a выполнение продолжается в case b, потому что break отсутствует.'),
    single('distinct-state', 'Когда полезно проверить count === 0 явно?', ['Когда нужно включить любое ложное значение', 'Когда проверка должна отличить ноль от отсутствия', 'Когда count надо изменить', 'Когда значение всегда положительное'], 1, 'Строгое сравнение с нулём возвращает true только для числового нуля, включая -0, а null и undefined отличаются.'),
  ],
  interview: [
    { question: 'Чем цепочка else if отличается от отдельных if?', answer: 'В цепочке выполняется первая подходящая ветка. Независимые if проверяются по очереди и могут выполнить несколько блоков.' },
    { question: 'Что происходит без break в switch?', answer: 'После первого совпадения выполняются команды следующих веток до выхода, даже если очередная метка case отличается.' },
    { question: 'Когда выбрать условное выражение вместо if?', answer: 'Оно подходит, когда нужно выбрать одно короткое значение, например подпись кнопки. Для нескольких действий в ветке проще читать if.' },
  ],
  related: [{ moduleId: 'javascript-basics', lessonId: 'numbers-math' }, { moduleId: 'javascript-basics', lessonId: 'functions' }],
  sources: [
    { label: 'MDN · Управление потоком выполнения', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling' },
    { label: 'MDN · Условный оператор', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_operator' },
    { label: 'MDN · Оператор switch', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch' },
  ],
}

export const conditionalTasks = exercises(conditionals.id, [
  { id: 'cart-label', title: 'Подпись для пустой корзины', difficulty: 'beginner', description: 'В items записано неотрицательное число товаров. В result должна быть строка «Корзина пуста» при нуле или «Оформить заказ» при наличии товаров.',
    criteria: ['Для нуля возвращается подпись пустой корзины.', 'Положительное количество даёт подпись оформления.'],
    cases: [{ inputs: { items: 0 }, expected: 'Корзина пуста' }, { inputs: { items: 2 }, expected: 'Оформить заказ' }],
    solution: "let result\nif (items === 0) {\n  result = 'Корзина пуста'\n} else {\n  result = 'Оформить заказ'\n}", explanation: 'Две ветки покрывают разрешённые входные значения.' },
  { id: 'membership-label', title: 'Подпись статуса участия', difficulty: 'beginner', description: 'В result нужна короткая подпись «Участник» при истинном isMember и «Гость» в остальных случаях.',
    criteria: ['Результат — одно из двух заданных значений.'],
    cases: [{ inputs: { isMember: true }, expected: 'Участник' }, { inputs: { isMember: false }, expected: 'Гость' }],
    solution: "const result = isMember ? 'Участник' : 'Гость'", explanation: 'Условное выражение выбирает одну строку для присваивания.' },
  { id: 'test-grade', title: 'Уровень результата теста', difficulty: 'basic', description: 'Оцените score от 0 до 100. С 90 баллов включительно — «Отлично», с 60 — «Зачёт», ниже — «Повторить». Запишите текст в result.',
    criteria: ['60 и 90 входят в свои категории.', 'У каждого результата ровно одна категория.'],
    cases: [{ inputs: { score: 60 }, expected: 'Зачёт' }, { inputs: { score: 90 }, expected: 'Отлично' }, { inputs: { score: 59 }, expected: 'Повторить' }, { inputs: { score: 89 }, expected: 'Зачёт' }],
    solution: "let result\nif (score >= 90) {\n  result = 'Отлично'\n} else if (score >= 60) {\n  result = 'Зачёт'\n} else {\n  result = 'Повторить'\n}", explanation: 'Начинаем с более строгого порога, чтобы высокий балл не попал в общую категорию зачёта.' },
  { id: 'request-status', title: 'Текст состояния загрузки', difficulty: 'basic', description: 'Преобразуйте status в сообщение result. Для loading нужно «Загружаем», для ready — «Готово», для error — «Ошибка», для других значений — «Неизвестно».',
    criteria: ['Регистр значения status учитывается.', 'Неизвестные значения дают общий текст.'],
    cases: [{ inputs: { status: 'loading' }, expected: 'Загружаем' }, { inputs: { status: 'ready' }, expected: 'Готово' }, { inputs: { status: 'error' }, expected: 'Ошибка' }, { inputs: { status: 'READY' }, expected: 'Неизвестно' }],
    solution: "let result\nswitch (status) {\n  case 'loading': result = 'Загружаем'; break\n  case 'ready': result = 'Готово'; break\n  case 'error': result = 'Ошибка'; break\n  default: result = 'Неизвестно'\n}", explanation: 'Сравнивается одно входное значение с фиксированными строками. Каждый break оставляет только выбранный результат.' },
  { id: 'shipping-price', title: 'Стоимость доставки с исключением', difficulty: 'challenge', description: 'По умолчанию доставка стоит 300. Для местного заказа isLocal стоимость равна 0 при сумме total от 2000 включительно. Для экспресс-заказа isExpress доставка всегда стоит 600. Сохраните цену в result.',
    criteria: ['Экспресс имеет приоритет над правилом бесплатной доставки.', '2000 включает бесплатную местную доставку.', 'Обычный неместный заказ стоит 300.'],
    cases: [{ inputs: { total: 2000, isLocal: true, isExpress: false }, expected: 0 }, { inputs: { total: 3000, isLocal: true, isExpress: true }, expected: 600 }, { inputs: { total: 2500, isLocal: false, isExpress: false }, expected: 300 }, { inputs: { total: 1999, isLocal: true, isExpress: false }, expected: 300 }],
    solution: 'let result = 300\nif (isExpress) {\n  result = 600\n} else if (isLocal && total >= 2000) {\n  result = 0\n}', explanation: 'Сначала проверяется исключение для экспресса, затем сочетание двух условий для бесплатной доставки.' },
])
