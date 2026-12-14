import type { ReadyLesson } from '../model'
import { exercise, section } from '../material'
import { exercises, jsBasicsId, multiple, output, single } from './helpers'

export const lesson: ReadyLesson = {
  id: 'reduce', order: 17, status: 'ready', title: 'Метод reduce',
  description: 'Собирайте один итог из нескольких элементов и выбирайте начальный аккумулятор.',
  durationMinutes: 24, difficulty: 'challenge', keywords: ['массив', 'array', 'reduce', 'аккумулятор', 'accumulator', 'свёртка', 'сумма'],
  objectives: ['Объяснять, что переносится между проходами.', 'Выбирать начальное значение.', 'Выбирать reduce для накопления, когда это проясняет задачу.'],
  sections: [
    section('accumulator', 'Как обновляется аккумулятор', 'В `items.reduce((acc, item) => следующийИтог, начальныйИтог)` acc — итог предыдущего шага. При первом вызове это начальное значение. Каждое возвращённое callback значение станет acc следующего шага. После обхода метод возвращает последний итог. Для денежных сумм в примерах используются целые единицы, чтобы не смешивать тему с округлением.', [
      'Суммируем стоимости позиций', 'const prices = [20, 40, 10]\nconst total = prices.reduce((sum, price) => sum + price, 0)\nconsole.log(total) // 70',
      'Начинаем с 0, затем получаем 20, 60 и 70.', 'На каждом шаге возвращается накопившееся число.',
    ]),
    section('initial', 'Начальный результат и пустой массив', 'Задавайте начальный итог явно. На пустом массиве результатом станет именно он. Без начального значения первый существующий элемент используется как аккумулятор. Для пустого массива без начального значения reduce бросает TypeError. Нейтральное начальное значение зависит от задачи: 0 для суммы, 1 для произведения, пустая строка для склейки.', [
      'Считаем сумму без позиций', 'const costs = []\nconsole.log(costs.reduce((sum, cost) => sum + cost, 0)) // 0',
      'В исходном массиве нет элементов, callback не вызывается.', 'Возвращается переданное начальное значение.',
    ]),
    section('choose', 'Модель итогового значения', 'Аккумулятор может быть объектом или массивом. Новый объект на каждом шаге не обязателен, если вы обновляете только отдельный аккумулятор, созданный внутри вычисления. Исходные элементы менять для подсчёта не нужно. Если вы только отбираете элементы или строите подписи, filter или map лучше выражают намерение.', [
      'Собираем число платных и бесплатных строк', 'const prices = [0, 15, 0, 20]\nconst counts = prices.reduce((summary, price) => {\n  if (price > 0) summary.paid += 1\n  else summary.free += 1\n  return summary\n}, { paid: 0, free: 0 })\nconsole.log(counts.free) // 2',
      'Создаётся собственный объект итогов.', 'На каждом шаге увеличивается нужный счётчик и возвращается тот же аккумулятор.',
    ]),
  ],
  mistakes: [{ title: 'Обновить аккумулятор, но не вернуть его', explanation: 'На следующий шаг попадёт undefined. Блок callback должен вернуть следующий аккумулятор.' }, { title: 'Задавать случайное начальное значение', explanation: 'Для минимума начальный ноль исказит положительный набор. Продумайте нейтральное значение и пустой случай.' }],
  cheatSheet: ['Первый acc задаётся начальным значением.', 'return переносит итог на следующий проход.', 'Пустой массив возвращает начальное значение.', 'Выбирайте структуру аккумулятора по итоговым данным.'],
  questions: [
    output('initial-sum', 'Какой получится итог?', 'console.log([2, 3].reduce((sum, value) => sum + value, 10))', ['5', '10', '15'], 2, 'Первое число добавляется к 10, затем второе.'),
    output('empty', 'Что выведет код?', 'console.log([].reduce((sum, value) => sum + value, 42))', ['42', '0', 'undefined'], 0, 'Итераций нет, сохраняется начальное значение.'),
    multiple('callback', 'Какие два значения нужны для простого накопления суммы?', ['Текущий аккумулятор', 'Текущее значение', 'Коллекция результатов каждой итерации'], [0, 1], 'Новая сумма зависит только от предыдущей суммы и текущего числа.'),
    single('no-initial', 'Что делает [].reduce(fn) без начального значения?', ['Возвращает 0', 'Возвращает undefined', 'Выбрасывает TypeError'], 2, 'Взять первый элемент для аккумулятора невозможно.'),
    single('alternative', 'Что лучше выражает отбор цен по порогу?', ['filter', 'reduce с копией всего массива на каждом шаге', 'sort'], 0, 'filter описывает отбор напрямую.'),
  ],
  interview: [{ question: 'Зачем передавать initialValue в reduce?', answer: 'Он задаёт тип и смысл итогов, а пустой случай получает предсказуемый результат.' }, { question: 'Можно ли заменить reduce обычным циклом?', answer: 'Да, переменная за пределами цикла играет роль аккумулятора. Выберите запись, в которой проще проследить итог.' }],
  sources: [{ label: 'MDN · Array.reduce', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce' }],
  related: [{ moduleId: jsBasicsId, lessonId: 'filter' }, { moduleId: jsBasicsId, lessonId: 'combined-practice' }],
}
export const tasks = exercises(lesson.id, [
  exercise('reduce-cart-sum', 'Сумма позиций корзины', 'beginner', 'Получите сумму всех цен из prices с помощью свёртки. Пустая корзина стоит 0.', ['Все значения учитываются.'], [
    { inputs: { prices: [0, 30, 20] }, expected: 50 }, { inputs: { prices: [] }, expected: 0 },
  ], 'const result = prices.reduce((total, price) => total + price, 0)', 'Числовой итог начинается с нуля и переносится между итерациями.'),
  exercise('reduce-temperature', 'Максимальная температура', 'basic', 'Для чисел readings верните максимальное значение. Если измерений нет, верните null.', ['Отрицательные измерения поддерживаются.'], [
    { inputs: { readings: [-7, -2, -5] }, expected: -2 }, { inputs: { readings: [] }, expected: null }, { inputs: { readings: [0] }, expected: 0 },
  ], 'const result = readings.reduce((highest, value) => highest === null || value > highest ? value : highest, null)', 'null отделяет отсутствие показаний от любых чисел, в том числе нуля.'),
  exercise('reduce-order-summary', 'Сводка по строкам заказа', 'challenge', 'Для costs сформируйте объект { paid, free, total }. paid — число значений больше 0, free — число нулевых, total — сумма. Все цены неотрицательны.', ['Пустому заказу соответствует три нуля.'], [
    { inputs: { costs: [0, 30, 20, 0] }, expected: { paid: 2, free: 2, total: 50 } }, { inputs: { costs: [] }, expected: { paid: 0, free: 0, total: 0 } },
  ], 'const result = costs.reduce((stats, value) => {\n  if (value > 0) stats.paid += 1\n  else stats.free += 1\n  stats.total += value\n  return stats\n}, { paid: 0, free: 0, total: 0 })', 'Отдельный аккумулятор хранит сразу три независимых показателя.'),
])
