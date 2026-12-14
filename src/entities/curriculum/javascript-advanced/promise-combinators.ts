import { advancedRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { exercise, multiple, output, section, single } from '../material'

export const promiseCombinators: JavaScriptTopic = {
  lesson: {
    id: 'promise-combinators', status: 'ready', title: 'Параллельные операции и комбинаторы Promise',
    description: 'Выбирайте между общим успехом, частичными результатами, первым исходом и первым успехом.',
    difficulty: 'challenge', durationMinutes: 35, keywords: ['Promise.all', 'allSettled', 'race', 'any', 'AggregateError', 'параллельные запросы'],
    prerequisites: [advancedRef('promises-async'), advancedRef('async-recovery')], related: [{ moduleId: 'web-tools', lessonId: 'rest-fetch' }],
    objectives: ['Выбрать подходящий контракт группы запросов.', 'Предсказать порядок выходных данных и реакцию на отказ.', 'Учесть пустой набор и отмену заданий.'],
    sections: [
      section('required', 'Все результаты нужны для одного экрана', 'Promise.all исполняется массивом значений в порядке входа и отклоняется при первом отказе. Он не запускает функции из переданного массива и не отменяет уже начатые запросы. Для независимых вызовов создайте Promise до await. Если список пуст, результат сразу исполнен пустым массивом, а реакция then всё равно отложена.',
        ['Собираем обязательные блоки страницы', 'const profile = Promise.resolve(7)\nconst permissions = Promise.resolve(3)\nPromise.all([profile, permissions]).then(values => console.log(values[0])) // 7', 'Позиция результата соответствует профилю, даже если доступы пришли раньше.', 'Сбой обязательной части приводит к отказу всей группы.']),
      section('partial', 'Частичный успех — полезный результат', 'allSettled дождётся каждого входа. Для успешно исполненного результата возвращаются status: fulfilled и value, для отказа status: rejected и reason. Сами записи идут в порядке входа. Отказ одного виджета можно показать рядом с данными других.',
        ['Подсчитываем готовые карточки', "const requests = [Promise.resolve(3), Promise.reject('offline')]\nPromise.allSettled(requests).then(entries => console.log(entries.filter(entry => entry.status === 'fulfilled').length)) // 1", 'Читаем статус записи вместо проверки истинности value.', 'Даже нулевой value был бы успешным результатом.']),
      section('first', 'Первый исход и первый успех', 'race принимает исход первого завершившегося Promise, даже отказ. any ждёт первый успех и отклоняется AggregateError, только если все входы отказали. При пустых входах any отклоняется, race остаётся ожидающим. Чтобы остановить проигравшие запросы, передавайте им сигнал отмены отдельно.',
        ['Получаем результат доступного зеркала', "const one = Promise.reject('offline')\nconst two = Promise.resolve(9)\nPromise.any([one, two]).then(value => console.log(value)) // 9", 'Отказ первого зеркала не завершает any, пока доступен возможный успех.', 'Замените any на race в мысленном эксперименте: тот же порядок входов даст отказ.']),
    ],
    mistakes: [{ title: 'Приравнять race к первому успеху', explanation: 'Первый исход может быть отказом. Для первого успеха используйте any.' }, { title: 'Считать отказ группы отменой входных запросов', explanation: 'Promise-комбинатор оценивает исходы. Для отмены передайте операциям отдельный сигнал.' }],
    cheatSheet: ['all — весь комплект результатов.', 'allSettled — каждый исход.', 'race — первый исход, any — первый успех.'],
    questions: [
      output('partial-count', 'Сколько записей вернёт allSettled при одном успехе и одном отказе?', 'Promise.allSettled([Promise.resolve(0), Promise.reject(1)]).then(rows => console.log(rows.length))', ['0', '2', '1', 'undefined'], 1, 'Группа отдаёт запись на каждую операцию.'),
      output('race-failure', 'Какое значение напечатает обработчик первого исхода?', 'Promise.race([Promise.reject(8), Promise.resolve(1)]).then(value => console.log(value), error => console.log(error))', ['1', 'undefined', '8', '0'], 2, 'Первая реакция среди уже завершённых входов сообщает отказ 8.'),
      multiple('empty-combinators', 'Какие вызовы исполняются с пустым массивом для []?', ['Promise.all([])', 'Promise.allSettled([])', 'Promise.race([])', 'Promise.any([])'], [0, 1], 'race не получает исхода, any сообщает отсутствие успеха.'),
      single('mirrors', 'Один из трёх серверов должен вернуть пригодный результат. Ошибки остальных допустимы. Какой комбинатор нужен?', ['all', 'race', 'allSettled для первого результата', 'any'], 3, 'Любой первый исполненный Promise достаточно хорош по условиям.'),
      single('remaining', 'Что происходит с уже запущенными операциями при отказе Promise.all?', ['Всем автоматически посылается AbortSignal', 'Они продолжаются, если их отдельно не остановить', 'Уничтожаются все результаты', 'Отменяется только последняя операция'], 1, 'Комбинатор меняет собственный исход, а не жизненный цикл входов.'),
    ],
    interview: [
      open('Как загрузить три независимых блока дашборда и показать доступные, даже если другой блок отказал?', 'Подойдут allSettled или отдельное отслеживание исходов. Для общей группы сопоставьте статусы обратно виджетам в порядке входа и покажите локальную ошибку.', ['Разберите, что изменится, если один блок обязателен для всей страницы.'], 'Считать отказ группы отменой входных запросов'),
      open('Как различаются race и any на примере быстрого отказа зеркала и медленного успеха другого?', 'race завершается быстрым отказом, any дождётся первого успеха. Если успеха нет ни у одного входа, any отклоняется AggregateError.', ['Объясните, нужен ли дополнительный механизм для остановки проигравшего запроса.'], 'Приравнять race к первому успеху'),
    ],
    sources: [{ label: 'MDN · Promise concurrency', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise#promise_concurrency' }, { label: 'MDN · Promise.any()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any' }],
  },
  tasks: [
    exercise('promises-combine-widgets', 'Обязательная сводка страницы', 'beginner', 'Сымитируйте два Promise со значениями left и right. Второй отклоняется, если offline = true. В result верните Promise, который исполняется массивом результатов в исходном порядке или null при отказе.',
      ['Нулевые значения считаются успехом.', 'Отказ одной части даёт null.'],
      [fixture({ left: 0, right: 2, offline: false }, [0, 2]), fixture({ left: 2, right: 0, offline: true }, null), fixture({ left: 2, right: 0, offline: false }, [2, 0])],
      "const first = Promise.resolve(left)\nconst second = offline ? Promise.reject(new Error('offline')) : Promise.resolve(right)\nconst result = Promise.all([first, second]).catch(() => null)", 'Данные обязательны вместе, поэтому общий отказ отображается отдельно.', { promiseResult: true }),
    exercise('promises-partial-statuses', 'Статусы независимых карточек', 'basic', 'В items переданы числа либо null. Число означает успешную асинхронную загрузку, null — отказ. В result верните Promise с массивом строк "ready" или "error" для каждой записи в исходном порядке.',
      ['Пустой вход даёт пустой список.', '0 готов, а null означает отказ.'],
      [fixture({ items: [0, null, 2] }, ['ready', 'error', 'ready']), fixture({ items: [] }, []), fixture({ items: [null, null] }, ['error', 'error']), fixture({ items: [2, 3] }, ['ready', 'ready'])],
      "const jobs = items.map(value => value === null ? Promise.reject(new Error('offline')) : Promise.resolve(value))\nconst result = Promise.allSettled(jobs).then(rows => rows.map(row => row.status === 'fulfilled' ? 'ready' : 'error'))", 'Обрабатываем статус каждой позиции, а не значение.', { promiseResult: true }),
    exercise('promises-mirror', 'Первое доступное зеркало', 'challenge', 'mirrors — массив чисел либо null. Запустите симуляцию для каждого элемента: число исполняет Promise, null отклоняет. Если хотя бы одно доступно, result исполняется первым успешным значением. Все симуляции завершаются сразу и упорядочены как вход. Если все отказали либо вход пуст, верните -1 через исполненный Promise.',
      ['Отказ первого зеркала не прерывает поиск.', '0 — допустимый ответ.'],
      [fixture({ mirrors: [null, 0, 9] }, 0), fixture({ mirrors: [9, 0] }, 9), fixture({ mirrors: [null] }, -1), fixture({ mirrors: [] }, -1)],
      "const jobs = mirrors.map(value => value === null ? Promise.reject(new Error('offline')) : Promise.resolve(value))\nconst result = Promise.any(jobs).catch(() => -1)", 'any ждёт успех, AggregateError превращаем в оговорённый резервный результат.', { promiseResult: true }),
  ],
}
