import type { ReadyLesson } from '../model'
import { exercise, section } from '../material'
import { exercises, jsBasicsId, multiple, output, single } from './helpers'

export const lesson: ReadyLesson = {
  id: 'some-every', order: 16, status: 'ready', title: 'Методы some и every',
  description: 'Проверяйте «хотя бы один» и «все», включая случай пустого списка.',
  durationMinutes: 19, difficulty: 'basic', keywords: ['массив', 'array', 'some', 'every', 'предикат', 'квантор', 'валидация'],
  objectives: ['Формулировать проверку для группы.', 'Различать условие успеха и остановки.', 'Учитывать пустые коллекции.'],
  sections: [
    section('some', 'Достаточно одного совпадения', '`some(predicate)` возвращает true при первом истинном ответе. Если подходящих элементов нет, результат false. Метод подходит для вопроса «можем ли показать предупреждение о хотя бы одном недоступном товаре?» Когда нужна сама запись, используйте find.', [
      'Обнаруживаем недоступный товар', 'const stock = [4, 0, 9]\nconsole.log(stock.some(value => value === 0)) // true',
      'На 4 условие ложно. На 0 поиск завершается успешно.', 'Элемент 9 для результата не нужен.',
    ]),
    section('every', 'Все элементы удовлетворяют правилу', '`every(predicate)` возвращает false при первом ложном результате. Если нарушений нет, возвращает true. Так можно подтвердить, что все позиции заказа укладываются в ограничение. Метод проверяет правила над общим набором и не создаёт массив результатов.', [
      'Проверяем положительные количества', 'const counts = [2, 1, 0]\nconsole.log(counts.every(value => value > 0)) // false',
      'Два первых числа проходят.', 'На 0 проверка останавливается с false.',
    ]),
    section('empty', 'Пустой набор и противоположные правила', 'На пустом массиве some возвращает false: совпадений нет. every возвращает true: нарушений нет. Если заказ должен содержать хотя бы одну строку, проверку длины добавляют отдельно. Написать «ни один не просрочен» можно как отрицание some с предикатом просрочки.', [
      'Подтверждаем только непустой заказ', 'const items = []\nconst enabled = items.length > 0 && items.every(value => value > 0)\nconsole.log(enabled) // false',
      'Нулевая длина делает первую часть ложной, every не вызывается.', 'Без условия длины пустой заказ прошёл бы проверку every.',
    ]),
  ],
  mistakes: [{ title: 'Использовать every для правила «есть хотя бы один»', explanation: 'every проверяет отсутствие нарушений. Для существования совпадения подходит some.' }, { title: 'Забыть отдельное требование непустоты', explanation: 'Для пустого массива every возвращает true. Проверьте length, если пустой массив нужно отклонить.' }],
  cheatSheet: ['some: хотя бы один, на [] → false.', 'every: без исключений, на [] → true.', 'Оба возвращают boolean и могут остановиться рано.', 'Чтобы получить значение, используйте find.'],
  questions: [
    output('some-value', 'Какой результат?', 'console.log([1, 2, 4].some(value => value > 3))', ['false', 'true', '4'], 1, 'Значение 4 удовлетворяет условию. Метод вернёт true.'),
    output('every-empty', 'Что выведет код?', 'console.log([].every(value => value > 0))', ['false', 'true', 'undefined'], 1, 'Пустой массив не содержит ни одного нарушения.'),
    multiple('stops', 'В каких ситуациях обход прекращается раньше?', ['some встретил true', 'every встретил false', 'some встретил false'], [0, 1], 'После определяющего результата последующие элементы ничего не меняют.'),
    single('none', 'Как проверить, что ни одна цена не отрицательна?', ['!prices.some(price => price < 0)', 'prices.some(price => price < 0)', 'prices.every(price => price < 0)'], 0, 'Отрицается существование хотя бы одной отрицательной цены.'),
    single('types', 'Что возвратит every при положительной проверке всех элементов?', ['Исходный массив', 'Число элементов', 'true'], 2, 'Метод отвечает логическим значением.'),
  ],
  interview: [{ question: 'Почему every на пустом массиве возвращает true?', answer: 'Метод ищет нарушение условия. На пустом наборе нарушений нет.' }, { question: 'Чем some отличается от проверки через filter и length?', answer: 'some не создаёт массив и может закончить на первом совпадении.' }],
  sources: [{ label: 'MDN · Array.some', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/some' }, { label: 'MDN · Array.every', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/every' }],
  related: [{ moduleId: jsBasicsId, lessonId: 'find' }, { moduleId: jsBasicsId, lessonId: 'filter' }],
}
export const tasks = exercises(lesson.id, [
  exercise('some-high-alert', 'Есть ли срочное уведомление', 'beginner', 'Проверьте, есть ли в priorities хотя бы одно значение не меньше urgentFrom.', ['Граница включена.', 'Пустой набор даёт false.'], [
    { inputs: { priorities: [2, 5], urgentFrom: 5 }, expected: true }, { inputs: { priorities: [], urgentFrom: 1 }, expected: false },
    { inputs: { priorities: [0, 1], urgentFrom: 5 }, expected: false },
  ], 'const result = priorities.some(priority => priority >= urgentFrom)', 'Одного совпадения достаточно для true.'),
  exercise('every-non-empty-cart', 'Готовность корзины', 'basic', 'qty содержит количества по позициям. Корзина готова, если есть хотя бы одна позиция и все количества больше нуля.', ['Пустую корзину подтвердить нельзя.'], [
    { inputs: { qty: [] }, expected: false }, { inputs: { qty: [2, 1] }, expected: true }, { inputs: { qty: [1, 0] }, expected: false },
  ], 'const result = qty.length > 0 && qty.every(value => value > 0)', 'Проверка длины отделяет пустой заказ от корректного набора.'),
  exercise('every-no-blank', 'Проверка всех подписей', 'challenge', 'Убедитесь, что среди captions нет строк, пустых после очистки краёв. Пустой список допустим.', ['Пробельная подпись недопустима.', 'Название с внешними пробелами принимается.'], [
    { inputs: { captions: [' A ', 'B'] }, expected: true }, { inputs: { captions: ['A', ' '] }, expected: false }, { inputs: { captions: [] }, expected: true },
  ], "const result = captions.every(label => label.trim() !== '')", 'Проверяется содержимое каждой подписи. Отсутствие подписей не считается нарушением.'),
])
