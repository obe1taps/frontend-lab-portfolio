import type { ReadyLesson } from '../model'
import { example, exercises, multiple, output, paragraph, single, table } from './helpers'

export const operators: ReadyLesson = {
  id: 'operators', status: 'ready', order: 3, title: 'Арифметические, логические операторы и сравнение',
  description: 'Вычисляйте значения, сравнивайте их и объединяйте условия.', durationMinutes: 24, difficulty: 'basic',
  keywords: ['оператор', 'operator', 'арифметика', 'сравнение', 'equality', 'logical', 'остаток', 'modulo', 'and', 'or', 'short circuit', '===', '&&', '||'],
  objectives: ['Вычислять выражения с учётом порядка действий.', 'Различать присваивание и сравнение.', 'Объединять проверки и понимать короткое замыкание.'],
  sections: [
    { id: 'arithmetic', title: 'Арифметика и порядок действий', blocks: [
      paragraph('Оператор задаёт действие, а значения рядом с ним называются операндами. В `price * quantity` оператор `*` умножает цену на количество. Выражение выдаёт значение, которое можно присвоить переменной.'),
      table('Арифметические операторы', ['Оператор', 'Что делает', 'Пример'], [
        ['+ и -', 'Сложение и вычитание', '5 + 2 → 7'], ['* и /', 'Умножение и деление', '5 / 2 → 2.5'],
        ['%', 'Остаток от деления', '11 % 4 → 3'], ['**', 'Возведение в степень', '2 ** 3 → 8'],
      ]),
      example('Рассчитываем сумму заказа', 'const price = 120\nconst quantity = 3\nconst delivery = 80\nconst total = price * quantity + delivery\nconsole.log(total) // 440',
        'Умножение выполняется раньше сложения. На товары приходится 360.', 'Затем добавляется 80 за доставку.',
        'Скобки меняют порядок. При `price * (quantity + delivery)` первыми вычисляются действия внутри скобок.'),
    ] },
    { id: 'comparison', title: 'Строгое сравнение и границы', blocks: [
      paragraph('Сравнение возвращает true или false. `=` присваивает значение. `===` и `!==` проверяют равенство или неравенство без преобразования типов. `==` и `!=` могут преобразовывать значения. В новом коде проще начать со строгих сравнений.'),
      example('Порог бесплатной доставки', 'const total = 1000\nconst freeFrom = 1000\nconsole.log(total >= freeFrom) // true',
        'Правило включает сам порог, поэтому подходит `>=`.', 'При `>` заказ ровно на 1000 не прошёл бы.'),
      example('Число и строка', "console.log(5 === '5') // false\nconsole.log(5 == '5')  // true",
        'В первой строке типы различаются, поэтому результат false.', 'Во второй строке строка преобразуется к числу для сравнения.'),
    ] },
    { id: 'logic', title: 'Логика и короткое замыкание', blocks: [
      paragraph('С логическими значениями `&&` требует обе проверки, `||` — хотя бы одну, а `!` инвертирует результат. Скобки помогают увидеть, какие условия нужно проверить вместе.'),
      example('Доступность кнопки заказа', 'const inStock = true\nconst isBlocked = false\nconst canOrder = inStock && !isBlocked\nconsole.log(canOrder) // true',
        '`!isBlocked` даёт true. Товар есть, поэтому обе проверки успешны.',
        'Если inStock равно false, правая часть && пропускается. || пропускает правую часть после истинного левого значения.'),
      paragraph('Для значений других типов && и || возвращают один из операндов. Например, `0 || 10` даёт число 10, а `"готово" && 7` — число 7. Следующий урок объясняет, какие значения считаются истинными.'),
    ] },
  ],
  mistakes: [
    { title: 'Терять пограничное значение', explanation: 'Для правила «с 18 лет» проверьте 17, 18 и 19. Условие `age > 18` ошибочно исключает 18.' },
    { title: 'Писать цепочку математических сравнений', explanation: '`0 < count < 10` сравнивает логический результат первого выражения с 10. Две проверки пишутся отдельно: `count > 0 && count < 10`.' },
    { title: 'Путать логические И и ИЛИ', explanation: 'Если достаточно промокода или статуса участника, && создаст лишнее требование. Для «любого из двух» подходит ||.' },
  ],
  cheatSheet: ['Умножение и деление выполняются раньше сложения и вычитания. Скобки задают группировку.', '`===` сравнивает без преобразования.', '`>=` и `<=` включают границу.', 'Короткое замыкание пропускает правый операнд, когда левый уже определил результат.'],
  questions: [
    output('precedence', 'Чему равно выражение?', 'console.log(2 + 3 * 4)', ['20', '14', '24', '11'], 1, 'Сначала умножение даёт 12, затем сложение с 2 даёт 14.'),
    single('remainder', 'Какой остаток даёт 17 % 5?', ['3', '5', '2', '0'], 2, 'Три полные группы по 5 занимают 15 единиц. Остаётся 2.'),
    multiple('boundaries', 'Какие выражения истинны для stock = 5?', ['stock > 5', 'stock >= 5', 'stock === 5', 'stock !== 5'], [1, 2], 'Оба сравнения допускают равенство 5.'),
    output('strict', 'Чему равно выражение?', "console.log(0 === '0')", ['true', 'false', '0', 'Ошибка'], 1, 'У числа и строки разные типы. Строгое сравнение не преобразует их.'),
    output('bool', 'Что выведет код?', 'console.log(false || true && false)', ['true', 'false', 'undefined', 'Ошибка'], 1, '&& вычисляется раньше ||. Правая группа даёт false, остаётся false || false.'),
    single('short', 'При каком условии ready && check пропускает вычисление check?', ['ready приводится к true', 'ready приводится к false', 'check равно true', 'Правая часть всегда вычисляется'], 1, 'Оператор сразу возвращает левый операнд, если тот приводится к false. Например, это верно для false, 0 и пустой строки.'),
  ],
  interview: [
    { question: 'В чём разница между == и ===?', answer: '`===` сравнивает без преобразования типов. `==` применяет правила нестрогого равенства, например для числа и строки с тем же числом.' },
    { question: 'Почему 0 < value < 10 не проверяет диапазон?', answer: 'Первое сравнение даёт boolean. Второе сравнивает boolean с числом. Запишите две проверки отдельно и объедините их через &&.' },
    { question: 'Что возвращают && и ||?', answer: '&& возвращает первый ложный операнд либо последний. || возвращает первый истинный либо последний. После определяющего значения дальнейшие операнды пропускаются.' },
  ],
  sources: [
    { label: 'MDN · Выражения и операторы', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators' },
    { label: 'MDN · Приоритет операторов', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence' },
  ],
}

export const operatorTasks = exercises(operators.id, [
  { id: 'order-total', title: 'Сумма заказа с доставкой', difficulty: 'beginner', description: 'Известны цена единицы price, количество quantity и доставка shipping. Запишите итоговую сумму заказа в result.',
    criteria: ['Доставка прибавляется один раз.', 'Количество 0 оставляет только стоимость доставки.'],
    cases: [{ inputs: { price: 120, quantity: 3, shipping: 80 }, expected: 440 }, { inputs: { price: 10, quantity: 0, shipping: 5 }, expected: 5 }],
    solution: 'const result = price * quantity + shipping', explanation: 'Стоимость всех товаров вычисляется до сложения с доставкой.' },
  { id: 'unpacked-units', title: 'Остаток упаковки', difficulty: 'beginner', description: 'Есть целое неотрицательное количество деталей stock. В коробку помещается size деталей, size положительно. Запишите в result количество деталей вне полных коробок.',
    criteria: ['Для целого количества коробок результат 0.', 'Остаток меньше размера коробки.'],
    cases: [{ inputs: { stock: 17, size: 5 }, expected: 2 }, { inputs: { stock: 20, size: 5 }, expected: 0 }],
    solution: 'const result = stock % size', explanation: 'Оператор % даёт остаток после разбиения на группы размера size.' },
  { id: 'delivery-range', title: 'Допустимый вес доставки', difficulty: 'basic', description: 'Сервис принимает вес weight от minWeight до maxWeight включительно. Запишите в result, подходит ли посылка.',
    criteria: ['Обе границы принимаются.', 'Вес вне диапазона отклоняется.'],
    cases: [{ inputs: { weight: 5, minWeight: 5, maxWeight: 10 }, expected: true }, { inputs: { weight: 11, minWeight: 5, maxWeight: 10 }, expected: false }, { inputs: { weight: 10, minWeight: 5, maxWeight: 10 }, expected: true }, { inputs: { weight: 4, minWeight: 5, maxWeight: 10 }, expected: false }],
    solution: 'const result = weight >= minWeight && weight <= maxWeight', explanation: 'Проверки нижней и верхней границы должны быть истинны одновременно.' },
  { id: 'exact-coupon', title: 'Код скидки без преобразования', difficulty: 'basic', description: 'Поступило значение submitted. В expectedCode хранится код. Запишите true в result, если значения совпадают по типу и содержимому.',
    criteria: ['Число и строка с теми же цифрами различаются.', 'Пробелы и регистр учитываются.'],
    cases: [{ inputs: { submitted: '25', expectedCode: '25' }, expected: true }, { inputs: { submitted: 25, expectedCode: '25' }, expected: false }, { inputs: { submitted: ' 25', expectedCode: '25' }, expected: false }, { inputs: { submitted: 'sale', expectedCode: 'SALE' }, expected: false }],
    solution: 'const result = submitted === expectedCode', explanation: 'Строгое равенство сохраняет различие между строкой и числом.' },
  { id: 'preview-permission', title: 'Право на предпросмотр', difficulty: 'challenge', description: 'Предпросмотр доступен автору isAuthor или редактору isEditor. Если материал заблокирован isLocked, доступ закрыт для всех. Сохраните решение в result.',
    criteria: ['В незаблокированном материале достаточно одной роли.', 'Блокировка имеет приоритет для обеих ролей.'],
    cases: [{ inputs: { isAuthor: true, isEditor: false, isLocked: false }, expected: true }, { inputs: { isAuthor: false, isEditor: true, isLocked: true }, expected: false }, { inputs: { isAuthor: false, isEditor: true, isLocked: false }, expected: true }, { inputs: { isAuthor: false, isEditor: false, isLocked: false }, expected: false }, { inputs: { isAuthor: true, isEditor: false, isLocked: true }, expected: false }],
    solution: 'const result = (isAuthor || isEditor) && !isLocked', explanation: 'Скобки проверяют право любой роли. Затем проверка исключает заблокированный материал.' },
])
