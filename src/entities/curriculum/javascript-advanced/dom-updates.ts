import { advancedRef, basicRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { analysisExercise, exercise, multiple, output, section, single } from '../material'

export const domUpdates: JavaScriptTopic = {
  lesson: {
    id: 'dom-updates', status: 'ready', title: 'DOM: поиск, создание и обновление узлов',
    description: 'Находите элементы в нужном контейнере и обновляйте список из данных.',
    difficulty: 'basic', durationMinutes: 30, keywords: ['DOM', 'querySelector', 'textContent', 'createElement', 'replaceChildren'],
    prerequisites: [basicRef('arrays'), basicRef('objects'), { moduleId: 'html', lessonId: 'document' }],
    related: [advancedRef('dom-events'), { moduleId: 'html', lessonId: 'semantics' }],
    objectives: ['Различать статическую разметку и живые узлы.', 'Обрабатывать отсутствие результата поиска.', 'Создавать и заменять дочерние элементы безопасным способом.'],
    sections: [
      section('find-node', 'Начинаем с конкретного контейнера', 'DOM связывает документ с деревом объектов. document.querySelector ищет первый элемент по CSS-селектору и может вернуть null. Если на странице несколько одинаковых блоков, запрос от контейнера ограничивает область. Поиск считается шагом с возможным отказом: элемент ещё не создан или разметка изменилась.',
        ['Следим только за своей панелью', "const panel = document.createElement('section')\nconst mark = document.createElement('span')\nmark.className = 'status'\npanel.append(mark)\nconsole.log(panel.querySelector('.status') === mark) // true", 'Узел создаётся отдельно и затем становится потомком панели.', 'Поиск ограничен созданным контейнером и возвращает ту же ссылку.']),
      section('plain-text', 'Данные вставляем как текст', 'createElement создаёт элемент, textContent задаёт текст без разбора строки как разметки. Например, имя товара может содержать знаки угловых скобок. В качестве текста они отображаются как значение, а не превращаются в новые элементы. Для статической разметки используйте понятный шаблон, для динамического текста — текстовое свойство.',
        ['Создаём подпись товара', "const item = document.createElement('li')\nitem.textContent = '<b>Товар</b>'\nconsole.log(item.childElementCount) // 0", 'Внутри li текстовый узел, дочернего b нет.', 'Это позволяет не придавать пользовательскому тексту смысл HTML.']),
      section('render-list', 'Описываем весь результат обновления', 'append добавляет элементы к текущему списку, replaceChildren заменяет его содержимое. Для небольшого отчёта, рисуемого из массива, замена сразу отражает актуальный набор и состояние пустого списка. Для интерактивного длинного списка важно сохранить фокус и состояние, поэтому иногда обновляют конкретные узлы вместо перестроения.',
        ['Повторно рисуем список уведомлений', "const list = document.createElement('ul')\nfunction render(labels) {\n  const rows = labels.map(text => {\n    const row = document.createElement('li')\n    row.textContent = text\n    return row\n  })\n  list.replaceChildren(...rows)\n}\nrender(['Первое', 'Второе'])\nrender(['Третье'])\nconsole.log(list.childElementCount) // 1", 'Каждый вызов создаёт узлы для входных данных.', 'Вторая отрисовка не оставляет устаревшие уведомления.']),
    ],
    mistakes: [{ title: 'Считать результат querySelector обязательным', explanation: 'Если элемент допустимо не найти, проверьте null прежде, чем обращаться к свойствам.' }, { title: 'Вставлять обычный пользовательский текст как HTML', explanation: 'Для подписи используйте textContent, чтобы символы сохранили смысл текста.' }],
    cheatSheet: ['querySelector возвращает первый подходящий узел или null.', 'createElement + textContent формируют структуру и текст отдельно.', 'replaceChildren заменяет старый набор.'],
    questions: [
      output('absent-selector', 'Что определит проверка отсутствующего элемента?', "const holder = document.createElement('div')\nconsole.log(holder.querySelector('.missing') === null)", ['false', 'true', '0', 'undefined'], 1, 'Ненайденный элемент обозначается null.'),
      output('literal-text', 'Сколько HTML-элементов появится внутри item?', "const item = document.createElement('div')\nitem.textContent = '<em>Новое</em>'\nconsole.log(item.childElementCount)", ['1', '2', '0', 'undefined'], 2, 'Строка вставляется текстом и не разбирается как HTML.'),
      multiple('rerender', 'Что справедливо при повторном вызове replaceChildren на списке?', ['Старые дочерние узлы убираются', 'Новый набор заменяет старый', 'Удаляется сам контейнер', 'Старые элементы всегда дублируются'], [0, 1], 'Операция заменяет потомков и оставляет контейнер на месте.'),
      single('query-scope', 'Как найти статус только внутри карточки card?', ['document.querySelector(".status")', 'card.querySelector(".status")', 'Boolean(card)', 'card.textContent'], 1, 'Поиск от карточки ограничен её потомками.'),
      single('focus', 'Как обновить текст активной кнопки, сохранив её фокус?', ['Разом заменить весь контейнер новым деревом', 'Изменить текст существующей кнопки', 'Удалить кнопку и оставить контейнер', 'Добавить новую кнопку с тем же id'], 1, 'Активный узел сохраняется, если менять только его текст.'),
    ],
    interview: [
      open('Почему querySelector может вернуть null даже при правильном селекторе?', 'В момент поиска элемента может не быть в текущем дереве или в выбранном корне. Дождитесь этапа появления разметки либо обработайте отсутствие.', ['Приведите пример поиска только внутри одного из повторяющихся виджетов.'], 'Считать результат querySelector обязательным'),
      open('Как собрать список из внешних подписей, чтобы текст не превращался в разметку?', 'Создайте элементы заранее выбранных типов. Каждую подпись присвойте textContent и вставьте узлы в контейнер.', ['Объясните, что увидит пользователь, если подпись содержит строку <em>.'], 'Вставлять обычный пользовательский текст как HTML'),
    ],
    sources: [{ label: 'MDN · Document.querySelector()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelector' }, { label: 'MDN · Node.textContent', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent' }, { label: 'MDN · Element.replaceChildren()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/replaceChildren' }],
  },
  tasks: [
    exercise('dom-view-notification-labels', 'Модель строк уведомлений', 'beginner', 'Из массива notifications с полями title и unread верните в result новый массив строк title для непрочитанных записей. Сохраните порядок и пустой title у непрочитанной записи. JS-задача проверяет данные до вставки в DOM.',
      ['Учитываются только записи unread = true.', 'Пустая подпись сохраняется.'],
      [fixture({ notifications: [{ title: 'A', unread: true }, { title: 'B', unread: false }] }, ['A']), fixture({ notifications: [{ title: '', unread: true }] }, ['']), fixture({ notifications: [] }, []), fixture({ notifications: [{ title: 'C', unread: false }] }, [])],
      'const result = notifications.filter(item => item.unread === true).map(item => item.title)', 'Чистая модель позволяет проверить выбор строк без браузера.', { preserveInputs: true }),
    analysisExercise('dom-build-notifications', 'Вывод списка уведомлений', 'basic',
      'В отдельном HTML-файле создайте ul. Реализуйте функцию render(labels) и вызовите её дважды. Во втором вызове передайте ["<em>Новое</em>"]. Убедитесь, что после второго вызова видна ровно одна строка, а угловые скобки отображаются текстом.',
      ['Созданы реальные li.', 'Корень списка сохраняется, прежние элементы исчезают.', 'В списке нет элемента em.'],
      'Запустите HTML в браузере. Создаём узлы отдельно от текста, затем меняем детей существующего списка.',
      { language: 'xml', code: "<ul id=\"notices\"></ul>\n<script>\nconst list = document.querySelector('#notices')\nfunction render(labels) {\n  const rows = labels.map(label => {\n    const row = document.createElement('li')\n    row.textContent = label\n    return row\n  })\n  list.replaceChildren(...rows)\n}\nrender(['Первое', 'Второе'])\nrender(['<em>Новое</em>'])\n</script>" }),
    analysisExercise('dom-keep-focus', 'Изменение статуса под клавиатурным фокусом', 'challenge',
      'Сделайте HTML-страницу с кнопкой и отдельной подписью статуса. Переведите фокус на кнопку клавишей Tab, активируйте Enter, измените подпись и проверьте document.activeElement. Сохраните кнопку в DOM.',
      ['Кнопка нативная, доступно действие с клавиатуры.', 'Статус меняется, фокус остаётся на кнопке.', 'Действие можно повторить.'],
      'Меняем соседний текстовый узел, поэтому активная кнопка не заменяется. Наблюдение выполняется в браузере.',
      { language: 'xml', code: "<button id=\"refresh\">Обновить</button>\n<p id=\"status\" role=\"status\">Ожидает</p>\n<script>\nconst button = document.querySelector('#refresh')\nlet updates = 0\nbutton.addEventListener('click', () => {\n  document.querySelector('#status').textContent = 'Обновлено: ' + ++updates\n})\n</script>" }),
  ],
}
