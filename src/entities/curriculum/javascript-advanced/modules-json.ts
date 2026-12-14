import type { ReadyLesson } from '../model'
import { exercise, multiple, output, section, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'modules-json', status: 'ready', order: 11, title: 'ES Modules и JSON',
  description: 'Разделяйте исполняемый код на модули и передавайте данные в формате JSON.',
  durationMinutes: 27, difficulty: 'basic', keywords: ['ES Modules', 'esm', 'модули', 'import', 'export', 'default', 'live bindings', 'JSON', 'parse', 'stringify', 'сериализация'],
  objectives: ['Отличать именованный экспорт от экспорта по умолчанию.', 'Понимать, что импорт связывает, а не копирует.', 'Сериализовать данные и проверять результат разбора.'],
  sections: [
    { id: 'imports', title: 'Импорт и явный интерфейс модуля', blocks: [
      { kind: 'paragraph', text: 'Файл ES-модуля имеет собственную область видимости. Именованные экспорты импортируются в фигурных скобках. Можно переименовать локальную привязку через as. У модуля может быть один default, при импорте ему выбирают локальное имя. В браузере для точки входа нужен script type="module", относительные пути разрешаются от импортирующего модуля.' },
      { kind: 'example', title: 'Выносим форматирование в отдельный файл',
        modules: { 'format.js': "export const unit = '₽'\nexport default function format(price) {\n  return String(price) + ' ' + unit\n}" },
        code: "import labelPrice, { unit as currency } from './format.js'\nconsole.log(labelPrice(250)) // 250 ₽\nconsole.log(currency) // ₽",
        steps: ['format.js публикует функцию по умолчанию и отдельное именованное значение unit.', 'main.js выбирает локальные имена для импортов и вызывает функцию.'] },
    ] },
    { id: 'live', title: 'Живые импортированные привязки', blocks: [
      { kind: 'paragraph', text: 'Именованный импорт наблюдает экспортируемую привязку. Если модуль-источник меняет её, импортирующий код видит новое значение. Сам импорт нельзя переназначить. Код модуля обычно выполняется один раз для одной записи модуля, а другие файлы переиспользуют его. Не создавайте циклические зависимости между файлами, читающими ещё не инициализированные привязки.' },
      { kind: 'example', title: 'Читаем состояние, изменённое в модуле',
        modules: { 'counter.js': 'export let count = 0\nexport function increase() { count += 1 }' },
        code: "import { count, increase } from './counter.js'\nconsole.log(count) // 0\nincrease()\nconsole.log(count) // 1",
        steps: ['Импорт создаёт связь с экспортом count.', 'increase обновляет значение внутри исходного модуля. Следующее чтение видит 1.'] },
    ] },
    section('data-format', 'JSON как формат обмена данными', 'JSON — текстовый формат для объектов, массивов, строк, конечных чисел, true, false и null. В строках и ключах нужны двойные кавычки, комментарии и завершающие запятые не допускаются. stringify сериализует значения, а parse разбирает текст. Функции и undefined выпадают из свойств объекта. undefined в массиве превращается в null, а циклический объект не сериализуется стандартным stringify. После parse проверьте нужные поля: синтаксически корректный текст ещё не гарантирует ожидаемую структуру.', [
      'Готовим настройки к передаче', "const settings = { compact: false, rows: 0, draft: undefined }\nconst text = JSON.stringify(settings)\nconst restored = JSON.parse(text)\nconsole.log(restored.rows) // 0\nconsole.log(Object.hasOwn(restored, 'draft')) // false",
      'Сериализация сохраняет false и 0, но опускает свойство draft.', 'Восстановленный объект содержит только данные, представимые в JSON.',
    ]),
  ],
  mistakes: [{ title: 'Путать фигурные скобки для именованного импорта', explanation: 'default импортируется без фигурных скобок, именованный импорт принимает исходное имя и необязательный псевдоним.' }, { title: 'Доверять структуре после parse без проверки', explanation: 'JSON.parse проверяет синтаксис. Поля могут отсутствовать или иметь неподходящий тип.' }],
  cheatSheet: ['Один default, несколько именованных экспортов.', 'Именованный импорт — живая привязка только для чтения.', 'JSON — данные, а не исполняемый модуль.', 'parse нужно сочетать с проверкой формы.'],
  questions: [
    single('named', 'Как импортировать именованный export const format?', ['import { format } from "./file.js"', 'import format from "./file.js"', 'import "./file.js" as format'], 0, 'Фигурные скобки читают именованный экспорт.'),
    single('live', 'Как изменится импорт при обновлении экспортируемого let в исходном модуле?', ['Импорт останется снимком исходного значения', 'Следующее чтение увидит новое значение', 'Возникнет ошибка только из-за чтения'], 1, 'Импорт является живой привязкой к состоянию источника.'),
    multiple('json', 'Какие значения можно записать как JSON без преобразования?', ['false', 'null', 'undefined', 'Массив чисел'], [0, 1, 3], 'undefined не относится к набору значений JSON.'),
    output('stringify', 'Что выведет код?', 'console.log(JSON.stringify({ score: 0, label: undefined }))', ['{"score":0}', '{"score":0,"label":null}', 'undefined'], 0, 'Свойство с undefined опускается, а 0 сохраняется.'),
    single('shape', 'Что гарантирует успешный JSON.parse?', ['Наличие поля id', 'Синтаксическое соответствие формату JSON', 'Доверенное происхождение данных'], 1, 'Ожидаемая структура проверяется отдельно.'),
  ],
  interview: [{ question: 'Чем именованный экспорт отличается от default?', answer: 'Именованных экспортов может быть несколько, импорт выбирает нужное имя. У default одна привязка, и имя при прямом импорте выбирает получатель.' }, { question: 'Почему JSON.stringify не является универсальным способом глубокого клонирования?', answer: 'Преобразование теряет непредставимые значения, меняет некоторые типы и не обрабатывает циклы стандартным способом.' }],
  sources: [{ label: 'MDN · Модули JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules' }, { label: 'MDN · JSON', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON' }],
  related: [{ moduleId: 'javascript-advanced', lessonId: 'copy-and-access' }, { moduleId: 'javascript-advanced', lessonId: 'module-boundaries' }, { moduleId: 'javascript-basics', lessonId: 'error-handling' }],
}
export const tasks = [
  exercise('json-serialize-settings', 'Текст настроек для передачи', 'beginner', 'Преобразуйте settings в JSON-текст. Объект может содержать поле со значением undefined.', ['Нулевые и ложные значения сохраняются.', 'undefined как поле опускается.'], [
    { inputs: { settings: { rows: 0, compact: false, draft: undefined } }, expected: '{"rows":0,"compact":false}' }, { inputs: { settings: {} }, expected: '{}' },
  ], 'const result = JSON.stringify(settings)', 'Сериализация создаёт строку JSON из представимых полей.', { comparison: 'json' }),
  exercise('json-parse-profile', 'Имя из сериализованной записи', 'basic', 'Из текста raw извлеките собственное поле name, если это строка. Для некорректного JSON, отсутствующего поля или другого типа верните «Гость».', ['Пустая строка является допустимым именем.'], [
    { inputs: { raw: '{"name":""}' }, expected: '' }, { inputs: { raw: 'null' }, expected: 'Гость' }, { inputs: { raw: '{"name":42}' }, expected: 'Гость' }, { inputs: { raw: '{' }, expected: 'Гость' },
  ], "let result = 'Гость'\ntry {\n  const data = JSON.parse(raw)\n  if (typeof data?.name === 'string' && Object.hasOwn(data, 'name')) result = data.name\n} catch {}", 'Сначала разбираем формат, затем проверяем тип и наличие собственного поля.'),
  exercise('json-array-export', 'Экспорт доступных ссылок', 'challenge', 'Из JSON-текста raw получите массив ссылок. Оставьте только строки с непустым текстом после trim, сохраняя исходные значения и порядок. Верните JSON-текст результирующего массива. Некорректный ввод даёт «[]».', ['Не массив трактуется как пустой результат.', 'Числа не преобразуются в строки.'], [
    { inputs: { raw: '[" a ",false," ","b"]' }, expected: '[" a ","b"]' }, { inputs: { raw: '{"url":"a"}' }, expected: '[]' }, { inputs: { raw: '[' }, expected: '[]' },
  ], "let items = []\ntry {\n  const value = JSON.parse(raw)\n  if (Array.isArray(value)) items = value\n} catch {}\nconst result = JSON.stringify(items.filter(item => typeof item === 'string' && item.trim() !== ''))", 'Разбор, проверка типа, отбор и сериализация остаются отдельными этапами.', { comparison: 'json' }),
]
