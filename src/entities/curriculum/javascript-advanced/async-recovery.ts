import { advancedRef, basicRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { exercise, multiple, output, section, single } from '../material'

export const asyncRecovery: JavaScriptTopic = {
  lesson: {
    id: 'async-recovery', status: 'ready', title: 'Отказы Promise и восстановление интерфейса',
    description: 'Проводите отказ через цепочку, обрабатывайте ожидаемые ошибки и освобождайте ресурсы.',
    difficulty: 'challenge', durationMinutes: 32, keywords: ['Promise', 'await', 'rejection', 'finally', 'ошибка', 'повтор запроса'],
    prerequisites: [advancedRef('promises-async'), basicRef('error-handling')], related: [{ moduleId: 'web-tools', lessonId: 'rest-fetch' }],
    objectives: ['Дождаться отказа в границе try/catch.', 'Отличать восстановление от проброса.', 'Завершить loading и сохранить причину ошибки.'],
    sections: [
      section('await-boundary', 'Граница работает только для ожидаемого результата', 'В async-функции await возобновляет выполнение с результатом Promise или бросает причину отказа. Если задача запущена внутри try без await, поздний отказ обычно находится вне этого catch. При возврате чужого Promise без await вызывающий сможет обработать отказ, но локальный catch — нет. Обрабатывайте отказ там, где известен исход операции.',
        ['Заменяем ошибку чтения состоянием экрана', "async function loadView() {\n  try { return await Promise.reject(new Error('offline')) }\n  catch { return 'unavailable' }\n}\nloadView().then(status => console.log(status)) // unavailable", 'await переносит отказ в локальный try.', 'catch возвращает обычную строку, поэтому внешний Promise выполняется успешно.']),
      section('recover-or-rethrow', 'Восстановление меняет исход', 'catch(handler) возвращает новый Promise. Если handler вернул полезный fallback, цепочка переходит в исполненное состояние. Если он бросил ошибку или вернул отклонённый Promise, цепочка остаётся отклонённой. При невозможности восстановиться пробросьте причину вместо выдачи пустого успешного результата.',
        ['Фиксируем код отказа сохранения', "const save = Promise.reject(new Error('quota'))\nconst status = save.catch(error => { throw error })\nstatus.then(() => 'ready', error => error.message).then(value => console.log(value)) // quota", 'Промежуточный catch передал ту же ошибку дальше.', 'Последняя граница знает, где показать сообщение.']),
      section('loading', 'Завершаем загрузку на любой ветке', 'finally подходит для снятия loading. Он обычно пропускает исходный результат, но его собственный отказ может заменить исходную ошибку. При параллельных запросах одного флага бывает мало: сохраните идентификатор актуального запроса и обновляйте интерфейс только для него.',
        ['Снимаем индикатор после ответа', "let loading = true\nPromise.resolve({ count: 0 })\n  .finally(() => { loading = false })\n  .then(() => console.log(loading)) // false", 'finally работает до следующего then.', 'Ответ не заменяется результатом присваивания внутри callback.']),
    ],
    mistakes: [{ title: 'Ожидать catch без await', explanation: 'Если исключение приходит из Promise позже, ожидайте его в try или возвращайте цепочку с обработчиком.' }, { title: 'Считать любой fallback успехом операции', explanation: 'Пустое значение может быть штатным. Если интерфейсу важно различить ошибку и пустой ответ, возвращайте разные статусы.' }],
    cheatSheet: ['await отклонённого Promise бросает в текущей async-функции.', 'Возврат из catch восстанавливает, throw сохраняет отказ.', 'finally очищает, отдельный статус объясняет, что произошло.'],
    questions: [
      output('recover-value', 'Что получит следующий then после восстановления?', 'Promise.reject(new Error()).catch(() => 4).then(value => console.log(value))', ['undefined', '0', '4', 'NaN'], 2, 'Возвращённое число становится исполненным результатом цепочки.'),
      output('finish-value', 'Подменяет ли возврат обычного значения из finally исходный результат?', 'Promise.resolve(2).finally(() => 5).then(value => console.log(value))', ['2', '5', '7', 'undefined'], 0, 'Успешное завершение finally сохраняет исходный результат.'),
      multiple('continue-rejection', 'Какие действия callback в catch сохранят отказ дальше?', ['Бросить прежнюю ошибку', 'Вернуть отклонённый Promise', 'Вернуть пустой массив', 'Завершиться без return'], [0, 1], 'Обычный возврат, включая undefined, превращает цепочку в исполненную.'),
      single('catch-current', 'Что нужно сделать, чтобы локальный try/catch перехватил отказ load()?', ['Вызвать load() без ожидания', 'Поместить await load() внутрь try', 'Вызвать setTimeout после catch', 'Добавить return после try'], 1, 'await выполняется внутри границы обработки отказа.'),
      single('loading-race', 'Первый запрос завершился после второго. Как защитить результат второго?', ['Сбрасывать весь экран при каждом ответе', 'Сравнивать идентификатор ответа с актуальным запросом', 'Сравнивать длины результатов', 'Снимать loading заранее'], 1, 'Ответ старого запроса больше не является актуальным.'),
    ],
    interview: [
      open('Почему try { return load() } внутри async-функции может не поймать поздний отказ load()?', 'Если load вернул Promise без синхронного throw, try успел завершиться. Отказ получает вызывающий код. Чтобы перехватить его локально, используйте return await load() внутри try.', ['Разберите отдельно синхронный throw и Promise, который отклонится позже.'], 'Ожидать catch без await'),
      open('Как отличить в интерфейсе пустой успешный ответ от восстановления после отказа?', 'Возвращайте статус с данными отдельно от статуса ошибки или деградации. Пустой список остаётся успешным состоянием, а ошибка может показывать кнопку повторения.', ['Назовите, кто выбирает текст ошибки и где завершается loading.'], 'Считать любой fallback успехом операции'),
    ],
    sources: [{ label: 'MDN · Using promises', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises' }, { label: 'MDN · Promise.prototype.finally()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally' }],
  },
  tasks: [
    exercise('async-recover-count', 'Резервное число для виджета', 'beginner', 'Сымитируйте ответ без сети. При ok = true операция асинхронно отдаёт count. При false она отклоняется. Верните Promise в result, который исполняется с count или fallback соответственно.',
      ['Нулевой ответ не заменяется на fallback.', 'Потребитель получает Promise.'],
      [fixture({ ok: true, count: 0, fallback: 2 }, 0), fixture({ ok: true, count: 9, fallback: 2 }, 9), fixture({ ok: false, count: 9, fallback: 2 }, 2)],
      "const request = ok ? Promise.resolve(count) : Promise.reject(new Error('offline'))\nconst result = request.catch(() => fallback)", 'Ожидаемый отказ преобразуется в оговорённый резервный ответ.', { promiseResult: true }),
    exercise('async-loader-outcome', 'Статус книги с индикатором загрузки', 'basic', 'Используйте Promise. ok описывает успех запроса книги, title — значение при успехе. Верните исполняющийся Promise result с объектом { status, title, loading }. При успехе status равен "ready", при отказе "error" и title равен null. После завершения loading должен быть false.',
      ['Пустой заголовок сохраняется при успехе.', 'Индикатор выключается на обеих ветках.'],
      [fixture({ ok: true, title: 'JS' }, { status: 'ready', title: 'JS', loading: false }), fixture({ ok: true, title: '' }, { status: 'ready', title: '', loading: false }), fixture({ ok: false, title: 'JS' }, { status: 'error', title: null, loading: false })],
      "let loading = true\nconst request = ok ? Promise.resolve(title) : Promise.reject(new Error('offline'))\nconst result = request.then(title => ({ status: 'ready', title }), () => ({ status: 'error', title: null }))\n  .finally(() => { loading = false }).then(state => ({ ...state, loading }))", 'Две ветки создают разные состояния. Состояние индикатора читается после очистки.', { promiseResult: true }),
    exercise('async-retry-once', 'Повтор сохранения при временной ошибке', 'challenge', 'attempts содержит исходы вызовов "ok", "temporary" или "blocked". В массиве две позиции, но второго вызова нет при успехе или blocked первой попытки. Повторите один раз только после temporary. Верните Promise result с { status, calls }, где status — исход последней выполненной попытки.',
      ['Успех и блокировка завершают работу сразу.', 'Две временные ошибки не запускают третий вызов.'],
      [fixture({ attempts: ['ok', 'blocked'] }, { status: 'ok', calls: 1 }), fixture({ attempts: ['blocked', 'ok'] }, { status: 'blocked', calls: 1 }), fixture({ attempts: ['temporary', 'ok'] }, { status: 'ok', calls: 2 }), fixture({ attempts: ['temporary', 'temporary'] }, { status: 'temporary', calls: 2 }), fixture({ attempts: ['temporary', 'blocked'] }, { status: 'blocked', calls: 2 })],
      "let calls = 0\nfunction save() {\n  const status = attempts[calls++]\n  return status === 'ok' ? Promise.resolve(status) : Promise.reject(status)\n}\nasync function run() {\n  for (;;) {\n    try { return { status: await save(), calls } }\n    catch (status) { if (status !== 'temporary' || calls === 2) return { status, calls } }\n  }\n}\nconst result = run()", 'Число вызовов и конкретный код отказа управляют ограниченным повтором.', { promiseResult: true }),
  ],
}
