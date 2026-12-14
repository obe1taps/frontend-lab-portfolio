import { single } from '../material'
import { exercise, section, topic } from './material'

export const lesson = topic({
  id: "special-types", title: "any, unknown, never и void",
  description: "Выберите тип для неизвестного значения, действия без результата или недостижимой ветки.",
  durationMinutes: 25, difficulty: "basic", keywords: ["any", "unknown", "never", "void", "exhaustive", "catch"],
  prerequisites: [{ moduleId: 'typescript', lessonId: "optional-readonly" }],
  objectives: ["Отличать тип входа unknown от аварийного выхода из проверки any.", "Объяснить void в обработчике и never в недостижимой ветке.", "Написать исчерпывающий разбор состояния."],
  sections: [
    section("unknown-boundary", "Граница со значением неизвестной формы",
      "unknown принимает любое значение, но запрещает опасный доступ до проверки. Это хороший тип для внешних сообщений и catch. any также принимает любые значения, но разрешает обращение к произвольным полям и передаёт доверие дальше. При постепенной миграции локализуйте любую временную потерю типов на границе.", [
        "Текст ошибки запроса", "function message(error: unknown): string {\n  if (error instanceof Error) return error.message\n  return typeof error === 'string' ? error : 'Неизвестная ошибка'\n}",
        "Проверка instanceof открывает message у Error в данном окружении.",
        "Проверка typeof отдельно обрабатывает случай, когда JavaScript выбросил строку.",
      ]),
    section("result-void", "Действие без используемого результата",
      "Возвращаемый тип () => void разрешает вызывающему коду игнорировать результат. Поэтому функция, фактически возвращающая число, подходит на роль такого обработчика. В самой функции с явной аннотацией void обычный return со значением number запрещён. Это различие помогает читать обработчики событий и колбэки forEach.", [
        "Обработчик истории", "const log: string[] = []\nconst onSelect: (id: string) => void = (id) => log.push(id)\nonSelect('course') // Тип результата вызова — void.",
        "push возвращает число во время выполнения.",
        "Контракт onSelect не предлагает использовать это число.",
      ]),
    section("exhaustive", "Нет возможного значения",
      "never обозначает невозможное значение. После разбора всех вариантов дискриминированного объединения оставшийся тип — never. Проверка связывает изменение модели с местами, где забыли обработать новый статус. Функция, которая всегда бросает исключение, также может быть явно аннотирована never.", [
        "Исчерпывающая подпись", "type Banner = 'idle' | 'error'\nfunction label(banner: Banner): string {\n  switch (banner) {\n    case 'idle': return 'Ожидание'\n    case 'error': return 'Ошибка'\n  }\n  const unreachable: never = banner\n  return unreachable\n}",
        "Обе ветки завершаются return.",
        "Если появится третий Banner, присваивание never выдаст диагностику.",
      ]),
  ],
  mistakes: [
    { title: "Считать void строгим обещанием вернуть undefined", explanation: "Для типа колбэка void означает, что вызывающий код игнорирует результат." },
    { title: "Выбирать never для обычного обработчика", explanation: "Обычный обработчик может завершиться. never подходит для функции, не возвращающей управление." },
  ],
  cheatSheet: ["unknown требует проверки.", "any разрешает рискованные операции без диагностики.", "void скрывает результат в контракте вызова.", "never помогает проверять исчерпывающий разбор."],
  questions: [
    single("safe-boundary", "Что подходит для входа из непроверенного источника?", ["any", "unknown", "never"], 1, "unknown вынуждает уточнить форму перед использованием."),
    single("void-call", "Что означает (id: string) => void?", ["Код не может завершиться", "Вызывающий код не использует результат", "Функция обязана выбросить ошибку"], 1, "Контракт допускает игнорирование значения, которое реализация технически может вернуть."),
    single("always-throw", "Какой тип результата у всегда бросающей функции можно указать?", ["unknown", "void", "never"], 2, "Нормального возвращаемого значения не существует."),
    single("exhaustive-added", "Что произойдёт при добавлении необработанного члена union в примере с never?", ["Присваивание never не скомпилируется", "Ветка сама обработается", "Тип исходного значения станет any"], 0, "У оставшегося значения появится возможный конкретный тип."),
    single("catch-value", "Почему у catch значение может быть строкой?", ["JavaScript позволяет бросить любое значение", "TypeScript всегда преобразует Error в строку", "Потому что Error наследует String"], 0, "Оператор throw принимает значение независимо от его типа."),
  ],
  interview: [
    { question: "Почему `() => number` можно передать как `() => void`?", answer: "Тип void в контракте колбэка означает, что вызывающий код игнорирует результат. Возвращаемое число доступно внутри реализации, но тип вызова через такой контракт — void." },
    { question: "Когда ставить never у функции и зачем использовать never в switch?", answer: "У функции never подходит, если выполнение никогда не возвращает управление нормально. В исчерпывающем switch присваивание оставшегося значения never проверяет, что разобраны все варианты." },
  ],
  sources: [
    { label: "TypeScript Handbook · More on Functions", url: "https://www.typescriptlang.org/docs/handbook/2/functions.html#other-types-to-know-about" },
    { label: "TypeScript Handbook · Narrowing", url: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking" },
  ],
})

export const tasks = [
  exercise("ts-special-count-input", "Значение счётчика с внешней границы", "basic", "Напишите readCount(input) для значения неизвестной формы. Верните число, если вход является конечным числом, иначе null. Строки-числа преобразовывать нельзя.",
    ["Сигнатура принимает unknown.", "Ноль и отрицательные числа допустимы, бесконечность и NaN — нет."], "Понадобятся две независимые проверки, на тип и на конечность.",
    "function readCount(input: unknown): number | null {\n  return typeof input === 'number' && Number.isFinite(input) ? input : null\n}",
    "TypeScript сначала сужает input до number. Number.isFinite проверяет диапазон допустимых числовых значений во время выполнения."),
  exercise("ts-special-action", "Действие или исключение", "basic", "Объявите тип OnDismiss для обработчика, принимающего строковый id и игнорируемого по результату. Реализуйте ensureDismissible(allowed), которая возвращается без значения при true и бросает Error с текстом «Закрытие недоступно» при false.",
    ["Обработчик имеет один строковый параметр и результат void.", "Запрет сообщается исключением с точным сообщением."], "Спроектируйте контракт колбэка отдельно от поведения функции.",
    "type OnDismiss = (id: string) => void\nfunction ensureDismissible(allowed: boolean): void {\n  if (!allowed) throw new Error('Закрытие недоступно')\n}",
    "Вызывающий код не использует результат OnDismiss. ensureDismissible естественно завершается при true, а запрет выходит из неё через Error."),
  exercise("ts-special-exhaustive-review", "Забытый режим панели", "challenge", "Покажите исчерпывающий switch для режимов hidden, visible, loading, сделайте видимым последствие добавления нового режима и объясните отличие от default с общей строкой.",
    ["Проверка never находится после обработки всех вариантов.", "Объяснено, почему default с заглушкой скроет пропущенный вариант."], "Поставьте проверку на пути, куда не должна попасть ни одна из обработанных веток.",
    "type Mode = 'hidden' | 'visible' | 'loading'\nfunction modeText(mode: Mode): string {\n  switch (mode) {\n    case 'hidden': return 'Скрыта'\n    case 'visible': return 'Открыта'\n    case 'loading': return 'Загрузка'\n  }\n  const missing: never = mode\n  return missing\n}",
    "Если появляется новый вариант, он доходит до missing и создаёт диагностику. Вручную оцениваем объяснение того, почему обычный default допускает необработанный статус."),
]
