import type { ReadyLesson } from '../model'
import { exercise, section } from '../material'
import { exercises, jsBasicsId, multiple, output, single } from './helpers'

export const lesson: ReadyLesson = {
  id: 'objects', order: 19, status: 'ready', title: 'Объекты',
  description: 'Группируйте данные, читайте свойства по ключам и проверяйте их наличие.',
  durationMinutes: 25, difficulty: 'basic', keywords: ['объект', 'object', 'property', 'ключ', 'свойство', 'Object.keys', 'Object.entries', 'Object.hasOwn', 'reference'],
  objectives: ['Создавать запись с именованными полями.', 'Различать статические и вычисляемые ключи.', 'Отличать отсутствующее поле и поле со значением undefined.'],
  sections: [
    section('properties', 'Имена вместо позиций', 'Объект объединяет данные по ключам, а не по числовым позициям. В литерале `{ title: "Чай", stock: 3 }` ключами служат title и stock. Точка подходит для известного имени, квадратные скобки — для ключа из переменной или строки с пробелами. Несуществующее обычное свойство читается как undefined, хотя это значение можно записать и явно.', [
      'Читаем динамически выбранную колонку', "const product = { title: 'Чай', stock: 3 }\nconst field = 'stock'\nconsole.log(product.title) // Чай\nconsole.log(product[field]) // 3",
      'Точка читает буквально title.', 'Скобки вычисляют поле по значению field, то есть stock.',
    ]),
    section('presence', 'Проверяем конкретную запись', '`Object.hasOwn(record, key)` проверяет наличие собственного свойства, включая свойство со значением undefined. Объекты также могут видеть свойства, полученные из прототипа. Проверка через hasOwn полезна для ответа API или словаря настроек, когда важно, какое поле присутствует прямо в пришедших данных.', [
      'Различаем пустое значение и отсутствие поля', "const profile = { avatar: undefined }\nconsole.log(Object.hasOwn(profile, 'avatar')) // true\nconsole.log(Object.hasOwn(profile, 'name')) // false",
      'Поле avatar объявлено, хотя его значение — undefined.', 'Поле name отсутствует, поэтому проверка возвращает false.',
    ]),
    section('entries', 'Перебор собственных полей', '`Object.keys(record)` возвращает массив собственных перечисляемых строковых ключей. `Object.entries(record)` возвращает пары [ключ, значение]. Перебор пар подходит для вывода настроек и сводок. Если задать второе имя для того же объекта и изменить поле, изменение будет видно через обе переменные. Когда записи приходят массивом, сначала выберите строку через индекс или цикл, затем обращайтесь к нужному полю. Например, выбранное значение можно прочитать как items[0].stock, проверив длину массива. Расширенное копирование разбирается отдельно.', [
      'Собираем включённые параметры', "const settings = { звук: true, подсказки: false }\nconst enabled = []\nfor (const entry of Object.entries(settings)) {\n  if (entry[1]) enabled.push(entry[0])\n}\nconsole.log(enabled.join(',')) // звук",
      'У пары [ключ, значение] индекс 1 содержит флаг.', 'Если он истинный, сохраняем имя настройки с позиции 0.',
    ]),
  ],
  mistakes: [{ title: 'Путать obj.key и obj[key]', explanation: 'Точка обращается к полю с буквальным именем key. Скобки используют текущее значение переменной.' }, { title: 'Проверять наличие через if (obj[key])', explanation: '0, false и пустая строка могут быть значимыми значениями. Object.hasOwn проверяет само наличие.' }],
  cheatSheet: ['`obj.name` — заранее известное имя.', '`obj[key]` — имя вычисляется.', 'Object.hasOwn проверяет своё поле.', 'Object.keys и Object.entries читают перечисляемые строковые ключи.'],
  questions: [
    output('dynamic', 'Что выведет код?', "const key = 'name'\nconsole.log({ name: 'Чай', key: 'Настройка' }[key])", ['Настройка', 'Чай', 'undefined'], 1, 'Ключ вычисляется из переменной и равен name.'),
    output('own', 'Что получится?', "console.log(Object.hasOwn({ x: undefined }, 'x'))", ['false', 'true', 'undefined'], 1, 'Наличие поля не зависит от его значения.'),
    multiple('read', 'Как прочитать поле price у item?', ['item.price', 'item["price"]', 'item."price"'], [0, 1], 'Известный ключ можно записать точкой или строкой в скобках.'),
    single('entries', 'Что отдаёт Object.entries?', ['Массив пар ключ–значение', 'Массив только значений', 'Копию объекта'], 0, 'Каждый элемент результата — двухэлементный массив.'),
    single('alias', 'Что произойдёт при const other = item и other.stock = 0?', ['Изменится только other', 'Оба имени увидят stock = 0', 'Бросится ошибка из-за const'], 1, 'Оба имени связаны с одним объектом.'),
  ],
  interview: [{ question: 'Чем Object.hasOwn отличается от проверки через in?', answer: 'Object.hasOwn проверяет только собственные поля. in также учитывает цепочку прототипов.' }, { question: 'Чем отличаются объект и массив по назначению?', answer: 'Объект удобно читать по именованным ключам, массив — обходить как упорядоченный список значений.' }],
  sources: [{ label: 'MDN · Работа с объектами', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects' }, { label: 'MDN · Object', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object' }],
  related: [{ moduleId: jsBasicsId, lessonId: 'arrays' }, { moduleId: jsBasicsId, lessonId: 'unpack-data' }, { moduleId: jsBasicsId, lessonId: 'optional-defaults' }],
}
export const tasks = exercises(lesson.id, [
  exercise('object-product-field', 'Значение колонки', 'beginner', 'Из product прочитайте собственное поле, имя которого хранится в field. При отсутствии верните null.', ['Нулевые и ложные значения не заменяются.'], [
    { inputs: { product: { stock: 0 }, field: 'stock' }, expected: 0 }, { inputs: { product: {}, field: 'stock' }, expected: null }, { inputs: { product: {}, field: 'toString' }, expected: null },
    { inputs: { product: { available: false }, field: 'available' }, expected: false },
    { inputs: { product: { message: undefined }, field: 'message' }, expected: undefined },
  ], 'const result = Object.hasOwn(product, field) ? product[field] : null', 'Сначала проверяется своё поле, затем вычисляемый ключ читается через скобки.'),
  exercise('object-preference-labels', 'Активные настройки', 'basic', 'Постройте список ключей preferences, значения которых равны true. Порядок совпадает с Object.entries.', ['Ложные значения исключаются.'], [
    { inputs: { preferences: { sound: false, tips: true, mail: true } }, expected: ['tips', 'mail'] }, { inputs: { preferences: {} }, expected: [] },
  ], 'const result = []\nfor (const field of Object.entries(preferences)) {\n  if (field[1] === true) result.push(field[0])\n}', 'Каждая пара содержит имя и флаг. В результат попадает ключ при строгом равенстве true.'),
  exercise('object-catalog-snapshot', 'Снимок остатков', 'challenge', 'На основе списка items с полями sku и stock постройте объект остатков по sku. При повторе sku используйте последний остаток. Входные sku состоят из букв, цифр и дефиса.', ['Сохраняются нулевые остатки.', 'Исходные записи не меняются.'], [
    { inputs: { items: [{ sku: 'tea', stock: 1 }, { sku: 'tea', stock: 0 }, { sku: 'cup', stock: 4 }] }, expected: { tea: 0, cup: 4 } }, { inputs: { items: [] }, expected: {} },
  ], 'const result = {}\nfor (const item of items) result[item.sku] = item.stock', 'Присваивание по вычисляемому ключу добавляет запись или заменяет прежний остаток.', { preserveInputs: true }),
])
