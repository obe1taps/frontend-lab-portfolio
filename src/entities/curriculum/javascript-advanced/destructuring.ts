import type { ReadyLesson } from '../model'
import { exercise, multiple, output, section, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'destructuring-spread-rest', status: 'ready', order: 3, title: 'Деструктуризация, Spread и Rest',
  description: 'Извлекайте значения без шума, собирайте оставшиеся элементы и объединяйте настройки.',
  durationMinutes: 24, difficulty: 'basic', keywords: ['destructuring', 'деструктуризация', 'spread', 'rest', 'распаковка', 'ellipsis', '...'],
  objectives: ['Читать поля объекта и позиции массива по шаблону.', 'Отличать разворачивание от сбора остатка.', 'Учитывать порядок наложения полей.'],
  sections: [
    section('destructuring', 'Извлечение по имени и по позиции', 'В `const { name: title, price = 0 } = item` двоеточие переименовывает локальную привязку, а = задаёт запасное значение для undefined. У массива деструктуризация читает значения по порядку. Запятая без имени пропускает позицию. Такой шаблон удобен для параметров функции и пар из Object.entries.', [
      'Получаем имя для карточки и запасную цену', "const item = { name: 'Чай' }\nconst { name: title, price = 0 } = item\nconsole.log(title) // Чай\nconsole.log(price) // 0",
      'Ключ name извлекается в локальную переменную title.', 'price отсутствует и читается как undefined, поэтому применяется 0.',
    ]),
    section('spread', 'Разворачиваем в новое значение', 'Spread `...source` в массиве разворачивает итерируемые значения. В объекте копируются собственные перечисляемые свойства. Если поля повторяются, побеждает последнее. Это удобно, когда значения формы переопределяют настройки по умолчанию. Вложенные объекты при этом остаются прежними ссылками.', [
      'Настройки пользователя важнее базовых', "const defaults = { mode: 'auto', pageSize: 20 }\nconst saved = { pageSize: 0 }\nconst config = { ...defaults, ...saved }\nconsole.log(config.mode) // auto\nconsole.log(config.pageSize) // 0",
      'Базовые настройки читаются первыми.', 'Сохранённый pageSize заменяет одно поле, а mode остаётся базовым.',
    ]),
    section('rest', 'Собираем оставшиеся значения', 'Rest выглядит так же как spread, но находится в шаблоне или списке параметров. `const [first, ...tail] = items` собирает хвост в массив. `const { id, ...fields } = record` собирает остальные собственные перечисляемые поля. В объявлении функции rest-параметр стоит последним и собирает лишние аргументы в массив.', [
      'Делим первый элемент и оставшиеся', "const [featured, ...others] = ['Чай', 'Кофе', 'Какао']\nconsole.log(featured) // Чай\nconsole.log(others.join(',')) // Кофе,Какао",
      'Первое значение получает своё имя.', 'Остальные значения собираются в новый список.',
    ]),
  ],
  mistakes: [{ title: 'Ожидать дефолт для null', explanation: 'Запасное значение в деструктуризации применяется для undefined, а null сохраняется.' }, { title: 'Менять приоритет spread местами', explanation: 'В `{ ...saved, ...defaults }` последние настройки перезапишут совпадающие поля из saved.' }],
  cheatSheet: ['Деструктуризация объекта читает по ключам, массива — по позиции.', 'Rest стоит после уже извлечённых значений.', 'Spread копирует верхний уровень.', 'Последнее присваивание ключа переопределяет предыдущие.'],
  questions: [
    output('defaults', 'Что будет напечатано?', 'const { score = 10 } = { score: null }\nconsole.log(score)', ['10', 'null', 'undefined'], 1, 'Значение null не запускает дефолт.'),
    output('priority', 'Какая тема останется?', "const config = { ...{ mode: 'auto' }, ...{ mode: 'dark' } }\nconsole.log(config.mode)", ['auto', 'dark', 'undefined'], 1, 'Последнее свойство переопределяет первое.'),
    multiple('rest-syntax', 'Где ... обозначает сбор остатка?', ['const [first, ...tail] = items', 'function fn(...args) {}', 'const joined = [...items, 9]'], [0, 1], 'В первых двух примерах многоточие в шаблоне или параметрах, в последнем — разворачивание.'),
    single('rename', 'Какое локальное имя создаёт const { name: caption } = item?', ['name', 'caption', 'name и caption'], 1, 'После двоеточия указана локальная привязка.'),
    single('shallow', 'Что произойдёт с вложенным объектом при spread?', ['Всегда создаётся его глубокая копия', 'Ссылка на него сохраняется', 'Он всегда удаляется'], 1, 'Spread переносит значения свойств верхнего уровня.'),
  ],
  interview: [{ question: 'Чем rest отличается от spread?', answer: 'Rest собирает остаток в переменную, spread разворачивает значения в новом литерале или аргументах вызова.' }, { question: 'Когда применяется значение по умолчанию при деструктуризации?', answer: 'Если извлечённое значение равно undefined. Явный null и прочие ложные значения сохраняются.' }],
  sources: [{ label: 'MDN · Деструктуризация', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring' }, { label: 'MDN · Spread', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax' }],
  prerequisites: [{ moduleId: 'javascript-basics', lessonId: 'unpack-data' }],
  related: [{ moduleId: 'javascript-advanced', lessonId: 'immutable-updates' }],
}
export const tasks = [
  exercise('destructure-title', 'Переименование поля профиля', 'beginner', 'Извлеките profile.name в локальную переменную title и сохраните её в result. Подставьте «Гость», если поля нет или его значение undefined. Сохраните null и пустую строку как есть.', ['Значение по умолчанию применяется только для undefined.'], [
    { inputs: { profile: { name: null } }, expected: null }, { inputs: { profile: {} }, expected: 'Гость' },
    { inputs: { profile: { name: '' } }, expected: '' },
    { inputs: { profile: { name: undefined } }, expected: 'Гость' },
  ], "const { name: title = 'Гость' } = profile\nconst result = title", 'Переименование и дефолт относятся к одному полю.'),
  exercise('spread-prefs', 'Настройки с приоритетом пользователя', 'basic', 'Объедините defaults и saved в новый объект. Совпадающие поля должны получить значение saved.', ['Ноль и false сохраняются.'], [
    { inputs: { defaults: { rows: 20, wide: true }, saved: { rows: 0, wide: false } }, expected: { rows: 0, wide: false } }, { inputs: { defaults: { rows: 20 }, saved: {} }, expected: { rows: 20 } },
  ], 'const result = { ...defaults, ...saved }', 'saved разворачивается после defaults и имеет приоритет.', { freshResult: 'shallow' }),
  exercise('rest-public-fields', 'Поля карточки без внутреннего номера', 'challenge', 'Верните отдельный объект из record со всеми полями, кроме id. Исходную запись не меняйте.', ['Остальные ключи и значения сохраняются.'], [
    { inputs: { record: { id: 7, title: 'Чай', stock: 0 } }, expected: { title: 'Чай', stock: 0 } }, { inputs: { record: { id: 2 } }, expected: {} },
    { inputs: { record: { title: '' } }, expected: { title: '' } },
  ], 'const { id, ...result } = record\nvoid id', 'Шаблон извлекает исключаемое поле отдельно, остальные собираются в result.', { preserveInputs: true, freshResult: 'shallow' }),
]
