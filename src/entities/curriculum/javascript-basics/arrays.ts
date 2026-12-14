import type { ReadyLesson } from '../model'
import { exercise, section } from '../material'
import { exercises, jsBasicsId, multiple, output, single } from './helpers'

export const lesson: ReadyLesson = {
  id: 'arrays', order: 10, status: 'ready', title: 'Массивы и работа с элементами',
  description: 'Храните упорядоченные данные, читайте позиции и обходите списки.',
  durationMinutes: 21, difficulty: 'beginner', keywords: ['массив', 'массивы', 'array', 'index', 'индекс', 'length', 'at', 'Array.isArray', 'for...of'],
  objectives: ['Создавать массив из значений.', 'Читать начало и конец списка, включая пустой случай.', 'Сознательно обновлять элемент.'],
  sections: [
    section('index', 'Литерал массива и позиции', 'Массив хранит упорядоченный список. Литерал `["чай", "кофе"]` создаёт два элемента с индексами 0 и 1. `length` определяет длину, для плотного массива последний индекс равен length - 1. Чтение несуществующего индекса возвращает undefined. Метод `at(-1)` читает с конца, а на пустом массиве тоже возвращает undefined.', [
      'Последнее уведомление', "const notifications = ['Оплачен', 'Отправлен']\nconsole.log(notifications.at(-1)) // Отправлен\nconsole.log(notifications.length) // 2",
      'at(-1) считает с конца. Индекс последнего элемента при обычной записи был бы 1.', 'Чтение не изменяет список.',
    ]),
    section('walk', 'Обход списка', 'Используйте for...of, если нужны значения по порядку. Если в задаче нужна позиция, обычный for с i от 0 до length - 1 даёт и индекс, и значение. Ровно такой обход подходит для нумерации результатов поиска или последовательной обработки товаров.', [
      'Формируем подписи с номерами', "const names = ['Суп', 'Чай']\nlet labels = ''\nfor (let i = 0; i < names.length; i += 1) {\n  labels += (i + 1) + ' ' + names[i] + ' '\n}\nconsole.log(labels.trim()) // 1 Суп 2 Чай",
      'Индекс i используется для чтения массива, а i + 1 — для номера на экране.', 'Внешний пробел удалён перед выводом.',
    ]),
    section('update', 'Изменение элемента и проверка типа', 'Массив — объект. Даже через const можно изменить его элемент, если сама переменная продолжает указывать на тот же массив. Присваивание далеко за пределами длины создаёт пустые позиции, которые лучше избегать в данных интерфейса. Для проверки входного значения используйте `Array.isArray(value)`: typeof обычного объекта и массива выдаёт object.', [
      'Исправляем название в списке', "const labels = ['чай', 'кофе']\nlabels[0] = 'зелёный чай'\nconsole.log(labels[0]) // зелёный чай\nconsole.log(Array.isArray(labels)) // true",
      'Присваивание по индексу меняет элемент без переназначения labels.', 'Array.isArray отличает массив от обычного объекта.',
    ]),
  ],
  mistakes: [{ title: 'Начать обход с 1', explanation: 'Нулевой элемент потеряется. При счётчике используйте диапазон 0 <= i < length.' }, { title: 'Считать const защитой от мутации', explanation: 'Связь переменной с массивом нельзя переназначить, но его элементы остаются изменяемыми.' }],
  cheatSheet: ['Первый индекс 0, последний length - 1.', 'at(-1) читает с конца.', 'for...of выдаёт значения.', 'Array.isArray нужна для проверки массива.'],
  questions: [
    output('at', 'Что напечатает код?', "console.log(['a', 'b'].at(-1))", ['a', 'b', 'undefined'], 1, 'at(-1) читает последний элемент.'),
    output('outside', 'Каков результат?', 'console.log([12][1])', ['12', '0', 'undefined'], 2, 'У массива из одного элемента есть только позиция 0.'),
    multiple('const-array', 'Что разрешено после const list = [2]?', ['list[0] = 3', 'list = [3]', 'Прочитать list.length'], [0, 2], 'const запрещает переназначение имени, но чтение и мутация содержимого возможны.'),
    single('type-check', 'Как отличить массив от обычного объекта?', ['typeof value === "array"', 'Array.isArray(value)', 'value.length > 0'], 1, 'Array.isArray различает и пустые массивы.'),
    single('iteration', 'Какое условие пропустит выход за границу при начале с i = 0?', ['i <= items.length', 'i < items.length', 'i > items.length'], 1, 'Индекс length уже находится за последним элементом.'),
  ],
  interview: [{ question: 'Чем arr[-1] отличается от arr.at(-1)?', answer: 'Скобки читают свойство с ключом "-1". at(-1) интерпретирует позицию относительно конца.' }, { question: 'Почему typeof выдаёт object для массива?', answer: 'Массив является специализированным объектом JavaScript. Для определения массива предназначен Array.isArray.' }],
  sources: [{ label: 'MDN · Array', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array' }],
  related: [{ moduleId: jsBasicsId, lessonId: 'loops' }, { moduleId: jsBasicsId, lessonId: 'array-methods' }, { moduleId: jsBasicsId, lessonId: 'objects' }],
}

export const tasks = exercises(lesson.id, [
  exercise('array-last-alert', 'Свежая строка уведомлений', 'beginner', 'Верните последнее сообщение из alerts. При пустом списке нужен текст «Нет уведомлений».', ['Пустой текст сообщения считается существующим.'], [
    { inputs: { alerts: ['A', 'B'] }, expected: 'B' }, { inputs: { alerts: [] }, expected: 'Нет уведомлений' }, { inputs: { alerts: ['A', ''] }, expected: '' },
  ], "const result = alerts.length ? alerts[alerts.length - 1] : 'Нет уведомлений'", 'Длина отличает пустой список от списка с последним пустым сообщением.'),
  exercise('array-total-stock', 'Сумма остатков на складах', 'basic', 'Из массива чисел stocks получите общее количество товара. Пустой список соответствует нулю.', ['Учитывается каждый элемент.'], [
    { inputs: { stocks: [3, 0, 8] }, expected: 11 }, { inputs: { stocks: [] }, expected: 0 },
  ], 'let result = 0\nfor (const units of stocks) result += units', 'Счётчик начинает с нуля и прибавляет каждое значение.'),
  exercise('array-second-choice', 'Проверка второй рекомендации', 'challenge', 'Если suggestions — массив с минимум двумя позициями, верните второе значение. Для остальных входов верните null.', ['Обычные строки и объекты не считаются массивами.', 'Второй элемент может быть ложным значением.'], [
    { inputs: { suggestions: ['A', false] }, expected: false }, { inputs: { suggestions: [] }, expected: null }, { inputs: { suggestions: 'AB' }, expected: null },
  ], 'const result = Array.isArray(suggestions) && suggestions.length >= 2 ? suggestions[1] : null', 'Сначала проверяем тип, затем наличие второй позиции.'),
])
