import type { ReadyLesson } from '../model'
import { exercise, section } from '../material'
import { exercises, jsBasicsId, multiple, output, single } from './helpers'

export const lesson: ReadyLesson = {
  id: 'functions', order: 7, status: 'ready', title: 'Функции, параметры, аргументы и return',
  description: 'Выносите расчёты в функции и используйте возвращаемое значение.',
  durationMinutes: 24, difficulty: 'beginner', keywords: ['функция', 'function', 'return', 'parameter', 'argument', 'аргумент', 'область видимости'],
  objectives: ['Объявлять и вызывать функцию.', 'Отличать параметры от переданных значений.', 'Сохранять результат вызова и пользоваться ранним возвратом.'],
  sections: [
    section('call', 'Объявление и вызов', 'Функция группирует инструкции под именем. При объявлении `function total(price, quantity) { ... }` имена в скобках — параметры. Код внутри фигурных скобок выполнится при вызове. В `total(120, 3)` числа — аргументы. Они сопоставляются с параметрами по позиции.', [
      'Переиспользуем расчёт в корзине', 'function total(price, quantity) {\n  return price * quantity\n}\nconst amount = total(120, 3)\nconsole.log(amount) // 360',
      'Вызов подставляет 120 и 3 в параметры слева направо.', 'return возвращает 360 туда, где записан вызов. Значение сохраняется в amount.',
    ]),
    section('return-value', 'Результат и границы функции', '`return` завершает текущий вызов. Без return со значением результатом будет `undefined`. Вывод в консоль полезен для диагностики, но сам по себе не возвращает значение вызывающему коду. Параметры и переменные, объявленные внутри функции через const или let, доступны внутри неё. Внешнему коду достаточно знать, какие аргументы нужны и что возвращается. При раннем возврате сначала разберите случай, в котором работа невозможна или уже завершена. Например, для пустого списка верните 0 в начале. Остаток функции тогда выполняется только для непустого списка.', [
      'Не вычисляем цену при отсутствии товара', "function amount(price, available) {\n  if (!available) return 0\n  const serviceFee = 10\n  return price + serviceFee\n}\nconsole.log(amount(80, false)) // 0",
      'При false ранний return завершает вызов.', 'Объявление serviceFee и сложение достигались бы только при наличии товара.',
    ]),
    section('defaults', 'Параметры по умолчанию', 'В `function label(name = "Гость")` запасное значение применяется, когда аргумент пропущен или равен undefined. Значения null и пустая строка сохраняются. Явно уточняйте требования интерфейса. Например, пустое имя формы иногда нужно отклонить отдельно, даже если задан параметр по умолчанию.', [
      'Подпись пользователя без имени', "function label(name = 'Гость') {\n  return 'Профиль: ' + name\n}\nconsole.log(label()) // Профиль: Гость\nconsole.log(label('Лена')) // Профиль: Лена",
      'Первый вызов получает запасное имя.', 'Второй передаёт значение. Функция применяет одинаковый формат в обоих случаях.',
    ]),
  ],
  mistakes: [
    { title: 'Использовать имя вместо вызова', explanation: '`total` обозначает функцию как значение. `total(2, 3)` запускает тело и возвращает результат.' },
    { title: 'Поставить перенос строки сразу после return', explanation: 'В такой записи JavaScript завершает return в конце строки и возвращает undefined. Поместите выражение или открывающую скобку на ту же строку.' },
  ],
  cheatSheet: ['Объявление описывает тело, вызов исполняет его.', 'Порядок аргументов соответствует порядку параметров.', 'return возвращает значение и завершает текущий вызов.', 'Запасной параметр срабатывает при undefined.'],
  questions: [
    output('arguments', 'Что получится?', 'function subtract(a, b) { return a - b }\nconsole.log(subtract(9, 2))', ['-7', '7', '11'], 1, 'Параметр a получает 9, b получает 2.'),
    single('missing-return', 'Что вернёт вызов функции, если выполнение дошло до конца без return?', ['Последнюю переменную', 'null', 'undefined'], 2, 'Возврат значения требует return с выражением.'),
    multiple('default', 'Когда сработает запасной параметр?', ['Аргумент пропущен', 'Аргумент равен null', 'Аргумент равен undefined'], [0, 2], 'Пропуск даёт undefined. null передаётся как обычное значение.'),
    output('early', 'Что выведет код?', "function state(count) {\n  if (count === 0) return 'пусто'\n  return 'есть'\n}\nconsole.log(state(0))", ['пусто', 'есть', 'undefined'], 0, 'Первый return выполняется и прекращает вызов.'),
    single('scope', 'Где можно использовать local, объявленную const внутри тела функции?', ['В любом файле', 'В области видимости, ограниченной телом', 'Только до объявления'], 1, 'Внешний код обращается к возвращаемому результату, а не к внутреннему имени.'),
  ],
  interview: [
    { question: 'Чем аргументы отличаются от параметров?', answer: 'Параметры — имена в объявлении. Аргументы — значения, передаваемые при конкретном вызове.' },
    { question: 'Зачем отделять расчёт от вывода в консоль?', answer: 'Возвращаемое значение можно сохранить, проверить и показать в разных местах. Консоль — отдельное действие для наблюдения.' },
  ],
  sources: [{ label: 'MDN · Функции', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions' }],
  related: [{ moduleId: jsBasicsId, lessonId: 'conditionals' }, { moduleId: jsBasicsId, lessonId: 'arrow-functions' }, { moduleId: jsBasicsId, lessonId: 'error-handling' }],
}

export const tasks = exercises(lesson.id, [
  exercise('function-price', 'Цена одной позиции', 'beginner', 'Опишите функцию позиции, которая получает unitPrice и units и возвращает стоимость. Запишите результат её вызова в result.', ['Вызов возвращает число. При нулевом количестве итог 0.'], [
    { inputs: { unitPrice: 120, units: 3 }, expected: 360 }, { inputs: { unitPrice: 40, units: 0 }, expected: 0 },
  ], 'function lineTotal(price, quantity) {\n  return price * quantity\n}\nconst result = lineTotal(unitPrice, units)', 'Функция получает обе части расчёта через параметры. Итог сохраняется вне тела.'),
  exercise('function-profile', 'Подпись профиля', 'basic', 'Функция получает displayName. Неуказанное имя должно дать «Гость». Явно переданная пустая строка должна сохраниться. В result запишите текст «Профиль: » с полученным именем.', ['Подстановка срабатывает при undefined.', 'Пустая строка отличается от отсутствующего аргумента.'], [
    { inputs: { displayName: undefined }, expected: 'Профиль: Гость' }, { inputs: { displayName: '' }, expected: 'Профиль: ' }, { inputs: { displayName: 'Лена' }, expected: 'Профиль: Лена' },
  ], "function profile(name = 'Гость') {\n  return 'Профиль: ' + name\n}\nconst result = profile(displayName)", 'Параметр по умолчанию применяет ровно выбранное правило для отсутствующего аргумента.'),
  exercise('function-delivery-fee', 'Стоимость доступной доставки', 'challenge', 'Функция принимает сумму total и флаг isAvailable. Когда доставка недоступна, результатом должна быть строка «недоступна». Для доступной доставки от 1000 включительно стоимость 0, иначе 80. Сохраните результат вызова.', ['Проверяется доступность до расчёта тарифа.', 'Граница 1000 входит в бесплатную доставку.'], [
    { inputs: { total: 1000, isAvailable: true }, expected: 0 }, { inputs: { total: 999, isAvailable: true }, expected: 80 }, { inputs: { total: 1000, isAvailable: false }, expected: 'недоступна' },
  ], "function getFee(amount, available) {\n  if (!available) return 'недоступна'\n  if (amount >= 1000) return 0\n  return 80\n}\nconst result = getFee(total, isAvailable)", 'Ранний возврат закрывает исключение. Остальные ветки рассчитывают цену только при доступной услуге.'),
])
