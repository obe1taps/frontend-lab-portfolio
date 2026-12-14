import { advancedRef, basicRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { exercise, multiple, output, section, single } from '../material'

export const closuresInState: JavaScriptTopic = {
  lesson: {
    id: 'closures-in-state', status: 'ready', title: 'Замыкания, окружения и снимки состояния',
    description: 'Проследите, где объявлено имя, какую привязку сохраняет функция и когда нужен снимок значения.',
    difficulty: 'challenge', durationMinutes: 31, keywords: ['замыкание', 'lexical environment', 'снимок', 'var', 'let'],
    prerequisites: [basicRef('functions'), advancedRef('scope-closures')], related: [basicRef('callbacks'), advancedRef('listener-lifecycle')],
    objectives: ['Объяснить связь функции с окружением определения.', 'Отличать ссылку на привязку от снимка.', 'Создавать независимое состояние экземпляров.'],
    sections: [
      section('lookup', 'Ищем привязку в месте определения', 'Движок разрешает имя от внутреннего лексического окружения до внешнего. Окружение хранит привязки имён, а не только их текущие значения. У функции связь с окружением, где она создана. Место вызова не подменяет эту цепочку одноимённой переменной.',
        ['Читаем имя из окружения создания', "const channel = 'dashboard'\nfunction label() { return channel }\nfunction render() {\n  const channel = 'dialog'\n  return label()\n}\nconsole.log(render()) // dashboard", 'render имеет собственную локальную переменную channel.', 'Поиск внутри label идёт к внешней привязке label, а не к стеку вызовов.']),
      section('snapshot', 'Обновление и снимок дают разные результаты', 'При вызове функция читает текущее значение захваченной привязки. Чтобы сохранить прежнее значение, создайте отдельную привязку до изменения. Для объектов отдельное имя сохраняет ссылку, поэтому снимок вложенных объектов может требовать копии.',
        ['Фиксируем страницу до перехода', 'let page = 1\nconst savedPage = page\nconst current = () => page\nconst snapshot = () => savedPage\npage = 2\nconsole.log(current()) // 2\nconsole.log(snapshot()) // 1', 'current и snapshot читают разные привязки.', 'Примитивное значение 1 скопировано в savedPage до следующего присваивания.']),
      section('instances', 'Привязки создаются заново', 'Каждый вызов фабрики создаёт собственное окружение, включая свой счётчик. То же различие проявляется в цикле: let в заголовке for даёт отдельную привязку для итераций, а var — одну на функцию. Этот эффект виден, когда отложенные функции вызываются после цикла.',
        ['Создаём независимые счётчики', 'function makeCounter(start) {\n  let value = start\n  return () => ++value\n}\nconst left = makeCounter(0)\nconst right = makeCounter(10)\nconsole.log(left()) // 1\nconsole.log(right()) // 11\nconsole.log(left()) // 2', 'Два вызова фабрики дают два разных value.', 'У повторного вызова left сохраняется собственное изменённое состояние.']),
    ],
    mistakes: [{ title: 'Приравнять привязку к снимку', explanation: 'Замыкание может прочитать обновлённое значение. Введите отдельное имя или сделайте копию там, где нужен снимок.' }, { title: 'Делить счётчик между независимыми экземплярами', explanation: 'Привязку состояния создавайте внутри фабрики, которая вызывается для каждого экземпляра.' }],
    cheatSheet: ['Цепочка имён определяется при создании функции.', 'Привязка может меняться после создания замыкания.', 'Фабрика создаёт своё окружение на вызов.'],
    questions: [
      output('updated-binding', 'Что вернёт отложенное чтение?', 'let count = 1\nconst read = () => count\ncount = 9\nconsole.log(read())', ['1', '9', 'undefined', '0'], 1, 'read читает изменённую привязку при вызове.'),
      output('loop-let', 'Что вернёт функция из второй итерации?', 'const actions = []\nfor (let i = 0; i < 3; i++) actions.push(() => i)\nconsole.log(actions[1]())', ['0', '3', '2', '1'], 3, 'let в цикле создаёт собственную привязку для каждой итерации.'),
      multiple('independent-environments', 'Что влияет на найденное свободное имя внутри функции?', ['Место её объявления', 'Затенение внутри самой функции', 'Одноимённая переменная любого вызывающего кода', 'Название файла в стеке ошибки'], [0, 1], 'Разрешение имени идёт по лексически вложенным областям.'),
      single('object-snapshot', 'Что хранится в const saved = settings, если settings — объект?', ['Независимая глубокая копия', 'Копия ссылки на тот же объект', 'Строковое описание объекта', 'Замороженный объект'], 1, 'Любое имя содержит значение, а для объекта это ссылка на тот же объект.'),
      single('factory-counter', 'Где хранить изменяемый счетчик, если два экземпляра фабрики должны быть независимыми?', ['Снаружи фабрики', 'В общем свойстве globalThis', 'Внутри каждого вызова фабрики', 'В параметре функции, вызывающей оба экземпляра'], 2, 'В каждом вызове создаётся отдельная привязка.'),
    ],
    interview: [
      open('Почему функция, объявленная до изменения page, может вернуть уже новую страницу?', 'Она запоминает доступ к привязке page из окружения, а читает значение при вызове. Отдельная примитивная копия до присваивания сохраняет прежнюю страницу.', ['Отличите снимок примитива от сохранённой ссылки на объект.'], 'Приравнять привязку к снимку'),
      open('Как сделать два фильтра со своими сохранёнными порогами, если оба создаются одной фабрикой?', 'Передайте порог аргументом каждого вызова. Возвращаемая функция читает параметр из собственного окружения. Состояние, меняющееся при фильтрации, также располагается внутри фабрики.', ['Покажите вызовы двух экземпляров в перемешанном порядке.'], 'Делить счётчик между независимыми экземплярами'),
    ],
    sources: [{ label: 'MDN · Closures', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures' }],
  },
  tasks: [
    exercise('closure-delayed-snapshot', 'Текущая и сохранённая страницы', 'beginner', 'Сохраните исходный номер start и обновите текущий номер на next. Вызовите две отложенные функции чтения и запишите в result массив: сначала сохранённый, затем текущий номер.',
      ['Сохранённое значение соответствует start.', 'Текущее может совпасть с ним.'],
      [fixture({ start: 1, next: 4 }, [1, 4]), fixture({ start: 0, next: 0 }, [0, 0]), fixture({ start: 9, next: 1 }, [9, 1])],
      'let page = start\nconst stored = page\nconst snapshot = () => stored\nconst current = () => page\npage = next\nconst result = [snapshot(), current()]', 'Два читателя используют разные привязки.'),
    exercise('closure-row-handlers', 'Отложенные действия по строкам', 'basic', 'Для каждой строки из rows создайте отложенное чтение. Вызовите эти чтения после обхода в порядке индексов из positions. Индексы допустимы. В result верните строки в запрошенном порядке.',
      ['Индекс 0 допустим.', 'Повтор индекса даёт повтор строки.'],
      [fixture({ rows: ['A', 'B', 'C'], positions: [2, 0, 2] }, ['C', 'A', 'C']), fixture({ rows: ['X'], positions: [0] }, ['X']), fixture({ rows: [], positions: [] }, [])],
      'const reads = []\nfor (const row of rows) reads.push(() => row)\nconst result = positions.map(index => reads[index]())', 'Каждый callback связан с привязкой собственной итерации.', { preserveInputs: true }),
    exercise('closure-independent-reservations', 'Два независимых счётчика бронирования', 'challenge', 'Два счётчика имеют начальные остатки left и right. Для каждого обозначения "L" или "R" из requests уменьшайте соответствующий остаток на 1, но не ниже нуля. В result верните массив остатков после каждого запроса.',
      ['Остатки меняются независимо.', 'При нуле следующий запрос оставляет ноль.'],
      [fixture({ left: 2, right: 1, requests: ['R', 'L', 'R', 'L'] }, [0, 1, 0, 0]), fixture({ left: 0, right: 3, requests: ['L', 'R', 'R'] }, [0, 2, 1]), fixture({ left: 0, right: 0, requests: [] }, [])],
      "function makeCounter(start) {\n  let remaining = start\n  return () => { if (remaining > 0) remaining--; return remaining }\n}\nconst reserveLeft = makeCounter(left)\nconst reserveRight = makeCounter(right)\nconst result = requests.map(key => key === 'L' ? reserveLeft() : reserveRight())", 'Две фабрики сохраняют отдельные остатки, а маршрут запроса определяет вызов.', { preserveInputs: true }),
  ],
}
