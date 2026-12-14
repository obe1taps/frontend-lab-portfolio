import type { ReadyLesson } from '../model'
import { exercise, section } from '../material'
import { exercises, jsBasicsId, multiple, output, single } from './helpers'

export const lesson: ReadyLesson = {
  id: 'find', order: 15, status: 'ready', title: 'Методы find и findIndex',
  description: 'Получайте первое совпадение или его позицию и явно обрабатывайте отсутствие.',
  durationMinutes: 19, difficulty: 'basic', keywords: ['массив', 'array', 'find', 'findIndex', 'предикат', 'индекс', 'поиск'],
  objectives: ['Выбирать результат поиска по назначению.', 'Проверять пустой результат.', 'Сохранять первое совпадение при повторах.'],
  sections: [
    section('value', 'Первый элемент по условию', '`find(predicate)` проверяет элементы по порядку и останавливается на первом истинном результате. Возвращается сам элемент или undefined, если подходящих нет. Для карточки товара достаточно одной записи, поэтому собирать все совпадения через filter избыточно.', [
      'Находим первую подходящую цену', 'const prices = [110, 80, 60]\nconst match = prices.find(price => price <= 100)\nconsole.log(match) // 80',
      '110 не проходит условие, 80 проходит.', '60 не проверяется, поскольку первое совпадение уже найдено.',
    ]),
    section('position', 'Когда нужна позиция', '`findIndex(predicate)` возвращает индекс первого совпадения или -1. Индекс 0 — успешный поиск. Перед чтением, удалением либо заменой по позиции проверьте результат. Особенно важно не передавать -1 в splice без проверки: метод интерпретирует его как позицию от конца.', [
      'Выбираем вкладку по префиксу', "const tabs = ['Каталог', 'Корзина']\nconst index = tabs.findIndex(name => name.startsWith('Ката'))\nconsole.log(index) // 0",
      'Предикат истинен на первом элементе.', 'Индекс 0 пригоден для чтения, даже если Boolean(0) ложен.',
    ]),
    section('absence', 'Результат по умолчанию', 'Если undefined не является допустимым результатом, его можно обработать сравнением либо через `??`. Для числа 0 выбирайте именно проверку отсутствия. Если найденным элементом законно может быть undefined, findIndex позволяет отличить совпадение от провала по индексу.', [
      'Доступные места, включая ноль', 'const seats = [0, 2]\nconst match = seats.find(value => value === 0)\nconsole.log(match ?? 12) // 0',
      'find возвращает найденный ноль.', 'Запасное значение применяется только для null и undefined.',
    ]),
  ],
  mistakes: [{ title: 'Вызвать if (index)', explanation: 'Успех на позиции 0 считается ложным, а -1 истинным. Проверьте index !== -1.' }, { title: 'Менять результат find без копии', explanation: 'Для объекта find возвращает тот же объект, который содержится в массиве. Изменение его поля видно через обе ссылки.' }],
  cheatSheet: ['find → первое значение или undefined.', 'findIndex → первый индекс или -1.', 'Оба прекращают поиск на первом совпадении.', 'filter пригодится для всех совпадений.'],
  questions: [
    output('first', 'Что выведет поиск?', 'console.log([7, 9, 5].find(value => value > 6))', ['7', '9', '5'], 0, 'Первое подходящее значение — 7.'),
    output('miss', 'Что вернёт поиск индекса?', 'console.log([1, 2].findIndex(value => value > 2))', ['undefined', '-1', '0'], 1, 'Ни один элемент не проходит строгое сравнение.'),
    multiple('choose', 'Что доступно сразу после findIndex?', ['Позиция первого совпадения', 'Сигнал отсутствия через -1', 'Массив всех совпадений'], [0, 1], 'Метод возвращает один индекс либо -1.'),
    single('zero', 'Как проверить успех, сохранив индекс 0?', ['index !== -1', 'Boolean(index)', 'index > 0'], 0, 'Сравнение с -1 различает найденные и ненайденные индексы.'),
    single('early', 'Сколько проверок выполнится, если первый элемент непустого массива подходит?', ['Одна', 'По числу элементов', 'Ни одной'], 0, 'После первого успеха дальнейший обход не нужен.'),
  ],
  interview: [{ question: 'Чем find отличается от findIndex?', answer: 'find возвращает элемент или undefined, findIndex — позицию или -1.' }, { question: 'Когда не стоит проверять результат find через ||?', answer: 'Когда допустимы ложные значения, например 0. Для отсутствия часто подходит ?? или явная проверка на undefined.' }],
  sources: [{ label: 'MDN · Array.find', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find' }, { label: 'MDN · Array.findIndex', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/findIndex' }],
  related: [{ moduleId: jsBasicsId, lessonId: 'filter' }, { moduleId: jsBasicsId, lessonId: 'some-every' }],
}
export const tasks = exercises(lesson.id, [
  exercise('find-budget-option', 'Первый вариант в бюджете', 'beginner', 'Из prices верните первую цену не выше budget. Если подходящей нет, верните null.', ['Ноль и точная граница допускаются.'], [
    { inputs: { prices: [110, 90, 60], budget: 90 }, expected: 90 }, { inputs: { prices: [0], budget: 10 }, expected: 0 }, { inputs: { prices: [], budget: 10 }, expected: null },
  ], 'const result = prices.find(price => price <= budget) ?? null', 'Выбирается первое совпадение, отсутствие переводится в null.'),
  exercise('find-tab-index', 'Позиция подходящей вкладки', 'basic', 'Верните индекс первой строки из labels, начинающейся с prefix с учётом регистра. При отсутствии верните -1.', ['Индекс 0 является успешным результатом.'], [
    { inputs: { labels: ['Новости', 'Настройки'], prefix: 'Но' }, expected: 0 }, { inputs: { labels: ['Новости'], prefix: 'но' }, expected: -1 },
    { inputs: { labels: ['Новости', 'Правила', 'Программа'], prefix: 'Пр' }, expected: 1 },
  ], 'const result = labels.findIndex(label => label.startsWith(prefix))', 'Предикат проверяет начало каждой строки.'),
  exercise('find-replace-first', 'Замена первого совпадения', 'challenge', 'В отдельной копии ids замените первое вхождение previous на next. Если previous отсутствует, верните копию без изменений.', ['Изменяется только первая подходящая позиция.', 'Ненайденный элемент не меняет конец.'], [
    { inputs: { ids: [2, 1, 2], previous: 2, next: 5 }, expected: [5, 1, 2] }, { inputs: { ids: [2], previous: 0, next: 5 }, expected: [2] },
  ], 'const result = ids.slice()\nconst index = ids.findIndex(id => id === previous)\nif (index !== -1) result[index] = next', 'Возвращается собственная копия, а позиция заменяется только после подтверждения поиска.', { preserveInputs: true, freshResult: 'shallow' }),
])
