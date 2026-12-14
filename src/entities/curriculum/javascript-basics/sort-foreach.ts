import type { ReadyLesson } from '../model'
import { exercise, section } from '../material'
import { exercises, jsBasicsId, multiple, output, single } from './helpers'

export const lesson: ReadyLesson = {
  id: 'sort-foreach', order: 18, status: 'ready', title: 'Методы sort и forEach',
  description: 'Управляйте порядком элементов и отличайте преобразование данных от действий.',
  durationMinutes: 24, difficulty: 'basic', keywords: ['массив', 'array', 'sort', 'toSorted', 'forEach', 'comparator', 'компаратор', 'мутация'],
  objectives: ['Задавать числовой порядок.', 'Сортировать с мутацией или с копией.', 'Обходить список ради действий и понимать ограничения forEach.'],
  sections: [
    section('sort', 'Сортировка и компаратор', '`sort()` меняет исходный массив и по умолчанию сравнивает строковые формы значений в порядке кодовых единиц UTF-16. Для чисел задайте компаратор. Отрицательный результат ставит a раньше b, положительный — позже, ноль сохраняет относительный порядок эквивалентных элементов. Правило должно быть согласованным для любых сравниваемых пар.', [
      'Сравниваем строковый и числовой порядок', "const ids = [8, 10, 2]\nconsole.log(ids.slice().sort().join(',')) // 10,2,8\nconsole.log(ids.sort((a, b) => a - b).join(',')) // 2,8,10",
      'В строковом порядке «10» начинается с 1 и идёт перед «2».', 'Разность a - b отрицательна, когда a меньше b, поэтому получается числовое возрастание.',
    ]),
    section('copy', 'Новый порядок без изменения данных', '`toSorted(compare)` отдаёт новый отсортированный массив. Это удобно, когда исходный порядок пришёл с сервера или принадлежит состоянию другого участка приложения. Если среда не поддерживает toSorted, можно сначала скопировать список через slice(), затем вызвать sort на копии. Оба способа оставляют вложенные объекты общими.', [
      'Показываем цены от дорогой к дешёвой', "const prices = [20, 3, 11]\nconst display = prices.toSorted((a, b) => b - a)\nconsole.log(display.join(',')) // 20,11,3\nconsole.log(prices.join(',')) // 20,3,11",
      'Перестановка b - a меняет направление компаратора.', 'Набор display имеет новый порядок, исходные цены остаются в том же порядке.',
    ]),
    section('foreach', 'Побочные действия для каждого элемента', '`forEach(callback)` вызывает callback для существующих позиций по порядку и возвращает undefined. Метод годится для вывода или передачи каждой записи другому обработчику. Он не поддерживает обычный break и не ждёт возвращаемых промисов. Для раннего выхода используйте for...of. Для нового списка используйте map.', [
      'Наполняем отдельный журнал', "const ids = [12, 15]\nconst logged = []\nids.forEach(id => { logged.push('ID ' + id) })\nconsole.log(logged.join(' / ')) // ID 12 / ID 15",
      'Действие записывает метку в другой массив.', 'Значение вызова forEach для построения журнала не используется.',
    ]),
  ],
  mistakes: [{ title: 'Возвращать boolean из компаратора', explanation: 'Сравнение a > b даёт 0 или 1, отрицательного результата нет. Это не описывает порядок для обеих перестановок пары.' }, { title: 'Ожидать, что return прервёт forEach', explanation: 'return завершает только один callback. Обход продолжается.' }],
  cheatSheet: ['Стандартный sort сравнивает строковые формы.', 'a - b — числа по возрастанию.', 'toSorted создаёт новый внешний массив.', 'forEach — действия, map — значения.'],
  questions: [
    output('default', 'Что выведется?', "console.log([2, 10].sort().join(','))", ['2,10', '10,2', '10'], 1, '«10» лексикографически идёт до «2».'),
    output('descending', 'Что выведется?', "console.log([4, 1, 10].toSorted((a, b) => b - a).join(','))", ['1,4,10', '4,1,10', '10,4,1'], 2, 'Разность b - a задаёт убывание.'),
    multiple('copy', 'Что возвращает отдельный отсортированный массив?', ['list.sort(compare)', 'list.toSorted(compare)', 'list.slice().sort(compare)'], [1, 2], 'sort мутирует вызвавший массив. В двух подходящих записях исходник не меняется.'),
    single('effects', 'Что возвращает forEach?', ['Массив результатов', 'Исходный массив', 'undefined'], 2, 'Возвращаемые callback значения игнорируются.'),
    single('stop', 'Что использовать, если обход нужно прервать через break?', ['for...of', 'forEach', 'map'], 0, 'break выходит из обычного цикла.'),
  ],
  interview: [{ question: 'Как отсортировать числа без мутации исходника?', answer: 'Используйте toSorted с числовым компаратором. Для старой среды можно сделать копию через slice и вызвать sort на копии.' }, { question: 'Чем forEach отличается от map?', answer: 'forEach выполняет действия и возвращает undefined. map собирает значения callback в новый массив.' }],
  sources: [{ label: 'MDN · Array.sort', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort' }, { label: 'MDN · Array.toSorted', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted' }, { label: 'MDN · Array.forEach', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach' }],
  related: [{ moduleId: jsBasicsId, lessonId: 'map' }, { moduleId: jsBasicsId, lessonId: 'loops' }],
}
export const tasks = exercises(lesson.id, [
  exercise('sort-price-display', 'Цены от меньшей к большей', 'beginner', 'Верните новый массив цен от меньшей к большей. Список prices оставьте как был.', ['Одинаковые цены сохраняются.'], [
    { inputs: { prices: [20, 2, 5, 2] }, expected: [2, 2, 5, 20] }, { inputs: { prices: [] }, expected: [] },
  ], 'const result = prices.toSorted((a, b) => a - b)', 'Числовой компаратор задаёт правильный порядок, а toSorted копирует список.', { preserveInputs: true, freshResult: 'shallow' }),
  exercise('foreach-audit-labels', 'Строки журнала действий', 'basic', 'Для каждого номера из ids внесите в отдельный журнал подпись «ID » плюс этот номер. Отработайте обход ради действия, сохранив порядок.', ['Один вызов записи на элемент.'], [
    { inputs: { ids: [0, 10] }, expected: ['ID 0', 'ID 10'] }, { inputs: { ids: [] }, expected: [] },
  ], "const result = []\nids.forEach(id => { result.push('ID ' + id) })", 'Каждый callback добавляет одну строку в собственный массив журнала.'),
  exercise('sort-top-stock', 'Три самых больших остатка', 'challenge', 'Для чисел quantities верните до трёх наибольших значений по убыванию. Одинаковые значения считаются разными позициями.', ['Порядок quantities сохраняется.', 'Меньше трёх элементов возвращаются все.'], [
    { inputs: { quantities: [2, 15, 11, 15, 5] }, expected: [15, 15, 11] }, { inputs: { quantities: [1, 4] }, expected: [4, 1] }, { inputs: { quantities: [] }, expected: [] },
  ], 'const result = quantities.toSorted((a, b) => b - a).slice(0, 3)', 'Сначала получаем новый порядок, затем читаем только нужный диапазон.', { preserveInputs: true }),
])
