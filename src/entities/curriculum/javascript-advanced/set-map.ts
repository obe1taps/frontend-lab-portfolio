import type { ReadyLesson } from '../model'
import { exercise, multiple, output, section, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'set-map', status: 'ready', order: 5, title: 'Коллекции Set и Map',
  description: 'Отслеживайте уникальность и храните записи по ключам разных типов.',
  durationMinutes: 23, difficulty: 'basic', keywords: ['Set', 'Map', 'коллекции', 'уникальность', 'samevaluezero', 'ключ', 'lookup'],
  objectives: ['Выбирать Set для принадлежности и уникальности.', 'Использовать Map для ключей разных типов.', 'Извлекать элементы в порядке вставки.'],
  sections: [
    section('set', 'Набор уникальных значений', 'Set хранит каждое значение только один раз. Методы add, has и delete добавляют, проверяют и удаляют элемент. size сообщает число элементов. Порядок обхода соответствует вставке. Для объектов сравнение идёт по идентичности, а одинаковые примитивы объединяются. NaN в Set равен NaN, +0 и -0 считаются одним значением.', [
      'Собираем уникальные категории в порядке первого появления', "const tags = ['кофе', 'чай', 'кофе']\nconst unique = new Set(tags)\nconsole.log([...unique].join(',')) // кофе,чай\nconsole.log(unique.size) // 2",
      'Первый кофе добавляется. Повтор не меняет ни размер, ни порядок.', 'Spread превращает итерируемые значения в массив.',
    ]),
    section('map', 'Хранилище пар с ключами разных типов', 'Map хранит пары. set(key, value) записывает значение, get читает, has проверяет наличие. Число 1 и строка «1» различаются, а ключом может быть объект. get у отсутствующего ключа даёт undefined, как и у сохранённого undefined. При необходимости отличайте эти случаи с помощью has.', [
      'Разделяем числовой и текстовый идентификаторы', "const rows = new Map()\nrows.set(1, 'внутренний')\nrows.set('1', 'внешний')\nconsole.log(rows.get(1)) // внутренний\nconsole.log(rows.size) // 2",
      'Два ключа отличаются типами, поэтому не перезаписывают друг друга.', 'get ищет по тому же ключу, который был записан.',
    ]),
    section('frequency', 'Связанные записи и счётчики', 'Map полезен для счётчиков и временных индексов, особенно когда ключи приходят из данных. Повторный set обновляет значение и не переносит ключ в конец. Чтобы изменить порядок, понадобится удалить ключ и вставить заново. Перебор Map отдаёт пары [key, value].', [
      'Считаем позиции каждого статуса', "const counts = new Map()\nfor (const status of ['new', 'paid', 'new']) {\n  const count = counts.get(status) ?? 0\n  counts.set(status, count + 1)\n}\nconsole.log(counts.get('new')) // 2",
      'При первом появлении статуса счётчик начинается с 0.', 'Повторное появление увеличивает существующую запись.',
    ]),
  ],
  mistakes: [{ title: 'Записывать Map через квадратные скобки', explanation: '`map[key] = value` создаёт обычное свойство объекта, не пару Map. Используйте set.' }, { title: 'Ожидать глубокого сравнения от Set', explanation: 'Два литерала с одинаковыми полями создают разные объекты и занимают две позиции.' }],
  cheatSheet: ['Set — набор, Map — пары по ключу.', 'size сообщает число элементов.', 'Map.has отличает отсутствие от undefined.', 'Обход сохраняет порядок вставки.'],
  questions: [
    output('unique', 'Сколько элементов останется?', 'console.log(new Set([NaN, NaN, 0, -0]).size)', ['2', '3', '4'], 0, 'Два NaN и два числовых нуля объединяются попарно.'),
    output('typed-key', 'Что выведет код?', "const map = new Map([[1, 'a'], ['1', 'b']])\nconsole.log(map.get('1'))", ['a', 'b', 'undefined'], 1, 'Строковый ключ обращается ко второй записи.'),
    multiple('methods', 'Какие методы Map работают с парами коллекции?', ['set', 'get', 'has', 'push'], [0, 1, 2], 'У Map нет API добавления элементов массива.'),
    single('set-object', 'Какой размер у new Set([{}, {}])?', ['0', '1', '2'], 2, 'Каждый литерал создаёт новый объект.'),
    single('presence', 'Как проверить ключ со значением undefined?', ['map.has(key)', 'Boolean(map.get(key))', 'map.get(key) !== undefined'], 0, 'has проверяет наличие пары независимо от её значения.'),
  ],
  interview: [{ question: 'Когда Map удобнее обычного объекта?', answer: 'Когда нужны ключи произвольных типов, размер коллекции и предсказуемый перебор пар в порядке вставки.' }, { question: 'Как убрать повторы без сортировки?', answer: 'Создайте Set из списка и разверните его обратно в массив. Останутся первые вхождения в исходном порядке.' }],
  sources: [{ label: 'MDN · Коллекции с ключами', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Keyed_collections' }],
  related: [{ moduleId: 'javascript-basics', lessonId: 'objects' }, { moduleId: 'javascript-advanced', lessonId: 'copy-and-access' }],
}
export const tasks = [
  exercise('set-unique-tags', 'Уникальные теги', 'beginner', 'Верните tags без повторов, сохранив порядок первых вхождений.', ['Регистр строк учитывается.'], [
    { inputs: { tags: ['css', 'js', 'css', 'JS'] }, expected: ['css', 'js', 'JS'] }, { inputs: { tags: [] }, expected: [] },
  ], 'const result = [...new Set(tags)]', 'Set оставляет только первое вхождение каждого значения.'),
  exercise('map-count-target', 'Количество выбранного статуса', 'basic', 'Постройте счётчики по массиву statuses с Map. В result запишите число появлений target или 0, если его нет.', ['Различаются строки и числа с одинаковой записью.'], [
    { inputs: { statuses: [1, '1', 1], target: '1' }, expected: 1 }, { inputs: { statuses: ['new'], target: 'done' }, expected: 0 },
    { inputs: { statuses: [NaN, 'NaN', NaN], target: NaN }, expected: 2 },
  ], 'const counts = new Map()\nfor (const status of statuses) counts.set(status, (counts.get(status) ?? 0) + 1)\nconst result = counts.get(target) ?? 0', 'Map сохраняет тип ключа, а отсутствующая пара обрабатывается через подстановку 0.'),
  exercise('map-latest-rows', 'Последнее состояние каждой карточки', 'challenge', 'Из списка [идентификатор, статус] верните один статус на идентификатор. Последнее значение побеждает, порядок ключей соответствует их первому появлению.', ['Повтор не переносит строку в конец.'], [
    { inputs: { entries: [[1, 'new'], [2, 'ready'], [1, 'done']] }, expected: [[1, 'done'], [2, 'ready']] }, { inputs: { entries: [] }, expected: [] },
  ], 'const rows = new Map(entries)\nconst result = [...rows]', 'Конструктор последовательно добавляет пары. Повторный set меняет значение, но сохраняет позицию ключа.'),
]
