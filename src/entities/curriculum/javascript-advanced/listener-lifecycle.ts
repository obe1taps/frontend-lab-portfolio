import { advancedRef, basicRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { analysisExercise, exercise, multiple, output, section, single } from '../material'

export const listenerLifecycle: JavaScriptTopic = {
  lesson: {
    id: 'listener-lifecycle', status: 'ready', title: 'Жизненный цикл подписок и утечки памяти',
    description: 'Связывайте установку с очисткой, отменяйте фоновые действия и проверяйте повторные монтирования.',
    difficulty: 'challenge', durationMinutes: 31, keywords: ['cleanup', 'removeEventListener', 'AbortController', 'утечка', 'таймер', 'heap'],
    prerequisites: [advancedRef('closures-in-state'), advancedRef('event-routing'), advancedRef('debounce-throttle')], related: [{ moduleId: 'react', lessonId: 'effects-refs' }, basicRef('error-handling')],
    objectives: ['Назвать, кто сохраняет ссылку на обработчик.', 'Очистить слушатели и таймеры по окончании действия экрана.', 'Диагностировать повторное действие и удержание DOM.'],
    sections: [
      section('retention', 'Почему ресурс продолжает жить', 'Сборщик освобождает объекты, до которых больше нет достижимого пути. Если глобальный слушатель ссылается через замыкание на удалённый экран, удаление DOM само по себе не разрывает путь через слушатель. Повторный вход может добавить ещё один обработчик. Сначала найдите владельца подписки и срок жизни экрана.',
        ['Создаём симметричные подключение и отключение', "const panel = document.createElement('div')\nlet calls = 0\nconst refresh = () => calls++\npanel.addEventListener('refresh', refresh)\npanel.dispatchEvent(new Event('refresh'))\npanel.removeEventListener('refresh', refresh)\npanel.dispatchEvent(new Event('refresh'))\nconsole.log(calls) // 1", 'removeEventListener получает тот же объект функции.', 'Второе событие после очистки не меняет счётчик.']),
      section('matching', 'Очищаем тем же контрактом', 'У addEventListener и removeEventListener должны совпасть тип события, функция и флаг capture. Новая стрелка не совпадает с зарегистрированной, даже если тело идентично. Для нескольких браузерных слушателей можно передать общий AbortSignal и вызвать abort в очистке. Это снимает слушателей с этим сигналом, но не отменяет произвольный таймер.',
        ['Проверяем совпадение флага capture', "const parent = document.createElement('div')\nconst child = document.createElement('button')\nparent.append(child)\nlet calls = 0\nconst onAction = () => calls++\nparent.addEventListener('study', onAction, true)\nparent.removeEventListener('study', onAction, false)\nchild.dispatchEvent(new Event('study', { bubbles: true }))\nparent.removeEventListener('study', onAction, true)\nchild.dispatchEvent(new Event('study', { bubbles: true }))\nconsole.log(calls) // 1", 'Снятие с false не совпало с подпиской capture.', 'Повторное снятие с true отключило исходный слушатель.']),
      section('cleanup-plan', 'Проверяем два жизненных цикла', 'Для одноразового таймера нужен clearTimeout, для интервала clearInterval. Для подписки с собственным контрактом вызовите присланную функцию отписки. Проверяйте сценарий вход → выход → повторный вход: число действий должно соответствовать числу событий. Если память растёт после повторных циклов, в DevTools ищите путь удержания через heap snapshot и сравнивайте снимки на одной и той же стадии работы.',
        ['Снимаем отложенную работу после закрытия панели', 'let rendered = 0\nconst timer = setTimeout(() => rendered++, 5)\nclearTimeout(timer)\nnew Promise(resolve => setTimeout(resolve, 15)).then(() => console.log(rendered)) // 0', 'Отменяем конкретный дескриптор, возвращённый при установке.', 'После ожидания операция закрытого экрана не выполнена.']),
    ],
    mistakes: [{ title: 'Снимать слушатель новой стрелочной функцией', explanation: 'Сохраните ссылку исходного обработчика или передайте AbortSignal при регистрации.' }, { title: 'Забывать об отложенном вызове после выхода', explanation: 'Остановите таймер или отложенный debounce и проверьте повторное подключение.' }],
    cheatSheet: ['Очистка связана с владельцем ресурса.', 'Для снятия слушателя важны событие, callback и capture.', 'Удаление DOM и очистка внешней ссылки — разные операции.'],
    questions: [
      output('same-function', 'Сколько раз выполнится обработчик после корректной отписки?', "const parent = document.createElement('div')\nlet calls = 0\nconst read = () => calls++\nparent.addEventListener('study', read)\nparent.removeEventListener('study', read)\nparent.dispatchEvent(new Event('study'))\nconsole.log(calls)", ['1', '0', '2', 'undefined'], 1, 'Та же функция снята до события.'),
      output('different-function', 'Сколько вызовов останется после попытки снять другую стрелку?', "const parent = document.createElement('div')\nlet calls = 0\nparent.addEventListener('study', () => calls++)\nparent.removeEventListener('study', () => calls++)\nparent.dispatchEvent(new Event('study'))\nconsole.log(calls)", ['0', '2', '1', 'undefined'], 2, 'Стрелки имеют разную идентичность.'),
      multiple('listener-match', 'Что должно совпасть при ручном снятии слушателя?', ['Тип события', 'Объект функции', 'Флаг capture', 'Текст заголовка страницы'], [0, 1, 2], 'Снятие ищет ранее установленный слушатель по этим признакам на том же объекте.'),
      single('closed-timer', 'Что сделать с таймером обновления при уходе с экрана?', ['Оставить до следующего открытия', 'Очистить его по возвращённому идентификатору', 'Переименовать callback', 'Поставить его в WeakSet'], 1, 'Вызов сам по себе сохранится в очереди до отмены или выполнения.'),
      single('heap-retainer', 'Какое наблюдение полезнее для расследования удержания удалённого DOM?', ['Один случайный замер процента CPU', 'Повтор цикла открытия и просмотр путей удержания в снимках памяти', 'Количество цветов в CSS', 'Название переменной'], 1, 'Повторяемый жизненный цикл помогает отследить растущие пути удержания.'),
    ],
    interview: [
      open('Почему слушатель продолжает работать после удаления компонента и как сделать отписку?', 'Глобальный объект хранит зарегистрированную функцию. При очистке снимите её с тем же callback и capture либо прервите переданный AbortSignal.', ['Объясните, как убедиться, что повторный вход не добавил второй активный слушатель.'], 'Снимать слушатель новой стрелочной функцией'),
      open('Пользователь быстро уходит со страницы поиска. Почему результат debounce всё равно приходит и как предотвратить это?', 'Отложенный callback живёт в таймере независимо от DOM. В очистке отмените ожидающий вызов, а для уже начатого запроса используйте отдельное правило отмены или актуальности.', ['Отличите ожидающий таймер от уже выполняющегося запроса.'], 'Забывать об отложенном вызове после выхода'),
    ],
    sources: [{ label: 'MDN · removeEventListener()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/removeEventListener' }, { label: 'MDN · Memory management', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management' }],
  },
  tasks: [
    exercise('lifecycle-subscription-count', 'Модель активных подписок', 'beginner', 'В steps записаны "mount", "unmount" и "event". mount включает одну подписку, повторный mount её не дублирует. unmount отключает. Сосчитайте события, которые пришли во время активной подписки, и запишите число в result.',
      ['Учитывается только активный период.', 'Повторные включения и отключения устойчивы.'],
      [fixture({ steps: ['event', 'mount', 'event', 'unmount', 'event'] }, 1), fixture({ steps: ['mount', 'mount', 'event', 'event'] }, 2), fixture({ steps: ['unmount', 'event'] }, 0), fixture({ steps: [] }, 0)],
      "let active = false, result = 0\nfor (const step of steps) {\n  if (step === 'mount') active = true\n  else if (step === 'unmount') active = false\n  else if (active) result++\n}", 'Автопроверка оценивает модель состояния. Реальную отписку проверяют в браузере.', { preserveInputs: true }),
    analysisExercise('lifecycle-remount-listener', 'Повторное подключение панели', 'basic',
      'Сделайте отдельную страницу с кнопкой. Напишите mount(), возвращающую функцию dispose. Нажмите кнопку до и после dispose, затем подключите снова. Убедитесь, что после второго подключения за клик считается одно действие.',
      ['Используется один и тот же callback при подписке и снятии.', 'Событие после первого dispose не учитывается.', 'Проверен повторный mount.'],
      'Функция очистки замыкает ссылку слушателя и возвращается владельцу компонента.',
      { language: 'xml', code: "<button id=\"action\">Действие</button><output id=\"count\">0</output>\n<script>\nconst button = document.querySelector('#action')\nlet count = 0\nfunction mount() {\n  const onClick = () => { document.querySelector('#count').textContent = String(++count) }\n  button.addEventListener('click', onClick)\n  return () => button.removeEventListener('click', onClick)\n}\nconst stop = mount()\nbutton.click()\nstop()\nbutton.click()\nconst stopAgain = mount()\nbutton.click()\nstopAgain()\n</script>" }),
    analysisExercise('lifecycle-close-pending-search', 'Отмена отложенного поиска', 'challenge',
      'Реализуйте attachSearch(input, render) с debounce. После набора несколько раз меняйте значение, закройте поиск до истечения задержки и подтвердите, что render не вызывается. Подключите снова и дождитесь одного результата.',
      ['Очистка удаляет input-слушатель.', 'Ожидающий таймер отменяется.', 'После повторного подключения получается один результат.'],
      'На закрытии одновременно снимаем источник новых вызовов и отменяем уже ожидающий таймер. Проверка выполняется в браузере.',
      { language: 'plaintext', code: 'function attachSearch(input, render) {\n  let timer\n  function onInput() {\n    clearTimeout(timer)\n    timer = setTimeout(() => render(input.value), 150)\n  }\n  input.addEventListener("input", onInput)\n  return () => {\n    input.removeEventListener("input", onInput)\n    clearTimeout(timer)\n  }\n}' }),
  ],
}
