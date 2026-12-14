import type { ReadyLesson } from '../model'
import { example, exercises, multiple, note, output, paragraph, single, table } from './helpers'

export const coercion: ReadyLesson = {
  id: 'type-conversion', status: 'ready', order: 4, title: 'Явное и неявное преобразование типов',
  description: 'Преобразуйте текст формы, определяйте ложные значения и защищайте вычисления от NaN.', durationMinutes: 25, difficulty: 'basic',
  keywords: ['преобразование типов', 'приведение типов', 'type conversion', 'coercion', 'NaN', 'Number', 'String', 'Boolean', 'truthy', 'falsy', 'nullish', '??'],
  objectives: ['Явно получать строку, число или boolean.', 'Распознавать автоматическое преобразование операторами.', 'Учитывать ноль, пустую строку и некорректный ввод отдельно.'],
  sections: [
    { id: 'explicit', title: 'Явное преобразование', blocks: [
      paragraph('Из текстового поля часто приходит строка. Для арифметики можно явно запросить число с помощью `Number(value)`. Скобки передают значение встроенной функции. `String(value)` и `Boolean(value)` аналогично возвращают строку и логическое значение. Исходная переменная при этом не меняется.'),
      example('Суммируем данные из формы', "const raw = '12'\nconst count = Number(raw)\nconsole.log(count + 1) // 13\nconsole.log(raw + 1)   // 121",
        'В count записывается число 12, а raw остаётся строкой.', 'В первой строке вывода складываются числа. Во второй число 1 преобразуется к тексту и приклеивается к «12».'),
      table('Результаты явного преобразования', ['Выражение', 'Результат', 'Что важно'], [
        ['Number(" 5 ")', '5', 'Внешние пробелы пропускаются'], ['Number("")', '0', 'Пустая строка становится нулём'],
        ['Number("12px")', 'NaN', 'Строка целиком не является числом'], ['Number(null) / Number(undefined)', '0 / NaN', 'Правила различаются'],
        ['String(false)', '"false"', 'Текстовое представление'], ['Boolean("false")', 'true', 'Строка непустая'],
      ]),
    ] },
    { id: 'implicit', title: 'Когда JavaScript преобразует сам', blocks: [
      paragraph('С примитивными числами и строками `+` склеивает значения, если один операнд — строка. `-` пытается выполнить числовое вычитание. При `===` типы сохраняются. Логические операторы определяют истинность значения, чтобы решить, нужно ли вычислять дальше.'),
      example('Похожие выражения с разным результатом', "console.log('8' + 2) // 82\nconsole.log('8' - 2) // 6\nconsole.log('8' === 8) // false",
        'Плюс соединяет строку и текстовое представление числа.', 'Минус преобразует «8» к числу и вычитает 2.', 'Строгое равенство видит разные типы.'),
      note('В обычном коде ложными считаются false, числовые 0 и -0, 0n, NaN, пустая строка, null и undefined. Непустой текст «0» и «false», пробел и обычные объекты считаются истинными. У браузерного document.all есть историческое исключение.'),
    ] },
    { id: 'fallback', title: 'Ошибки преобразования и значения по умолчанию', blocks: [
      paragraph('`Number.isNaN(value)` возвращает true, когда value уже является специальным числом NaN. Чтобы обнаружить ошибку преобразования строки, передайте результат Number. Пустой ввод проверяйте отдельно, если пустая строка запрещена.'),
      example('Проверяем числовой ввод', "const amount = Number('12px')\nconsole.log(Number.isNaN(amount)) // true\nconsole.log(Number.isNaN('12px')) // false",
        'Числовое преобразование даёт NaN.', 'Первая проверка получает NaN. Вторая получает исходную строку и возвращает false.'),
      example('Сохраняем выбранное пользователем значение 0', 'const saved = 0\nconsole.log(saved || 10) // 10\nconsole.log(saved ?? 10) // 0',
        '|| использует запасное значение для любого ложного операнда.', '?? использует правую часть только для null и undefined, поэтому 0 сохраняется.'),
    ] },
  ],
  mistakes: [
    { title: 'Складывать строки формы как числа', explanation: 'Сначала преобразуйте оба значения. Если интерфейс разрешает дроби, проверьте, какой разделитель может вводить пользователь.' },
    { title: 'Сравнивать результат с NaN', explanation: '`NaN === NaN` даёт false. Для проверки подходит `Number.isNaN`.' },
    { title: 'Понимать Boolean как разбор слов', explanation: 'Boolean не читает текст как команду. Например, непустая строка «false» преобразуется в true.' },
  ],
  cheatSheet: ['`Number(value)` пытается получить число. Недопустимая строка даёт NaN.', '`String(value)` возвращает текст. `Boolean(value)` проверяет истинность.', 'Строка с + включает конкатенацию при работе с примитивными числами и строками.', '`value ?? fallback` сохраняет 0, false и пустую строку.'],
  questions: [
    output('string-plus', 'Что выведет код?', "console.log('7' + 2)", ['9', '72', '5', 'NaN'], 1, 'При сложении со строкой число 2 превращается в текст и приклеивается к «7».'),
    output('empty-number', 'Чему равно значение?', "console.log(Number(''))", ['NaN', 'undefined', '0', 'Ошибка'], 2, 'Пустой текст преобразуется в 0. Если это нежелательно, проверьте пустоту перед преобразованием.'),
    multiple('falsy', 'Какие значения Boolean преобразует в false?', ['0', '"0"', 'null', '"false"', '""'], [0, 2, 4], 'Ноль, null и пустая строка ложные. Обе непустые строки истинны.'),
    single('nan', 'Что верно для Number.isNaN("abc")?', ['Получится true', 'Получится false', 'Строка сначала станет NaN', 'Функция бросит ошибку'], 1, 'Number.isNaN проверяет текущее значение и не преобразует строку.'),
    output('nullish-zero', 'Что выведет код?', 'console.log(0 ?? 12)', ['0', '12', 'false', 'undefined'], 0, 'Ноль сохраняется, поскольку он отличается от null и undefined.'),
    output('numeric-minus', 'Что выведет код?', "console.log('9' - '3')", ['93', '6', 'NaN', 'Ошибка'], 1, 'Минус выполняет числовое вычитание, оба текста преобразуются к числам.'),
  ],
  interview: [
    { question: 'Чем отличается явное преобразование от неявного?', answer: 'Явное запрашивается в коде, например Number(text). Неявное выполняет оператор или конструкция по правилам языка, например минус преобразует строку для вычитания.' },
    { question: 'Как проверить, что строка не преобразовалась в число?', answer: 'Вызовите Number.isNaN от результата Number. Если пустая строка недопустима, проверяйте её отдельно. Она преобразуется в ноль.' },
    { question: 'Чем отличаются ?? и || при выборе значения по умолчанию?', answer: '?? выбирает запасное значение только для null и undefined. || выбирает его для любого ложного значения, включая 0, false и пустую строку.' },
  ],
  related: [{ moduleId: 'javascript-basics', lessonId: 'numbers-math' }, { moduleId: 'javascript-basics', lessonId: 'optional-defaults' }],
  sources: [
    { label: 'MDN · Неявное преобразование', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Type_coercion' },
    { label: 'MDN · Number', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number' },
    { label: 'MDN · Boolean', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean' },
    { label: 'ECMAScript · Преобразование типов', url: 'https://tc39.es/ecma262/multipage/abstract-operations.html#sec-type-conversion' },
  ],
}

export const coercionTasks = exercises(coercion.id, [
  { id: 'quantity-input', title: 'Число из поля количества', difficulty: 'beginner', description: 'В raw хранится текст из поля количества. По условиям он содержит допустимую запись числа. Запишите его числовую форму в result.', criteria: ['Результат имеет тип number.', 'Внешние пробелы не меняют число.'],
    cases: [{ inputs: { raw: '12' }, expected: 12 }, { inputs: { raw: ' 0 ' }, expected: 0 }, { inputs: { raw: '2.5' }, expected: 2.5 }],
    solution: 'const result = Number(raw)', explanation: 'Number разбирает всю строку и возвращает числовое значение.' },
  { id: 'numeric-form-total', title: 'Сумма двух полей формы', difficulty: 'beginner', description: 'Форма передаёт два корректных числовых текста first и second. В result нужна их числовая сумма.', criteria: ['Вычисляется сумма, тип результата number.', 'Дробные и отрицательные числа принимаются.'],
    cases: [{ inputs: { first: '3', second: '4' }, expected: 7 }, { inputs: { first: '-1.5', second: '2.5' }, expected: 1 }],
    solution: 'const result = Number(first) + Number(second)', explanation: 'Оба операнда превращаются в числа перед выполнением +.' },
  { id: 'text-present', title: 'Непустая поисковая строка', difficulty: 'basic', description: 'Получен текст query. Запишите в result логическое значение, показывающее, есть ли в нём хотя бы один символ. Пробел здесь тоже символ.', criteria: ['Пустая строка даёт false.', 'Текст «0» и пробел дают true.'],
    cases: [{ inputs: { query: '' }, expected: false }, { inputs: { query: '0' }, expected: true }, { inputs: { query: ' ' }, expected: true }],
    solution: 'const result = Boolean(query)', explanation: 'Из строк ложной является только пустая строка.' },
  { id: 'invalid-amount', title: 'Ошибка числового ввода', difficulty: 'basic', description: 'Проверьте, завершается ли преобразование raw в число значением NaN. Запишите true только при такой ошибке. В этой задаче пустая строка считается допустимой записью нуля.', criteria: ['Некорректная строка даёт true.', 'Нуль и пустая строка дают false.'],
    cases: [{ inputs: { raw: '12px' }, expected: true }, { inputs: { raw: '' }, expected: false }, { inputs: { raw: '0' }, expected: false }],
    solution: 'const result = Number.isNaN(Number(raw))', explanation: 'Сначала преобразуется строка. Проверка получает уже числовой результат или NaN.' },
  { id: 'saved-page-size', title: 'Восстановление размера страницы', difficulty: 'challenge', description: 'В saved бывает установленное число либо отсутствие значения. Ноль отключает список. Запишите в result сохранённое число, а при его отсутствии — fallback.', criteria: ['Ноль сохраняется.', 'Для null и undefined берётся fallback.'],
    cases: [{ inputs: { saved: 0, fallback: 20 }, expected: 0 }, { inputs: { saved: null, fallback: 20 }, expected: 20 }, { inputs: { saved: undefined, fallback: 10 }, expected: 10 }, { inputs: { saved: 5, fallback: 20 }, expected: 5 }],
    solution: 'const result = saved ?? fallback', explanation: 'Оператор ?? использует запасное значение только для null и undefined.' },
])
