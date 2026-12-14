import { single } from '../material'
import { exercise, section, topic } from './material'

export const lesson = topic({
  id: "assertions-satisfies", title: "Type Assertions, non-null и satisfies",
  description: "Отличайте обещание компилятору, проверку совместимости и проверку значения в рантайме.",
  durationMinutes: 28, difficulty: "challenge", keywords: ["type assertion", "non-null assertion", "satisfies", "as", "!", "validation"],
  prerequisites: [{ moduleId: 'typescript', lessonId: "utility-type-operations" }],
  objectives: ["Объяснить, чего не делает приведение.", "Ограничить применение non-null локальными инвариантами.", "Проверять конфигурацию с сохранением точной формы."],
  sections: [
    section("assertion", "Приведение не преобразует данные",
      "`value as Product` предлагает компилятору считать значение Product, если типы достаточно пересекаются. Оно не добавляет полей и не вызывает проверку JSON. Приведение через unknown может обойти ограничение, но повышает риск ошибки во время выполнения. Используйте приведение, когда подтверждён локальный факт за пределами вывода, и документируйте где он обеспечен.", [
        "Проверка идентификатора на границе", "function toId(raw: unknown): number | undefined {\n  if (typeof raw !== 'number' || !Number.isInteger(raw)) return undefined\n  return raw // Число подтверждено и проверено в рантайме.\n}",
        "Сравнение typeof сначала открывает числовой тип.",
        "Рантайм-проверка целого показывает, откуда взялась гарантия.",
      ]),
    section("nonnull", "Гарантия отсутствия null и undefined",
      "Постфиксное ! убирает null и undefined только из статического типа. Если querySelector не нашёл кнопку, выражение button!.focus() всё равно упадёт. Если отсутствие ожидаемо, используйте ветку или ?. Если оно означает нарушение контракта, проверьте его и выдайте диагностическую ошибку в месте возникновения.", [
        "Локальная гарантия для настройки", "function requiredLabel(raw: string | undefined): string {\n  if (raw === undefined) throw new Error('Для панели нужен заголовок')\n  return raw\n}",
        "Проверка даёт понятную ошибку вместо ошибки доступа к свойству.",
        "До return доходит только строка, поэтому ! не требуется.",
      ]),
    section("satisfies-check", "Проверить контракт и сохранить уточнённый тип",
      "Аннотация переменной задаёт объявленный тип. Оператор satisfies проверяет совместимость выражения с договором и сохраняет результирующий тип самого выражения, включая информацию, которую мог дать контекстный вывод. Это помогает выявлять опечатки в конфигурациях без потери точного типа отдельных значений. Для фиксированных литералов его можно сочетать с as const.", [
        "Конфигурация виджетов без потери ключей", "type Widget = { enabled: boolean; title: string }\nconst widgets = {\n  recap: { enabled: true, title: 'Повторение' },\n  catalog: { enabled: false, title: 'Программа' },\n} as const satisfies Record<string, Widget>\ntype WidgetKey = keyof typeof widgets // 'recap' | 'catalog'",
        "Record проверяет форму каждого значения конфигурации.",
        "as const фиксирует литералы, satisfies сохраняет ключи и проверяет контракт.",
      ]),
    {
      id: 'check-satisfies',
      title: 'Проверка полноты конфигурации',
      blocks: [{
        kind: 'type-example',
        title: 'Сравнить полную таблицу и таблицу без статуса',
        variants: [
          { label: 'Все ключи на месте', code: "type State = 'loading' | 'ready'\nconst labels = { loading: 'Загрузка', ready: 'Готово' } satisfies Record<State, string>",
            explanation: 'Есть строковая подпись для каждого члена State.', passes: true },
          { label: 'Не хватает ready', code: "type State = 'loading' | 'ready'\nconst labels = { loading: 'Загрузка' } satisfies Record<State, string>",
            explanation: 'Record требует поле ready. Компилятор находит пропущенную подпись до запуска интерфейса.', passes: false },
        ],
      }],
    },
  ],
  mistakes: [
    { title: "Использовать `as` вместо преобразования", explanation: "Запись '5' as unknown as number не меняет строку. Для преобразования используйте Number и проверку результата." },
    { title: "Заменять любую ошибку null через !", explanation: "Возьмите в расчёт отсутствующую запись или проверьте инвариант перед обращением." },
  ],
  cheatSheet: ["as не меняет значение.", "Постфиксное ! влияет только на тип.", "satisfies проверяет совместимость выражения.", "Рантайм-данные нужно проверить отдельно."],
  questions: [
    single("assertion-cast", "Что представляет '5' as unknown as number в рантайме?", ["Число 5", "Строку '5'", "undefined"], 1, "Обе операции приведения стираются."),
    single("non-null-effect", "Что произойдёт при чтении `.title` у null через !?", ["Свойство вернёт undefined", "TypeScript добавит проверку", "В JavaScript будет ошибка"], 2, "! ничего не меняет в исполняемом коде."),
    single("satisfies-purpose", "Что делает satisfies?", ["Проверяет совместимость, сохраняя выведенный тип выражения", "Приводит JSON к объекту", "Создаёт экземпляр интерфейса"], 0, "Оператор даёт статическую проверку без замены типа выражения на целевой."),
    single("satisfies-exact", "Зачем совмещать as const и satisfies в конфигурации?", ["Чтобы проверить серверный ответ", "Чтобы сохранить литералы и проверить форму", "Чтобы вызвать Object.freeze"], 1, "Const-приведение сохраняет точные варианты, satisfies проверяет совместимость."),
    single("non-null-choice", "Что лучше для ожидаемого отсутствия узла DOM?", ["Сразу вызвать element!.focus()", "Привести к HTMLElement", "Проверить null и обработать отсутствие"], 2, "Проверка работает в рантайме, где узла действительно может не быть."),
  ],
  interview: [
    { question: "Когда non-null assertion допустим?", answer: "Когда есть понятный, проверенный инвариант, который невозможно выразить в этом месте для компилятора. Если отсутствие возможно, нужна ветка обработки, а при нарушении инварианта полезнее объясняющая проверка." },
    { question: "Чем satisfies отличается от аннотации переменной?", answer: "Аннотация задаёт тип переменной. satisfies проверяет совместимость с договором и сохраняет результирующий тип самого выражения. Например, у таблицы сохраняются конкретные имена ключей." },
  ],
  sources: [
    { label: "TypeScript Handbook · Type Assertions", url: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-assertions" },
    { label: "TypeScript 4.9 · satisfies", url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator" },
  ],
})

export const tasks = [
  exercise("ts-assertion-widget-config", "Точная конфигурация панели", "basic", "Опишите WidgetConfig с boolean enabled и scope 'guest' | 'member'. Создайте widgets с ключами recap и sync. Для recap используйте enabled true, scope 'guest', для sync — false и 'member'. Проверьте конфигурацию оператором satisfies и сохраните литеральные значения.",
    ["Конфигурация гарантированно совместима с WidgetConfig.", "Компилятор знает точные ключи и значения обоих элементов."], "Можно разделить задачу сохранения литералов и задачу проверки контракта.",
    "type WidgetConfig = { enabled: boolean; scope: 'guest' | 'member' }\nconst widgets = {\n  recap: { enabled: true, scope: 'guest' },\n  sync: { enabled: false, scope: 'member' },\n} as const satisfies Record<string, WidgetConfig>",
    "Const-приведение сохраняет литералы, а satisfies проверяет общий договор для каждого виджета. В рантайме остаётся обычный объект."),
  exercise("ts-assertion-safe-title", "Безопасная подпись из JSON-данных", "challenge", "readTitle(input) принимает unknown и возвращает строковый title объекта или «Без названия», если подходящего поля нет. Пустая строка допускается. Обойдитесь без утверждений типа.",
    ["null, примитивы и неверный тип title не вызывают ошибок.", "Пустой title возвращается как есть."], "Сужайте вход до объекта, затем проверяйте поле.",
    "function readTitle(input: unknown): string {\n  if (typeof input !== 'object' || input === null || !('title' in input)) return 'Без названия'\n  return typeof input.title === 'string' ? input.title : 'Без названия'\n}",
    "Ранний выход разрешает безопасное чтение. Вторая проверка отличает отсутствие корректного поля от разрешённой пустой строки."),
  exercise("ts-assertion-invariant-review", "Кнопка может отсутствовать", "challenge", "В обработчике настройки написано button!.focus(). Предложите два варианта: кнопка опциональна и обязательная кнопка пропала из разметки. Объясните различие в диагностике.",
    ["Учтены и ожидаемое отсутствие, и нарушение инварианта.", "Сообщение об ошибке указывает, какой элемент отсутствует."], "Один вариант может тихо прекратить действие, другому нужна ошибка в месте проверки.",
    "function tryFocus(button: HTMLButtonElement | null): void {\n  button?.focus()\n}\nfunction focusRequired(button: HTMLButtonElement | null): void {\n  if (!button) throw new Error('Кнопка подтверждения отсутствует')\n  button.focus()\n}",
    "В первом случае отсутствие ожидаемо. Во втором ошибка диагностирует разметку до вызова focus. Ручная оценка проверяет, как выбрано поведение для контекста интерфейса."),
]
