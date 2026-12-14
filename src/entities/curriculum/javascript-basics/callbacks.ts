import type { ReadyLesson } from '../model'
import { exercise, section } from '../material'
import { exercises, jsBasicsId, multiple, output, single } from './helpers'

export const lesson: ReadyLesson = {
  id: 'callbacks', order: 12, status: 'ready', title: 'Callback-функции',
  description: 'Передавайте действия как значения и понимайте, кто вызывает функцию.',
  durationMinutes: 20, difficulty: 'basic', keywords: ['callback', 'колбэк', 'функция обратного вызова', 'higher-order function', 'синхронный'],
  objectives: ['Передавать функцию без вызова.', 'Настраивать обработку общим алгоритмом.', 'Отличать синхронный вызов от отложенного.'],
  sections: [
    section('pass', 'Функция как аргумент', 'Callback — функция, которую вы передаёте другому коду, чтобы тот вызвал её в нужном месте. В `process(value, normalize)` передаётся сама функция. Запись `normalize(value)` сразу вычисляет результат. Получатель решает, когда вызвать callback, с какими аргументами и что сделать с результатом.', [
      'Настраиваем форматирование', "function format(value, formatter) {\n  return formatter(value)\n}\nconst clean = text => text.trim()\nconsole.log(format('  профиль ', clean)) // профиль",
      'В format поступает функция clean и одна строка.', 'Внутри format вызывает её и возвращает очищенный текст.',
    ]),
    section('reuse', 'Отделяем обход от работы с элементом', 'Функция высшего порядка принимает функцию или возвращает её. При обходе массива это позволяет один раз описать перебор, а проверку передавать отдельно. Callback, возвращающий результат проверки, называют предикатом. Его можно переиспользовать между фильтром и проверкой формы, если смысл одинаков.', [
      'Считаем подходящие значения', 'function countWhere(items, accepts) {\n  let count = 0\n  for (const item of items) if (accepts(item)) count += 1\n  return count\n}\nconsole.log(countWhere([0, 5, 8], value => value > 0)) // 2',
      'Обход передаёт предикату один элемент за раз.', 'Для 5 и 8 проверка возвращает true, счётчик увеличивается дважды.',
    ]),
    section('timing', 'Кто определяет момент вызова', 'Передача callback сама по себе ничего не говорит о времени. В countWhere вызовы синхронные и происходят до возврата. Обработчик события браузер вызывает позже, когда событие действительно произошло. В примере click — обычная функция, имитирующая диспетчеризацию без браузера.', [
      'Регистрируем действие отдельно от вызова', "let status = 'ожидание'\nconst listeners = []\nlisteners.push(() => { status = 'нажато' })\nconsole.log(status) // ожидание\nconst click = listeners[0]\nclick()\nconsole.log(status) // нажато",
      'Добавление функции в список не запускает тело.', 'Только явный вызов меняет status.',
    ]),
  ],
  mistakes: [{ title: 'Передать callback() вместо callback', explanation: 'Круглые скобки запускают вызов немедленно. Для настройки аргументов передайте обёртку `() => callback(arg)`.' }, { title: 'Считать callback всегда асинхронным', explanation: 'Как и когда вызывается функция, определяет API. Проверьте контракт вызывающего кода.' }],
  cheatSheet: ['Передача: fn, вызов: fn().', 'Предикат отвечает на вопрос о значении.', 'Результат callback учитывается только если вызывающий код его читает.', 'Синхронность определяется контрактом API.'],
  questions: [
    single('reference', 'Как передать clean без немедленного вызова?', ['clean()', 'clean', 'return clean()'], 1, 'Имя без круглых скобок даёт саму функцию.'),
    output('twice', 'Что выведет код?', 'const twice = operation => operation(operation(2))\nconsole.log(twice(value => value + 3))', ['5', '8', '10'], 1, 'Сначала 2 + 3, затем 5 + 3.'),
    multiple('control', 'Что задаёт вызывающий код для callback?', ['Когда запустить функцию', 'Какие аргументы передать', 'Как целиком переписать её тело'], [0, 1], 'Получатель управляет вызовом и аргументами, реализацию приносит переданная функция.'),
    single('async', 'Всегда ли callback выполняется позже?', ['Да', 'Нет, зависит от API', 'Только если это стрелочная функция'], 1, 'Многие методы массива вызывают callback синхронно.'),
    output('call-count', 'Что увидите в консоли?', 'let hits = 0\nconst run = callback => callback()\nrun(() => { hits += 1 })\nconsole.log(hits)', ['0', '1', 'undefined'], 1, 'run вызывает переданное действие один раз.'),
  ],
  interview: [
    { question: 'Что такое функция высшего порядка?', answer: 'Функция, которая получает функцию как аргумент или возвращает её.' },
    {
      question: 'Как передать callback с аргументом, который уже известен?',
      answer: 'Передайте функцию-обёртку, например `() => save(id)`. Она прочитает id при своём вызове.',
      criteria: ['Получатель может вызвать переданную функцию без аргументов, даже если `save` требует `id`.'],
      mistakeTitles: ['Передать callback() вместо callback'],
    },
  ],
  sources: [{ label: 'MDN · Callback function', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Callback_function' }, { label: 'MDN · Функции', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions' }],
  related: [{ moduleId: jsBasicsId, lessonId: 'arrow-functions' }, { moduleId: jsBasicsId, lessonId: 'map' }],
}

export const tasks = exercises(lesson.id, [
  exercise('callback-format-price', 'Настройка подписи цены', 'beginner', 'Напишите функцию, вызывающую переданное форматирование для value. В качестве форматирования передайте функцию с окончанием « ₽».', ['Подпись возвращается из callback.'], [
    { inputs: { value: 0 }, expected: '0 ₽' }, { inputs: { value: 125 }, expected: '125 ₽' },
  ], "const format = (amount, decorate) => decorate(amount)\nconst result = format(value, amount => amount + ' ₽')", 'format делегирует построение подписи переданной функции.'),
  exercise('callback-count-visible', 'Счётчик непустых строк', 'basic', 'Посчитайте строки непустые после очистки краёв. Вынесите обход в функцию, принимающую проверку элемента.', ['Пробельная строка не считается.', 'Пустой список даёт 0.'], [
    { inputs: { values: ['', '  a ', ' '] }, expected: 1 }, { inputs: { values: [] }, expected: 0 },
  ], "function count(list, match) {\n  let hits = 0\n  for (const text of list) if (match(text)) hits += 1\n  return hits\n}\nconst result = count(values, text => text.trim() !== '')", 'Обход не знает правила видимости. Предикат применяет его к каждой строке.'),
  exercise('callback-two-stages', 'Два этапа обработки текста', 'challenge', 'Напишите функцию, применяющую два действия последовательно к одному значению. Для raw сначала удалите пробелы по краям, затем добавьте префикс prefix.', ['Второй этап получает результат первого.'], [
    { inputs: { raw: ' a ', prefix: '#' }, expected: '#a' }, { inputs: { raw: ' ', prefix: '@' }, expected: '@' },
  ], 'const pipe = (value, first, second) => second(first(value))\nconst result = pipe(raw, text => text.trim(), text => prefix + text)', 'Вложенный вызов вычисляет аргумент второго этапа.'),
])
