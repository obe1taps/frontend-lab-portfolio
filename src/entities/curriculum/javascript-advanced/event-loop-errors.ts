import type { ReadyLesson } from '../model'
import { exercise, multiple, output, section, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'event-loop-errors', status: 'ready', order: 8, title: 'Event Loop и обработка ошибок',
  description: 'Предсказывайте порядок синхронного кода, микрозадач и задач. Обрабатывайте сбои и освобождайте ресурсы.',
  durationMinutes: 32, difficulty: 'challenge', keywords: ['event loop', 'call stack', 'microtasks', 'tasks', 'микрозадачи', 'task', 'таймер', 'try', 'catch', 'finally', 'Error'],
  objectives: ['Отличать стек вызовов от очереди работ среды.', 'Предсказывать простой порядок вывода.', 'Перехватывать синхронные и ожидаемые асинхронные ошибки.'],
  sections: [
    section('queues', 'Стек, задачи и микрозадачи', 'Стек вызовов содержит текущие функции. Текущий синхронный код выполняется до освобождения стека. В браузере реакции промисов и queueMicrotask попадают в очередь микрозадач. После текущей задачи при контрольной точке браузер опустошает её перед следующей задачей. Таймер ставит callback в очередь задач после минимальной задержки. Нулевая задержка не означает немедленный запуск.', [
      'Синхронный шаг, микрозадача, таймер', "const order = []\nnew Promise(done => {\n  setTimeout(() => { order.push('таймер'); done() }, 0)\n  queueMicrotask(() => { order.push('микрозадача') })\n  order.push('синхронно')\n}).then(() => {\n  console.log(order.join(',')) // синхронно,микрозадача,таймер\n})",
      'Функция, переданная в new Promise, выполняется сразу. Первая запись в журнал — «синхронно».',
      'Микрозадача добавляет запись до таймера. Промис выводит весь журнал только после таймера.',
    ]),
    section('try-catch', 'Границы try и причины ошибок', 'throw прерывает текущую ветку. try/catch обрабатывает исключения в выполняемом блоке и вызванных им функциях. Он не поймает ошибку из отдельного таймера после завершения блока. В async-функции отказ ожидаемого промиса становится исключением во время await, поэтому находится внутри соответствующего try.', [
      'Локализуем некорректный ответ', "try {\n  JSON.parse('{')\n} catch (error) {\n  console.log(error.name) // SyntaxError\n}",
      'Синтаксически неверный текст вызывает исключение при разборе.', 'catch получает объект ошибки и позволяет решить, что показать пользователю.',
    ]),
    section('finally', 'Очистка после результата или ошибки', 'Блок finally выполняется после try и catch при обычном выходе, возврате или исключении. Он подходит для остановки индикатора загрузки, снятия подписки или закрытия ресурса. Если finally сам возвращает значение или бросает исключение, он может заменить исходный результат, поэтому в блоке очистки старайтесь не возвращать значение.', [
      'Выключаем индикатор после отказа', "(async () => {\n  let loading = true\n  try {\n    await Promise.reject(new Error('offline'))\n  } catch {\n    loading = false\n  } finally {\n    loading = false\n  }\n  console.log(loading) // false\n})()",
      'Отказ промиса попадает в catch из-за await.', 'finally гарантирует очистку и в аналогичном сценарии успешного запроса.',
    ]),
  ],
  mistakes: [{ title: 'Путать задержку таймера с временем запуска', explanation: 'Таймер делает callback доступным для дальнейшего выполнения. Длинная задача или очередь микрозадач могут задержать его.' }, { title: 'Не дождаться промиса внутри try', explanation: 'Просто вызванный промис может отклониться после выхода из try. Добавьте await либо обработчик отказа.' }],
  cheatSheet: ['Синхронный код завершает стек первым.', 'Микрозадачи выполняются до следующей задачи в базовом браузерном сценарии.', 'await превращает отказ в исключение в месте ожидания.', 'finally — очистка независимо от исхода.'],
  questions: [
    output('micro-order', 'Что сохранится в порядке выполнения?', "const order = []\nnew Promise(done => {\n  queueMicrotask(() => { order.push('micro'); done() })\n  order.push('sync')\n}).then(() => {\n  console.log(order.join(','))\n})", ['micro,sync', 'sync,micro', 'sync'], 1, 'Микрозадача ждёт завершения текущего стека.'),
    single('timer', 'Когда может выполниться callback setTimeout(fn, 0)?', ['Немедленно внутри setTimeout', 'В последующей задаче после текущего стека', 'Внутри текущего catch'], 1, 'Таймер планирует отдельную задачу.'),
    multiple('catch', 'Что поймает try/catch при обычном выполнении?', ['Прямой throw внутри try', 'Отказ await внутри try', 'throw из позднего callback таймера без своей обработки'], [0, 1], 'Блок охватывает текущий вызов и исключения при ожидаемом await.'),
    single('finally-use', 'Что лучше разместить в finally?', ['Логику замены результата', 'Сброс состояния загрузки', 'Парсинг каждого запроса'], 1, 'Сброс выполняется и при успехе, и при ошибке.'),
    single('await-reject', 'Что происходит при await отклонённого промиса?', ['Возвращается undefined', 'В async-функции возникает исключение', 'Выполнение синхронно блокируется навсегда'], 1, 'Причина отклонения становится исключением в месте ожидания.'),
  ],
  interview: [{ question: 'Почему then выполняется раньше setTimeout(fn, 0) в простом примере?', answer: 'Реакция промиса становится микрозадачей, а таймер — отдельной задачей. После текущего синхронного кода очередь микрозадач обслуживается раньше следующей задачи.' }, { question: 'Зачем finally при запросе?', answer: 'Чтобы сбросить состояние загрузки и другие временные ресурсы независимо от успеха, отказа или раннего возврата.' }],
  sources: [{ label: 'MDN · Выполнение JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model' }, { label: 'MDN · Очередь микрозадач', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide' }, { label: 'MDN · Обработка ошибок', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling' }],
  related: [{ moduleId: 'javascript-advanced', lessonId: 'promises-async' }],
}
export const tasks = [
  exercise('error-json-fallback', 'Чтение числа из ответа', 'beginner', 'Разберите payload как JSON. Верните число, если передано число, иначе 0. Некорректный JSON также даёт 0.', ['Исключение парсера не выходит наружу.'], [
    { inputs: { payload: '4' }, expected: 4 }, { inputs: { payload: '{' }, expected: 0 }, { inputs: { payload: 'null' }, expected: 0 },
  ], "let result = 0\ntry {\n  const parsed = JSON.parse(payload)\n  if (typeof parsed === 'number') result = parsed\n} catch {}", 'try ограничивает область ожидаемой ошибки разбора.'),
  exercise('error-order-log', 'Порядок двух операций', 'basic', 'Опубликуйте метку immediate синхронно, а later через микрозадачу. Итоговый промис должен вернуть порядок публикации.', ['Синхронная запись идёт первой.'], [
    { inputs: { immediate: 'render', later: 'publish' }, expected: ['render', 'publish'] }, { inputs: { immediate: '', later: 'z' }, expected: ['', 'z'] },
  ], 'const log = []\nconst result = new Promise(done => {\n  queueMicrotask(() => { log.push(later); done(log) })\n  log.push(immediate)\n})', 'Реакция микрозадачи ждёт окончания синхронного тела.', { promiseResult: true }),
  exercise('error-loader-state', 'Завершение индикатора загрузки', 'challenge', 'Имитируйте запрос с флагом succeeds. Итоговый промис должен вернуть { loading, status }: loading всегда false после завершения, status — «ready» при успехе или «error» при отказе.', ['Состояние загрузки очищается в обоих случаях.'], [
    { inputs: { succeeds: true }, expected: { loading: false, status: 'ready' } }, { inputs: { succeeds: false }, expected: { loading: false, status: 'error' } },
  ], "const result = (async () => {\n  let loading = true\n  let status\n  try {\n    await (succeeds ? Promise.resolve() : Promise.reject(new Error('offline')))\n    status = 'ready'\n  } catch {\n    status = 'error'\n  } finally {\n    loading = false\n  }\n  return { loading, status }\n})()", 'try/catch различает исходы, finally отвечает за общую очистку.', { promiseResult: true }),
]
