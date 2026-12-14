import type { ReadyLesson } from '../model'
import { exercise, multiple, output, section, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'promises-async', status: 'ready', order: 7, title: 'Асинхронность, Promise и async/await',
  description: 'Собирайте результаты асинхронных операций и выбирайте между последовательным и параллельным ожиданием.',
  durationMinutes: 33, difficulty: 'challenge', keywords: ['асинхронность', 'async', 'await', 'Promise', 'then', 'all', 'allSettled', 'race', 'any', 'fulfill', 'reject'],
  objectives: ['Различать ожидание, исполнение и отклонение промиса.', 'Продолжать цепочку через возвращаемые значения.', 'Выбирать статический метод Promise по контракту.'],
  sections: [
    section('promise', 'Обещание будущего результата', 'Асинхронная операция может завершиться после текущего кода. Promise сначала может быть pending, затем становится fulfilled со значением или rejected с причиной. После перехода в конечное состояние оно не меняется. Вызов resolve с другим ожидающим Promise связывает с ним исход, но сам ещё не означает, что результат уже готов. then возвращает новый промис. Возврат значения передаёт его дальше, возврат промиса приостанавливает следующую реакцию до его результата, а исключение отклоняет цепочку.', [
      'Обрабатываем полученное количество', "const pending = Promise.resolve(4)\npending.then(count => count * 2).then(total => {\n  console.log(total) // 8\n})",
      'Первая реакция получает 4 и возвращает 8.', 'Вторая реакция читает результат нового промиса.',
    ]),
    section('groups', 'Выбор результата из группы', 'Promise.all выполняется со списком результатов в порядке входов и отклоняется при первом отказе. Promise.allSettled ждёт всех и отдаёт результаты со статусами. Promise.any возвращает первое успешное значение и отклоняется с AggregateError, когда все операции неуспешны. Promise.race берёт первое завершение любого вида. Эти методы не отменяют остальные операции. Promise.resolve приводит значение к промису, Promise.reject создаёт отказ.', [
      'Независимо получаем профиль и настройки', "(async () => {\n  const user = Promise.resolve('Лена')\n  const prefs = Promise.resolve('dark')\n  const values = await Promise.all([user, prefs])\n  console.log(values.join(',')) // Лена,dark\n})()",
      'Оба промиса создаются до await. Результаты возвращаются по порядку входного массива.', 'Если нужна отчётность об обеих ошибках, подойдёт allSettled.',
    ]),
    section('await', 'Пошаговая запись через await', 'async-функция всегда возвращает промис. await приостанавливает её продолжение, но не блокирует остальной JavaScript. При успехе выражение даёт значение, при отказе бросает исключение в текущем async-вызове. Зависимые операции выполняйте по порядку. Независимые можно запустить заранее и дождаться вместе. В учебных примерах асинхронные операции имитируются без внешней сети.', [
      'Следующий шаг зависит от результата первого', "(async () => {\n  const id = await Promise.resolve(3)\n  const title = await Promise.resolve('Заказ ' + id)\n  console.log(title) // Заказ 3\n})()",
      'Первый await получает идентификатор.', 'Второй шаг использует его, поэтому запускать этот шаг заранее нельзя без изменения контракта.',
    ]),
  ],
  mistakes: [{ title: 'Потерять промис внутри then', explanation: 'Callback с блоком должен вернуть начатую асинхронную работу. Иначе следующий then получит undefined раньше её окончания.' }, { title: 'Ожидать отмену после отказа Promise.all', explanation: 'Отклонение агрегата не прекращает уже созданные запросы. Для поддерживаемых операций нужен отдельный механизм отмены.' }],
  cheatSheet: ['then возвращает новый промис.', 'all — все успешные, allSettled — все статусы.', 'any — первый успех, race — первое завершение.', 'await не блокирует поток, но приостанавливает async-функцию.'],
  questions: [
    output('then-result', 'Какое значение получит последний обработчик?', 'Promise.resolve(2).then(x => x + 3).then(x => {\n  console.log(x)\n})', ['2', '3', '5'], 2, 'Возврат первого then передаётся последующей реакции.'),
    single('results', 'Какой метод возвращает результаты в порядке входов при успехе всех?', ['Promise.race', 'Promise.all', 'Promise.any'], 1, 'Promise.all сохраняет позиции независимо от порядка завершения.'),
    multiple('settlement', 'Какие утверждения верны?', ['async-функция возвращает промис', 'await при отказе может бросить исключение', 'Promise.race всегда выбирает успех'], [0, 1], 'Race выбирает первое завершение, включая ошибку.'),
    single('report', 'Нужны статусы каждого запроса, даже если один отклонён. Что выбрать?', ['all', 'any', 'allSettled'], 2, 'allSettled возвращает отдельный статус для каждой операции.'),
    single('any', 'Что делает Promise.any, если все операции отклонены?', ['Возвращает undefined', 'Отклоняется с AggregateError', 'Остаётся pending навсегда'], 1, 'Успешного результата нет. Ошибки собираются в AggregateError.'),
  ],
  interview: [{ question: 'Чем Promise.any отличается от Promise.race?', answer: 'any ждёт первого успеха и игнорирует отдельные отказы. race принимает первое завершение, даже если оно неуспешно.' }, { question: 'Блокирует ли await поток JavaScript?', answer: 'Нет. Он приостанавливает продолжение конкретной async-функции. Другой синхронный код и реакции среды могут выполняться.' }],
  sources: [{ label: 'MDN · Использование промисов', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises' }, { label: 'MDN · Promise', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise' }],
  related: [{ moduleId: 'javascript-basics', lessonId: 'callbacks' }, { moduleId: 'javascript-advanced', lessonId: 'async-recovery' }, { moduleId: 'javascript-advanced', lessonId: 'promise-combinators' }, { moduleId: 'javascript-advanced', lessonId: 'event-loop-errors' }],
}
export const tasks = [
  exercise('promise-label', 'Асинхронная подпись заказа', 'beginner', 'Вход id имитирует результат асинхронной операции. Создайте промис, вычисляющий строку «Заказ » с этим id.', ['result представляет промис с итоговой строкой.'], [
    { inputs: { id: 0 }, expected: 'Заказ 0' }, { inputs: { id: 11 }, expected: 'Заказ 11' },
  ], "const result = Promise.resolve(id).then(value => 'Заказ ' + value)", 'then использует исполненное значение и передаёт новую строку.', { promiseResult: true }),
  exercise('promise-order-settings', 'Совместная загрузка данных', 'basic', 'Имитируйте независимые операции для name и theme. Итоговый промис должен возвращать оба значения в указанном порядке.', ['Порядок сохраняется, даже если один результат готов раньше.'], [
    { inputs: { name: 'Лена', theme: 'dark' }, expected: ['Лена', 'dark'] }, { inputs: { name: '', theme: null }, expected: ['', null] },
  ], 'const result = Promise.all([Promise.resolve(name), Promise.resolve(theme)])', 'all собирает успехи в порядке входного массива.', { promiseResult: true }),
  exercise('promise-status-report', 'Статусы независимых запросов', 'challenge', 'Для массива checks имитируйте успешный запрос при true и отклонённый при false. Верните промис со списком строк fulfilled или rejected в исходном порядке.', ['Отказ одного запроса не отменяет отчёт по остальным.', 'Пустой список даёт пустой отчёт.'], [
    { inputs: { checks: [true, false, true] }, expected: ['fulfilled', 'rejected', 'fulfilled'] }, { inputs: { checks: [false] }, expected: ['rejected'] }, { inputs: { checks: [] }, expected: [] },
  ], "const operations = checks.map(ok => ok ? Promise.resolve('ok') : Promise.reject(new Error('offline')))\nconst result = Promise.allSettled(operations).then(rows => rows.map(row => row.status))", 'allSettled ждёт все результаты и передаёт статусы без выбрасывания одной из ошибок.', { promiseResult: true }),
]
