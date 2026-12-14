import type { ReadyLesson } from '../model'
import { exercise, multiple, section, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'dom-events', status: 'ready', order: 9, title: 'DOM, события, всплытие и делегирование',
  description: 'Управляйте элементами документа и обрабатывайте события статических и динамических списков.',
  durationMinutes: 29, difficulty: 'challenge', keywords: ['DOM', 'document', 'event', 'всплытие', 'делегирование', 'bubbling', 'capture', 'target', 'closest'],
  objectives: ['Создавать элементы и записывать текст.', 'Различать цель события и узел слушателя.', 'Делегировать события при изменении списка.'],
  sections: [
    section('tree', 'DOM как дерево объектов документа', 'DOM представляет документ в виде узлов. Element — узел элемента, а текст может быть отдельным узлом. querySelector ищет первое совпадение по CSS-селектору и возвращает null при отсутствии. createElement создаёт элемент, пока не добавленный к документу. Для отображения произвольной строки используйте textContent, чтобы она оставалась текстом.', [
      'Создаём безопасную подпись', "const label = document.createElement('span')\nlabel.textContent = '<b>Чай</b>'\ndocument.body.append(label)\nconsole.log(document.querySelector('span').textContent) // <b>Чай</b>",
      'createElement создаёт пустой узел span.', 'textContent хранит буквальную строку. Символы угловых скобок не превращаются в HTML.',
    ]),
    section('phases', 'Как событие проходит через дерево', 'Событие может пройти фазу захвата от внешних узлов к цели, затем фазу цели и всплытие обратно вверх. Не все события всплывают. target — цель, видимая в текущем контексте слушателя. currentTarget — объект, на котором зарегистрирован выполняющийся слушатель. stopPropagation останавливает распространение, preventDefault отменяет действие браузера только у отменяемого события. Эти действия независимы.', [
      'Смотрим на цель клика и узел слушателя', "const wrapper = document.createElement('div')\nconst button = document.createElement('button')\nwrapper.append(button)\nwrapper.addEventListener('click', event => {\n  console.log(event.target.tagName) // BUTTON\n  console.log(event.currentTarget.tagName) // DIV\n})\nbutton.dispatchEvent(new Event('click', { bubbles: true }))",
      'Событие начинается у BUTTON и поднимается до DIV.', 'Слушатель читает исходную цель и узел, где подписался.',
    ]),
    section('delegate', 'Один обработчик на контейнере', 'В делегировании общий предок принимает всплывающие события от дочерних элементов. В реальном клике target может быть подписью внутри кнопки. closest ищет подходящий Element от цели к родителям. Проверьте, что элемент найден и действительно лежит внутри ожидаемого контейнера. Тогда новый дочерний пункт работает без отдельной подписки.', [
      'Обрабатываем кнопку, добавленную после подписки', "const list = document.createElement('div')\nlist.addEventListener('click', event => {\n  if (!(event.target instanceof Element)) return\n  const control = event.target.closest('button[data-id]')\n  if (!control || !list.contains(control)) return\n  console.log(control.dataset.id) // tea\n})\nconst button = document.createElement('button')\nbutton.dataset.id = 'tea'\nconst icon = document.createElement('span')\nbutton.append(icon)\nlist.append(button)\nicon.dispatchEvent(new Event('click', { bubbles: true }))",
      'Слушатель висит на list ещё до создания кнопки.', 'Клик по дочернему span находит кнопку через closest и читает её id.',
    ]),
  ],
  mistakes: [{ title: 'Предполагать, что target всегда является кнопкой', explanation: 'Целью может оказаться вложенная иконка. Используйте closest с проверкой контейнера.' }, { title: 'Вставлять текст пользователя через innerHTML', explanation: 'Для обычной подписи применяйте textContent. innerHTML разбирает строку как разметку.' }],
  cheatSheet: ['querySelector возвращает Element или null.', 'target — видимая слушателю цель, currentTarget — объект с выполняющимся слушателем.', 'Делегирование через всплытие работает у всплывающих событий.', 'preventDefault и stopPropagation решают разные задачи.'],
  questions: [
    single('selector', 'Что возвращает querySelector при отсутствии совпадения?', ['undefined', 'null', 'Пустой массив'], 1, 'Метод либо находит первый элемент, либо возвращает null.'),
    single('target', 'На контейнере срабатывает слушатель клика дочернего span. Что такое currentTarget?', ['span', 'Контейнер', 'Любой элемент документа'], 1, 'currentTarget — DOM-узел, которому принадлежит слушатель.'),
    multiple('delegation', 'Что полезно сделать в делегированном обработчике?', ['Найти подходящую кнопку через closest', 'Проверить принадлежность контейнеру', 'Считать, что target обязательно кнопка'], [0, 1], 'Подходящая кнопка может находиться выше цели, в том числе за предполагаемой границей контейнера.'),
    single('literal', 'Свойство для записи обычного текста без разбора HTML?', ['innerHTML', 'textContent', 'className'], 1, 'textContent создаёт текстовое содержимое.'),
    single('cancel', 'Что отменяет действие браузера для отменяемого события?', ['stopPropagation()', 'preventDefault()', 'event.target'], 1, 'preventDefault не управляет распространением события.'),
  ],
  interview: [{ question: 'Как работает делегирование событий?', answer: 'Один слушатель на предке реагирует на всплытие и находит нужный дочерний элемент. Вновь добавленные элементы тоже обрабатываются.' }, { question: 'В чём разница между target и currentTarget?', answer: 'target обозначает цель события, видимую в текущем контексте слушателя. currentTarget обозначает объект, на котором зарегистрирован выполняющийся слушатель.' }],
  sources: [{ label: 'MDN · Введение в DOM', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction' }, { label: 'MDN · Всплытие и делегирование', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling' }],
  prerequisites: [{ moduleId: 'javascript-advanced', lessonId: 'dom-updates' }],
  related: [{ moduleId: 'javascript-advanced', lessonId: 'event-routing' }, { moduleId: 'javascript-advanced', lessonId: 'listener-lifecycle' }],
}
export const tasks = [
  exercise('dom-literal-badge', 'Текстовая метка без HTML', 'beginner', 'Создайте span и запишите в него исходную строку label как текст, включая угловые скобки. Сохраните число дочерних элементов в result.', ['textContent элемента точно совпадает с label.', 'Строка с угловыми скобками не создаёт дочерних элементов.'], [
    { inputs: { label: '<b>Чай</b>' }, expected: 0 }, { inputs: { label: '' }, expected: 0 },
  ], 'const badge = document.createElement("span")\nbadge.textContent = label\nconst result = badge.children.length', 'textContent идёт в текстовый узел, который не входит в children.'),
  exercise('dom-class-lookup', 'Чтение подписи через селектор', 'basic', 'Создайте контейнер со span класса chosen только при exists. Если он есть, верните его текст caption. Иначе нужен null.', ['Пустая строка отличается от отсутствия элемента.'], [
    { inputs: { exists: false, caption: 'Чай' }, expected: null }, { inputs: { exists: true, caption: '' }, expected: '' },
  ], "const node = document.createElement('section')\nif (exists) {\n  const label = document.createElement('span')\n  label.className = 'chosen'\n  label.textContent = caption\n  node.append(label)\n}\nconst result = node.querySelector('.chosen')?.textContent ?? null", 'Цепочка проверяет наличие узла и оставляет даже пустой текст.'),
  exercise('dom-delegate-click', 'Клик по подписи кнопки', 'challenge', 'Создайте контейнер, кнопку с data-id равным id и вложенный span. Слушатель контейнера должен запомнить id найденной кнопки при всплывающем клике по span. При bubbles = false верните null.', ['Слушатель подписан на предка.', 'При клике по span определяется кнопка.'], [
    { inputs: { id: 'tea', bubbles: true }, expected: 'tea' }, { inputs: { id: 'tea', bubbles: false }, expected: null },
  ], "const root = document.createElement('div')\nconst button = document.createElement('button')\nbutton.dataset.id = id\nconst label = document.createElement('span')\nroot.append(button)\nbutton.append(label)\nlet result = null\nroot.addEventListener('click', event => {\n  const control = event.target.closest('button')\n  if (control && root.contains(control)) result = control.dataset.id\n})\nlabel.dispatchEvent(new Event('click', { bubbles }))", 'Слушатель контейнера вызывается только при всплытии. closest поднимается от span к кнопке.'),
]
