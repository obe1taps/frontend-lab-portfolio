import type { ReadyLesson } from '../model'
import { exercise, section } from '../material'
import { exercises, jsBasicsId, multiple, output, single } from './helpers'

export const lesson: ReadyLesson = {
  id: 'array-methods', order: 11, status: 'ready', title: 'Базовые методы массивов',
  description: 'Добавляйте, удаляйте, объединяйте и ищите элементы, различая операции с мутацией и без неё.',
  durationMinutes: 27, difficulty: 'basic', keywords: ['массив', 'array methods', 'push', 'pop', 'shift', 'unshift', 'slice', 'splice', 'includes', 'indexOf', 'concat', 'join'],
  objectives: ['Выбирать методы для начала и конца списка.', 'Отличать slice от splice.', 'Читать возвращаемые значения методов.'],
  sections: [
    section('ends', 'Добавление и удаление по краям', 'Методы `push(...элементы)` и `unshift(...элементы)` добавляют элементы в конец и начало соответственно и возвращают новую длину. `pop()` и `shift()` удаляют конец и начало и возвращают удалённое значение или undefined, если список пуст. Все четыре метода меняют текущий массив. Очередь задач удобно читать с начала, а историю последних действий — с конца.', [
      'Обслуживаем очередь', "const queue = ['Аня']\nconst size = queue.push('Борис')\nconst served = queue.shift()\nconsole.log(size) // 2\nconsole.log(served) // Аня",
      'push добавил Бориса и вернул длину 2.', 'shift удалил первый элемент, после чего в очереди остался Борис.',
    ]),
    section('ranges', 'Операции с диапазоном', '`slice(start, end)` копирует диапазон, не включая end. `splice(start, deleteCount, ...items)` меняет исходный список: удаляет заданное число элементов и, при необходимости, вставляет новые. Возвращаются удалённые элементы. Для предпросмотра страницы используйте slice. Когда нужен изменяемый черновик, применяйте splice к нему.', [
      'Отделяем копию и редактируем черновик', "const list = ['a', 'b', 'c']\nconst preview = list.slice(0, 2)\nconst removed = list.splice(1, 1, 'z')\nconsole.log(preview.join(',')) // a,b\nconsole.log(list.join(',')) // a,z,c\nconsole.log(removed.join(',')) // b",
      'Предпросмотр сохраняет копию первых двух значений.', 'splice заменяет b в исходном списке и отдаёт прежнее значение в массиве.',
    ]),
    section('search-and-merge', 'Поиск, объединение и вывод', '`includes(value)` отвечает, есть ли значение, а `indexOf(value)` возвращает индекс или -1. includes распознаёт NaN, indexOf — нет. Для объектов оба проверяют их идентичность, а не совпадение полей. `concat` создаёт новый объединённый массив, `join(separator)` создаёт строку с разделителями. Копии массивов, сделанные slice или concat, поверхностные: вложенные объекты остаются общими.', [
      'Объединяем категории', "const main = ['чай']\nconst tags = main.concat(['кофе'])\nconsole.log(tags.includes('кофе')) // true\nconsole.log(tags.join(' / ')) // чай / кофе",
      'concat создаёт новый список из двух наборов.', 'includes проверяет принадлежность, join готовит подпись для интерфейса.',
    ]),
  ],
  mistakes: [{ title: 'Ожидать массив от push', explanation: 'push возвращает длину. Ссылка на исходный массив остаётся прежней.' }, { title: 'Хранить копию, сделанную splice', explanation: 'splice возвращает удалённое. Для копии диапазона используйте slice.' }],
  cheatSheet: ['push/pop работают с концом, unshift/shift — с началом.', 'slice — копия диапазона, splice — изменение и удалённые элементы.', 'includes — boolean, indexOf — индекс или -1.', 'concat даёт массив, join — строку.'],
  questions: [
    output('push', 'Что вернёт push?', 'const values = [1]\nconsole.log(values.push(2, 3))', ['1', '3', '1,2,3'], 1, 'Метод возвращает новую длину, а не массив.'),
    output('splice', 'Что напечатает код?', "const values = ['a', 'b', 'c']\nconsole.log(values.splice(1, 1).join(','))", ['a,c', 'b', 'c'], 1, 'С позиции 1 удаляется b, и возвращается массив из одного значения.'),
    multiple('mutation', 'Какие методы меняют исходный массив?', ['unshift', 'slice', 'splice', 'concat'], [0, 2], 'unshift добавляет в начало, splice редактирует диапазон.'),
    single('nan', 'Что получится у [NaN].includes(NaN)?', ['true', 'false', 'TypeError'], 0, 'Сравнение includes признаёт NaN равным NaN.'),
    single('join', 'Какой разделитель использует join() без аргумента?', ['Пробел', 'Запятую', 'Пустую строку'], 1, 'Для соединения без разделителя передайте пустую строку явно.'),
  ],
  interview: [{ question: 'Чем отличаются slice и splice?', answer: 'slice возвращает копию диапазона и не изменяет исходный массив. splice мутирует его и возвращает удалённые элементы.' }, { question: 'Копирует ли concat вложенные объекты?', answer: 'Нет. Он создаёт новый внешний массив. Значения-ссылки продолжают указывать на те же объекты.' }],
  sources: [{ label: 'MDN · Array', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array' }],
  related: [{ moduleId: jsBasicsId, lessonId: 'arrays' }, { moduleId: jsBasicsId, lessonId: 'strings' }, { moduleId: jsBasicsId, lessonId: 'array-inclusion' }],
}

export const tasks = exercises(lesson.id, [
  exercise('methods-first-page', 'Первая страница каталога', 'beginner', 'Из items верните первые size элементов. size — неотрицательное целое. Исходный список не должен меняться.', ['При size 0 результат пуст.'], [
    { inputs: { items: ['a', 'b', 'c'], size: 2 }, expected: ['a', 'b'] }, { inputs: { items: ['a'], size: 0 }, expected: [] }, { inputs: { items: ['a'], size: 9 }, expected: ['a'] },
  ], 'const result = items.slice(0, size)', 'Правая граница не включается, поэтому число элементов не превосходит size.', { preserveInputs: true }),
  exercise('methods-unique-tag', 'Добавление одного тега', 'basic', 'Добавьте tag в конец tags, если его ещё нет. Верните отдельный массив.', ['Исходный массив не изменяется.', 'Сохраните порядок и не добавляйте повтор.'], [
    { inputs: { tags: ['a'], tag: 'b' }, expected: ['a', 'b'] }, { inputs: { tags: ['a'], tag: 'a' }, expected: ['a'] }, { inputs: { tags: [], tag: 'a' }, expected: ['a'] },
  ], 'const result = tags.includes(tag) ? tags.slice() : tags.concat([tag])', 'Поиск решает, нужна ли вставка. Обе ветки создают новый внешний массив.', { preserveInputs: true, freshResult: 'shallow' }),
  exercise('methods-replace-slot', 'Замена позиции в черновике', 'challenge', 'В отдельном массиве замените элемент position на label, только если целочисленная позиция существует. Верните получившийся список.', ['Исходный список не меняется.', 'Отрицательный и слишком большой индекс оставляют список без изменений.'], [
    { inputs: { items: ['a', 'b'], position: 0, label: 'x' }, expected: ['x', 'b'] }, { inputs: { items: ['a'], position: -1, label: 'x' }, expected: ['a'] }, { inputs: { items: [], position: 0, label: 'x' }, expected: [] },
    { inputs: { items: ['a', 'b'], position: 0.5, label: 'x' }, expected: ['a', 'b'] },
    { inputs: { items: ['a', 'b'], position: NaN, label: 'x' }, expected: ['a', 'b'] },
    { inputs: { items: ['a', 'b'], position: 2, label: 'x' }, expected: ['a', 'b'] },
  ], 'const result = items.slice()\nif (Number.isInteger(position) && position >= 0 && position < result.length) result.splice(position, 1, label)', 'Проверьте целочисленность и границы до splice. Иначе дробь была бы усечена, а отрицательный индекс отсчитывался бы от конца.', { preserveInputs: true, freshResult: 'shallow' }),
])
