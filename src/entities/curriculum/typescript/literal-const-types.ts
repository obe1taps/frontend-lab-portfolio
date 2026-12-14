import { single } from '../material'
import { exercise, section, topic } from './material'

export const lesson = topic({
  id: "literal-const-types", title: "Литералы и as const",
  description: "Ограничьте значения флагов и получите тип прямо из списка вариантов.",
  durationMinutes: 22, difficulty: "basic", keywords: ["литерал", "as const", "widening", "readonly", "typeof"],
  prerequisites: [{ moduleId: 'typescript', lessonId: "union-intersection-types" }],
  objectives: ["Распознать расширение литерального типа.", "Вывести union из конфигурации.", "Объяснить границы as const."],
  sections: [
    section("widening", "Почему константа бывает широкой",
      "У const mode = 'grid' значение переменной нельзя переназначить, и TypeScript сохраняет литерал 'grid'. У объекта const config = { mode: 'grid' } свойство остаётся изменяемым, поэтому mode обычно выводится как string. Для полей с ограниченными вариантами задайте контекстный тип или const-приведение всего литерала, если изменять поля не нужно.", [
        "Переключатель вида каталога", "type Layout = 'grid' | 'list'\nconst config: { mode: Layout } = { mode: 'grid' }\nconfig.mode = 'list' // Свойство может смениться в пределах Layout.",
        "Аннотация сдерживает расширение до string.",
        "Свойство остаётся изменяемым, а запись иных строк компилятор отклонит.",
      ]),
    section("const-tuple", "Единый список допустимых значений",
      "as const делает свойства литерала readonly, сохраняет конкретные значения и выводит литерал массива как readonly-кортеж. У typeof items[number] получается объединение элементов кортежа. Это удобно, когда список нужен и для рендера, и в сигнатуре обработчика.", [
        "Фильтры в реальном интерфейсе", "const filters = ['all', 'active', 'archived'] as const\ntype Filter = (typeof filters)[number]\nfunction filterUrl(filter: Filter): string {\n  return '?filter=' + filter\n}\nconst firstLink = filterUrl(filters[0])",
        "filters содержит данные для кнопок.",
        "Индексирование по number собирает три литеральных типа, которыми ограничен filterUrl.",
      ]),
    {
      id: 'check-variants',
      title: 'Проверка вывода в компиляторе',
      blocks: [{
        kind: 'type-example',
        title: 'Сравнить изменяемое поле и точный литерал',
        variants: [
          { label: 'Поле изменяемого объекта', code: "const config = { mode: 'grid' }\nfunction show(mode: 'grid' | 'list') { return mode }\nshow(config.mode)",
            explanation: 'У изменяемого поля mode выведен широкий тип string. Вызов принимает только два литерала.', passes: false },
          { label: 'Литеральный объект с as const', code: "const config = { mode: 'grid' } as const\nfunction show(mode: 'grid' | 'list') { return mode }\nshow(config.mode)",
            explanation: 'После as const тип поля сужен до литерала grid, который входит в допустимый набор.', passes: true },
        ],
      }],
    },
    section("const-limits", "Границы const-приведения",
      "Const-приведение действует на синтаксический литерал и его вложенные литералы. Если свойство ссылается на ранее созданный изменяемый массив, его элементы остаются изменяемыми. Для заморозки во время выполнения нужны средства JavaScript. Для проверки внешнего ввода нужен настоящий предикат, поскольку строка из URL может отсутствовать в списке.", [
        "Ссылка на существующий массив", "const history = ['grid']\nconst settings = { mode: 'grid', history } as const\nsettings.history.push('list') // История осталась обычным массивом.",
        "settings.history нельзя заменить через settings.",
        "Вызов push допустим, потому что тип значения history остался string[].",
      ]),
  ],
  mistakes: [
    { title: "Считать const неизменяемостью объекта", explanation: "const закрепляет ссылку, но свойство можно менять, если его тип это разрешает." },
    { title: "Использовать as const для проверки внешней строки", explanation: "Приведение сохраняет информацию о литерале, а внешнее значение проверяется во время выполнения." },
  ],
  cheatSheet: ["Литерал задаёт одно значение.", "У изменяемых полей вывод обычно шире.", "as const сохраняет литералы и readonly.", "(typeof list)[number] собирает допустимые значения."],
  questions: [
    single("const-field", "Почему const config = { mode: 'grid' } обычно даёт mode: string?", ["Компилятор сохраняет возможность менять поле", "const всегда означает string", "Потому что grid не входит в TypeScript"], 0, "Неизменяемость ссылки не делает свойства readonly."),
    single("const-array", "Какой тип даёт ['a', 'b'] as const?", ["string[]", "readonly ['a', 'b']", "Readonly<string>"], 1, "Const-приведение сохраняет две readonly-позиции и литералы."),
    single("const-index", "Как получить тип элементов списка colors?", ["keyof colors", "typeof colors[0] для всех цветов", "(typeof colors)[number]"], 2, "Индекс number охватывает все позиции массива."),
    single("const-runtime", "Замораживаются ли объекты при as const?", ["Нет, приведение стирается", "Только вложенные", "Да"], 0, "Рантайм-эффект требует действий JavaScript."),
    single("const-aliasing", "Можно ли вызвать push у ранее созданного string[], помещённого в as const-объект?", ["Нет, любой вложенный массив readonly", "Да, свойство ссылается на изменяемый массив", "Только у пустого массива"], 1, "Приведение не переписывает тип ранее созданной ссылки."),
  ],
  interview: [
    { question: "Чем const отличается от as const для объекта?", answer: "const запрещает переназначить переменную. as const сохраняет литеральные типы полей и делает свойства литерала readonly для системы типов, при этом во время выполнения объект не замораживается." },
    { question: "Как получить тип ключа фильтра без второго списка значений?", answer: "Храню значения в массиве с as const и вывожу объединение через (typeof values)[number]. Данные для UI и допустимые значения типа меняются вместе, а вход из URL всё равно валидирую." },
  ],
  sources: [
    { label: "TypeScript Handbook · Everyday Types", url: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-inference" },
    { label: "TypeScript 3.4 · const assertions", url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-4.html#const-assertions" },
  ],
})

export const tasks = [
  exercise("ts-literal-dashboard-views", "Упорядоченный список видов", "basic", "Объявите views как readonly-кортеж ['grid', 'list', 'table'] в заданном порядке. Тип View должен допускать ровно значения этого списка.",
    ["Выведены три точные позиции.", "Внешнее значение gallery не подходит к View."], "Сохраните литералы в массиве, затем используйте тип всех его позиций.",
    "const views = ['grid', 'list', 'table'] as const\ntype View = (typeof views)[number]",
    "Const-приведение фиксирует значения и позиции, индекс number берёт тип любого элемента из одного источника."),
  exercise("ts-literal-alert-tone", "Метка уведомления", "basic", "Напишите toneLabel(tone) для двух тонов: info → «Информация», error → «Ошибка». Объявите тип Tone и ограничьте сигнатуру этими значениями.",
    ["Возвращаются точно указанные подписи.", "Другие тона не допустимы даже если представимы строкой."], "Объедините допустимые строковые значения, затем задайте подпись каждому варианту.",
    "type Tone = 'info' | 'error'\nfunction toneLabel(tone: Tone): string {\n  return tone === 'info' ? 'Информация' : 'Ошибка'\n}",
    "Литеральный union ограничивает вызовы. После исключения info единственным оставшимся вариантом является error."),
  exercise("ts-literal-reference-review", "Изменяемая история настроек", "challenge", "Покажите пример, где as const защищает само поле history от записи, но существующий массив истории всё ещё меняется. Предложите контракт, если вызывающему коду нужно только читать.",
    ["Разделено присваивание поля и изменение массива.", "Объяснена разница между ограничением типа и runtime-копией."], "Создайте массив до объекта и проследите, где он ещё доступен по ссылке.",
    "const history = ['grid']\nconst config = { history } as const\nhistory.push('list')\nconst view: { readonly history: readonly string[] } = config",
    "Через view доступно только чтение, но владелец history сохраняет возможность записи. Если нужно сохранить независимый снимок, создайте копию. Смысл решения разбирается вручную."),
]
