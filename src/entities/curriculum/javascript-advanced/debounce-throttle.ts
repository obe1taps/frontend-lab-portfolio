import type { ReadyLesson } from '../model'
import { exercise, multiple, output, section, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'debounce-throttle', status: 'ready', order: 10, title: 'Debounce и Throttle',
  description: 'Ограничивайте частоту реакции на ввод, прокрутку и другие серии событий.',
  durationMinutes: 25, difficulty: 'challenge', keywords: ['debounce', 'throttle', 'дебаунс', 'троттлинг', 'таймер', 'поисковый ввод', 'scroll'],
  objectives: ['Отличать ожидание тишины от ограничения частоты.', 'Описывать ведущий и завершающий вызовы.', 'Очищать запланированные действия при завершении работы экрана.'],
  sections: [
    section('debounce', 'Debounce: подождать паузу', 'При вводе поискового запроса не хочется запускать запрос для каждого символа. В завершающем debounce каждый новый вызов отменяет прежний таймер и задаёт новый. После периода тишины выполняется последнее действие с последним аргументом. Замыкание хранит таймер между вызовами. Реальная задержка может быть больше указанной из-за занятости потока.', [
      'Оставляем последнее значение ввода', "function debounce(action) {\n  let timer\n  return value => {\n    clearTimeout(timer)\n    timer = setTimeout(() => action(value), 0)\n  }\n}\nnew Promise(done => {\n  const search = debounce(value => {\n    console.log(value) // чай\n    done()\n  })\n  search('ч')\n  search('чай')\n})",
      'Оба вызова происходят до таймера. Второй отменяет первый.', 'Когда истекает задержка, действие получает последний текст.',
    ]),
    section('throttle', 'Throttle: не чаще заданного интервала', 'Throttle полезен, если обновления нужны и во время непрерывного потока, например для индикатора прокрутки. В простом ведущем варианте первый вызов проходит сразу, следующие слишком ранние пропускаются. Завершающий вариант дополнительно запоминает последнюю попытку. Ниже время передаётся явно, чтобы расчёт был проверяемым без ожидания.', [
      'Ограничиваем частоту обновления', "function throttle(action, interval) {\n  let last = -Infinity\n  return (value, time) => {\n    if (time - last < interval) return\n    last = time\n    action(value)\n  }\n}\nconst updates = []\nconst publish = throttle(text => updates.push(text), 10)\npublish('a', 0)\npublish('b', 5)\npublish('c', 10)\nconsole.log(updates.join(',')) // a,c",
      'Первый вызов проходит. Через 5 единиц времени b ещё рано публиковать.', 'Разница ровно 10 проходит проверку. Завершающей публикации b в этом варианте нет.',
    ]),
    section('cleanup', 'Отмена при закрытии экрана', 'При покидании экрана снимите обработчик и отмените отложенное действие, если оно больше не нужно. Например, отмените таймер поиска или откажитесь от устаревшего результата, если запрос уже был отправлен. clearTimeout может отменить только ещё не начавшийся таймер. Он не остановит исполняющийся код или самостоятельный сетевой запрос.', [
      'Не применяем черновик после отмены', "let applied = false\nconst pending = setTimeout(() => { applied = true }, 0)\nclearTimeout(pending)\nconsole.log(applied) // false",
      'Таймер создан, но текущий синхронный код ещё выполняется.', 'clearTimeout отменяет ожидающий вызов. Переменная остаётся false.',
    ]),
  ],
  mistakes: [{ title: 'Создавать debounce заново на каждом событии', explanation: 'Новая обёртка не видит прежний таймер. Создайте одну функцию на жизненный цикл подписки.' }, { title: 'Ожидать последний вызов от любого throttle', explanation: 'Ведущий вариант может отбросить последний вход. Для такого требования нужен завершающий вызов.' }],
  cheatSheet: ['Debounce ждёт тишину.', 'Throttle ограничивает частоту потока.', 'Leading — вызов в начале, trailing — отложенный последний.', 'Отменяйте ожидающий таймер и снимайте старые слушатели.'],
  questions: [
    single('search', 'Какой приём подходит для запроса только после паузы при наборе?', ['Throttle с немедленным первым вызовом', 'Завершающий debounce', 'Первый слушатель без ограничения'], 1, 'Последний ввод заменяет ранее отложенный запрос.'),
    single('scroll', 'Почему для непрерывного обновления индикатора прокрутки удобен throttle?', ['Нужна периодическая реакция до остановки потока', 'Он всегда запускается только при тишине', 'Он добавляет запрос на каждое событие'], 0, 'Ведущий вариант пропускает обновления с допустимым интервалом.'),
    multiple('cleanup', 'Что можно сделать при закрытии экрана?', ['Снять слушатель', 'Отменить не запущенный таймер', 'Остановить уже выполняющийся callback через clearTimeout'], [0, 1], 'clearTimeout отменяет только ожидающий запуск.'),
    output('edge', 'Что окажется в журнале?', "let last = -Infinity\nconst log = []\nfor (const now of [0, 4, 5]) {\n  if (now - last >= 5) { last = now; log.push(now) }\n}\nconsole.log(log.join(','))", ['0,4', '0,5', '5'], 1, '4 раньше порога, разница 5 допустима.'),
    single('trailing', 'Что означает trailing-вызов?', ['Последний отложенный вызов', 'Обязательный вызов каждого события', 'Вызов до первого события'], 0, 'Он применяет последнее запомненное значение после допустимого интервала или паузы.'),
  ],
  interview: [{ question: 'Практическое отличие debounce от throttle?', answer: 'Debounce ждёт тишину и выполняет последнее действие. Throttle разрешает действия во время потока, но ограничивает их частоту.' }, { question: 'Что необходимо очистить при закрытии экрана с поиском?', answer: 'Обработчик и ожидающий таймер. Для начавшегося запроса нужен отдельный механизм отмены или игнорирования устаревшего ответа.' }],
  sources: [{ label: 'MDN · Debounce', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Debounce' }, { label: 'MDN · Throttle', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Throttle' }, { label: 'MDN · setTimeout', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout' }],
  related: [{ moduleId: 'javascript-advanced', lessonId: 'scope-closures' }, { moduleId: 'javascript-advanced', lessonId: 'event-loop-errors' }, { moduleId: 'javascript-advanced', lessonId: 'listener-lifecycle' }],
}
export const tasks = [
  exercise('throttle-leading-times', 'Моменты обновления индикатора', 'beginner', 'Для отсортированного списка times верните моменты ведущего throttle с интервалом gap. Первое событие проходит сразу. Событие ровно через gap проходит.', ['Сравнение идёт с последним опубликованным событием.'], [
    { inputs: { times: [0, 2, 5, 7, 10], gap: 5 }, expected: [0, 5, 10] }, { inputs: { times: [], gap: 5 }, expected: [] },
  ], 'let previous = -Infinity\nconst result = []\nfor (const time of times) {\n  if (time - previous < gap) continue\n  previous = time\n  result.push(time)\n}', 'Пропущенные события не двигают границу окна публикации.'),
  exercise('debounce-latest-input', 'Последний ввод за одну серию', 'basic', 'Имитируйте синхронную серию значений values. Откладывайте публикацию, чтобы оставить только последнее значение. Итоговый промис возвращает список опубликованных значений, пустой ввод даёт [].', ['Ранние значения серии не публикуются.'], [
    { inputs: { values: ['c', 'cs', 'css'] }, expected: ['css'] }, { inputs: { values: [] }, expected: [] },
  ], 'let timer\nconst result = new Promise(done => {\n  if (!values.length) done([])\n  for (const value of values) {\n    clearTimeout(timer)\n    timer = setTimeout(() => done([value]), 0)\n  }\n})', 'Каждый вход отменяет прежний таймер. После синхронной серии остаётся последний.'),
  exercise('debounce-cancel-draft', 'Отмена применения черновика', 'challenge', 'Запланируйте запись draft. Если cancelled равен true, отмените её. Итоговый промис должен вернуть применённое значение или null после отмены.', ['Отмена отличается от пустого текста.', 'Результат завершается при обоих исходах.'], [
    { inputs: { draft: 'набросок', cancelled: true }, expected: null }, { inputs: { draft: '', cancelled: false }, expected: '' },
  ], 'const result = new Promise(done => {\n  const timer = setTimeout(() => done(draft), 0)\n  if (cancelled) {\n    clearTimeout(timer)\n    done(null)\n  }\n})', 'Отмена удаляет таймер и сама завершает ожидание отдельным результатом.'),
]
