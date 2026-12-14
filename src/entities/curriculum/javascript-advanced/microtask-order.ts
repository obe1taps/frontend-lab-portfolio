import { advancedRef, basicRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { analysisExercise, exercise, multiple, output, section, single } from '../material'

export const microtaskOrder: JavaScriptTopic = {
  lesson: {
    id: 'microtask-order', status: 'ready', title: 'Порядок задач, микрозадач и рендера',
    description: 'Постройте трассу синхронного кода, реакций Promise и задач браузера.',
    difficulty: 'challenge', durationMinutes: 32, keywords: ['event loop', 'microtask', 'macrotask', 'таймер', 'queueMicrotask', 'рендер'],
    prerequisites: [advancedRef('event-loop-errors'), advancedRef('promises-async')], related: [{ moduleId: 'web-tools', lessonId: 'rendering' }, basicRef('callbacks')],
    objectives: ['Разметить этапы выполнения по очередям.', 'Определить, когда добавляется следующий then.', 'Применить перенос работы при длинном вычислении.'],
    sections: [
      section('stack-first', 'Синхронный код завершается первым', 'Стек выполняет начатый фрагмент до возврата в браузер. Реакция then ставится в очередь микрозадач, когда Promise готов. queueMicrotask ставит туда callback явно. Даже при уже исполненном Promise текущие инструкции пройдут раньше.',
        ['Завершаем текущий обработчик', "const order = ['start']\nconst done = Promise.resolve().then(() => { order.push('then'); return order })\norder.push('end')\ndone.then(values => console.log(values.join(' / '))) // start / end / then", 'В течение синхронной части меняем массив дважды.', 'При выходе из стека выполняется запланированная реакция.']),
      section('chain-order', 'Следующий then ещё не готов', 'У цепочки A.then(first).then(second) вызов second ждёт успешного завершения первого callback. Другой then у уже готового исходного Promise может успеть попасть в очередь перед ним. В процессе контрольной точки браузер обрабатывает и микрозадачи, добавленные текущими микрозадачами.',
        ['Две ветки от одного источника', "const marks = []\nconst source = Promise.resolve()\nconst first = source.then(() => marks.push('A')).then(() => marks.push('A2'))\nconst second = source.then(() => marks.push('B'))\nPromise.all([first, second]).then(() => console.log(marks.join(' '))) // A B A2", 'Сразу готовы A и B в таком порядке.', 'A2 становится готов после A и попадает за B.']),
      section('browser-turn', 'Таймер — другая задача', 'Callback таймера выполняется в отдельной задаче, не сразу после регистрации. После текущей задачи браузер успевает обработать очередь микрозадач. Возможность обновления интерфейса зависит от времени и расписания браузера; обещать кадр после каждого then нельзя. Для объёмного вычисления разбивайте работу между задачами или решайте её в Worker.',
        ['Отличаем таймер от реакции Promise', "const steps = []\nconst finished = new Promise(resolve => setTimeout(() => { steps.push('timer'); resolve() }, 0))\nPromise.resolve().then(() => steps.push('micro'))\nsteps.push('sync')\nfinished.then(() => console.log(steps.join(' '))) // sync micro timer", 'Синхронная запись идёт первой, потом реакция Promise.', 'Таймер завершает следующий наблюдаемый шаг. Пример надо запускать в браузере или среде с таймерами.']),
    ],
    mistakes: [{ title: 'Считать setTimeout с нулём немедленным', explanation: 'Таймер даёт отдельную задачу. Ограничения браузера могут увеличить задержку.' }, { title: 'Считать длинную цепочку микрозадач разгрузкой экрана', explanation: 'Очередь может продолжать выполняться до обновления кадра. Делите работу между задачами или используйте Worker.' }],
    cheatSheet: ['Текущий стек → контрольная точка микрозадач → следующая задача.', 'then следующего звена появляется после результата предыдущего.', 'Порядок кадров нельзя выводить только из порядка Promise.'],
    questions: [
      output('sync-first', 'Что уже стало значением n к началу реакции?', 'let n = 0\nconst done = Promise.resolve().then(() => n + 4)\nn = 5\ndone.then(value => console.log(value))', ['4', '5', '9', '0'], 2, 'Callback читает n после синхронного присваивания.'),
      output('nested-branch', 'Какой числовой порядок записан?', 'let mark = 0\nconst source = Promise.resolve()\nconst first = source.then(() => { mark = mark * 10 + 1 }).then(() => { mark = mark * 10 + 3 })\nconst second = source.then(() => { mark = mark * 10 + 2 })\nPromise.all([first, second]).then(() => console.log(mark))', ['123', '132', '213', '312'], 0, 'Второе звено первой ветки попадает в очередь после уже добавленного второго обработчика.'),
      multiple('queued-micro', 'Что может поставить реакцию в очередь микрозадач?', ['then у исполненного Promise', 'queueMicrotask', 'setTimeout', 'Синхронный вызов обычной функции'], [0, 1], 'Таймер планирует задачу, синхронный вызов создаёт кадр стека.'),
      single('timer-delay', 'Что означает аргумент 0 в setTimeout(callback, 0)?', ['Callback будет выполнен прямо сейчас', 'Браузер может вызвать callback в новой задаче после минимальной задержки', 'Callback попадёт в ту же микрозадачу', 'Callback выполнится до синхронной строки ниже'], 1, 'Нулевая запрошенная задержка не отменяет очередь и ограничения браузера.'),
      single('long-chain', 'Почему перенос большой вычислительной работы в череду then может не вернуть отзывчивость интерфейса?', ['После каждого then гарантирован кадр', 'Очередь микрозадач обрабатывается до перехода к новым задачам и может задержать кадр', 'then отменяет все обработчики кликов', 'Promise работает только на сервере'], 1, 'Микрозадачи удобны для упорядочивания, а не для гарантированного освобождения потока.'),
    ],
    interview: [
      open('Почему реакция Promise может выполниться раньше таймера с задержкой 0?', 'После завершения текущего синхронного кода выполняются готовые микрозадачи. Callback таймера ждёт отдельной задачи.', ['Назовите, какая запись всё равно выполнится первой: синхронная или Promise.'], 'Считать setTimeout с нулём немедленным'),
      open('Как разбить вычисление, чтобы интерфейс продолжал реагировать на ввод?', 'Можно перенести тяжёлую чистую обработку в Worker либо делать ограниченные порции в отдельных задачах. Последовательность микрозадач сама по себе может оставаться одной контрольной точкой.', ['Объясните, какие DOM-операции всё равно останутся в основном потоке.'], 'Считать длинную цепочку микрозадач разгрузкой экрана'),
    ],
    sources: [{ label: 'MDN · Using microtasks', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide' }, { label: 'WHATWG · Event loops', url: 'https://html.spec.whatwg.org/multipage/webappapis.html#event-loops' }],
  },
  tasks: [
    exercise('microtask-status-trace', 'Порядок событий индикатора', 'beginner', 'Добавьте start синхронно и finish в реакцию готового Promise. Добавьте sync сразу после регистрации then. В result верните Promise, результатом которого будет массив всех меток в реальном порядке.',
      ['Синхронная метка sync идёт до finish.', 'Метки не изменяются.'],
      [fixture({ start: 'start', sync: 'sync', finish: 'finish' }, ['start', 'sync', 'finish']), fixture({ start: 'A', sync: '', finish: 'A' }, ['A', '', 'A']), fixture({ start: 'open', sync: 'done', finish: 'done' }, ['open', 'done', 'done'])],
      'const trace = [start]\nconst result = Promise.resolve().then(() => { trace.push(finish); return trace })\ntrace.push(sync)', 'Реакция записывает свой элемент после всех синхронных действий.', { promiseResult: true }),
    exercise('microtask-branch-trace', 'Две подписки на готовый результат', 'basic', 'От одного исполненного Promise начните две ветки. В первой добавьте open, затем в следующем then close. Во второй добавьте side. Запишите Promise result, отдающий реальный порядок меток после завершения обеих веток.',
      ['Каждая метка записывается один раз.', 'Второе звено первой ветки ждёт своё первое звено.'],
      [fixture({ open: 'A', close: 'A2', side: 'B' }, ['A', 'B', 'A2']), fixture({ open: 'parse', close: 'render', side: 'measure' }, ['parse', 'measure', 'render'])],
      'const trace = [], ready = Promise.resolve()\nconst first = ready.then(() => trace.push(open)).then(() => trace.push(close))\nconst second = ready.then(() => trace.push(side))\nconst result = Promise.all([first, second]).then(() => trace)', 'Вторая ветка уже готова к выполнению, когда первая планирует своё второе звено.', { promiseResult: true }),
    analysisExercise('microtask-browser-timer-audit', 'Трасса клика и таймера в браузере', 'challenge',
      'В DevTools предскажите, затем проверьте порядок трёх меток. В обработчике запишите "sync", запланируйте "timer" через setTimeout с нулём и "promise" через готовый Promise. Отдельно объясните, гарантирован ли кадр между реакцией Promise и таймером.',
      ['Отдельно обозначен синхронный фрагмент.', 'Порядок проверен в реальном браузере.', 'Кадр интерфейса не заявлен как гарантированный.'],
      'Здесь требуется задача браузера, поэтому проверка ручная. Синхронная запись выполняется до контрольной точки микрозадач, а таймер позже.',
      { language: 'plaintext', code: "setTimeout(() => console.log('timer'), 0)\nPromise.resolve().then(() => console.log('promise'))\nconsole.log('sync')\n// sync, promise, timer" }),
  ],
}
