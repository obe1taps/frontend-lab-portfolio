import { single } from '../material'
import { exercise, section, topic } from './material'

export const lesson = topic({
  id: "optional-readonly", title: "Optional и Readonly свойства",
  description: "Различайте отсутствующие, пустые и неизменяемые поля в модели интерфейса.",
  durationMinutes: 23, difficulty: "basic", keywords: ["optional", "readonly", "undefined", "nullish", "структурные типы"],
  prerequisites: [{ moduleId: 'typescript', lessonId: "literal-const-types" }],
  objectives: ["Отличать свойство с ? от обязательного поля с undefined.", "Подставлять значения без потери 0 и пустой строки.", "Определять, какой уровень объекта защищён readonly."],
  sections: [
    section("optional-field", "Отсутствующее свойство",
      "Запись caption?: string разрешает вообще не передать свойство. У caption: string | undefined ключ обязателен, даже если его значение отсутствует. При чтении optional-поля TypeScript учитывает undefined. Отдельная настройка exactOptionalPropertyTypes делает явное присваивание undefined optional-полю строже, но не отменяет проверку чтения.", [
        "Настройки подписи карточки", "type CardSettings = { caption?: string }\nfunction caption(settings: CardSettings): string {\n  // Пустая строка может намеренно скрывать подпись.\n  return settings.caption ?? 'Без подписи'\n}\ncaption({})",
        "Объект без caption соответствует типу.",
        "Доступ по точке не меняет значение, а ?? заменяет только отсутствие.",
      ]),
    section("readonly-owner", "Данные владельца и данные читателя",
      "readonly у свойства запрещает заменить его через данный тип. Он действует поверхностно: readonly tags: string[] защищает ссылку tags, но оставляет push. Для запрета на изменение списка через эту ссылку нужен readonly string[]. Сами значения в других местах могут оставаться изменяемыми.", [
        "Снимок тегов", "type Snapshot = { readonly tags: readonly string[] }\nfunction renderTags(snapshot: Snapshot): string {\n  return snapshot.tags.join(', ')\n}\nconst visible = renderTags({ tags: ['Урок', 'CSS'] })",
        "Первое readonly относится к полю tags.",
        "Второе readonly действует на операции с массивом через snapshot.",
      ]),
    section("updates", "Новый объект вместо мутации",
      "Чтобы обновить только видимые настройки компонента, соберите новое значение через spread. Порядок важен: свойства справа переопределяют свойства слева. Если тип результата остаётся readonly, вызывающий код не сможет присваивать поле через него, хотя физически новый объект не заморожен.", [
        "Добавление метки без записи во вход", "type Ticket = { readonly id: number; label?: string }\nfunction rename(ticket: Ticket, label: string): Ticket {\n  return { ...ticket, label } // Создаётся новый объект.\n}",
        "Исходный id переносится вместе с остальными полями.",
        "Новая метка записывается после spread, поэтому заменяет прежнюю.",
      ]),
  ],
  mistakes: [
    { title: "Подставлять || для всех отсутствующих значений", explanation: "Оператор заменяет также 0, false и пустую строку. Если они допустимы, используйте ??. " },
    { title: "Считать readonly рекурсивным", explanation: "Поля вложенного объекта доступны для изменения, пока их собственный тип этого не запрещает." },
  ],
  cheatSheet: ["? позволяет опустить ключ.", "Чтение optional даёт возможный undefined.", "?? сохраняет корректные falsy-значения.", "readonly действует в типах и на выбранном уровне."],
  questions: [
    single("optional-key", "Какой тип допускает пустой объект?", ["{ title?: string }", "{ title: string | undefined }", "{ readonly title: string }"], 0, "Только ? разрешает пропустить сам ключ."),
    single("optional-reading", "Что получаем при чтении size?: number со strict?", ["number", "number | undefined", "number | null"], 1, "Свойство может отсутствовать."),
    single("optional-zero", "Как сохранить 0 как допустимое значение?", ["size || 12", "size ? size : 12", "size ?? 12"], 2, "Nullish-подстановка сохраняет любое число."),
    single("readonly-array", "Как защитить ссылку и операции push через неё?", ["readonly tags: readonly string[]", "readonly tags: string[]", "tags?: string[]"], 0, "Нужна защита и свойства, и типа массива."),
    single("readonly-spread", "Какой label сохранится в { ...old, label: 'новая' }?", ["Из old", "Новая", "TypeScript запрещает запись"], 1, "Последнее одноимённое поле задаёт результат."),
  ],
  interview: [
    { question: "Чем title?: string отличается от title: string | undefined?", answer: "Первая запись разрешает не передать ключ, вторая требует сам ключ. При чтении обе дают возможный undefined. Точность записи undefined в optional-поле зависит от exactOptionalPropertyTypes." },
    { question: "Делает ли readonly защиту глубокой?", answer: "Нет. readonly у поля ограничивает присваивание этого поля через указанный тип. Например, для массива отдельно указывают readonly string[], а для вложенного объекта отдельно описывают свойства." },
  ],
  sources: [
    { label: "TypeScript Handbook · Object Types", url: "https://www.typescriptlang.org/docs/handbook/2/objects.html#property-modifiers" },
    { label: "TypeScript TSConfig · exactOptionalPropertyTypes", url: "https://www.typescriptlang.org/tsconfig/#exactOptionalPropertyTypes" },
  ],
})

export const tasks = [
  exercise("ts-optional-page-limit", "Лимит выдачи по умолчанию", "beginner", "Требуется тип Query с необязательным числовым limit и обязательным строковым term. pageLimit(query) подставляет 20 при отсутствии limit. Ноль оставьте без изменений.",
    ["Параметр допускает запрос без limit.", "Значение 0 возвращается буквально."], "Заменяйте отсутствие поля, а не все значения, которые преобразуются в false.",
    "type Query = { term: string; limit?: number }\nfunction pageLimit(query: Query): number {\n  return query.limit ?? 20\n}",
    "Запрос всегда имеет term. Поскольку значение 0 разрешено, ветка по истинности не подходит, а ?? сохраняет нулевой лимит."),
  exercise("ts-readonly-tags-summary", "Список тегов только для чтения", "basic", "Опишите TagView с readonly-полем tags, которое содержит readonly-массив строк. tagSummary(view) соединяет теги через « · », а пустой список даёт «Без тегов».",
    ["Через TagView нельзя заменить tags или добавить в него элемент.", "Проверка пустоты относится к списку, а не к тексту тегов."], "Посмотрите на length до join, чтобы сохранить разрешённую пустую строку в непустом списке.",
    "type TagView = { readonly tags: readonly string[] }\nfunction tagSummary(view: TagView): string {\n  return view.tags.length ? view.tags.join(' · ') : 'Без тегов'\n}",
    "Два readonly ограничивают разные операции. Ветвление проверяет количество тегов и не смешивает список с одним пустым элементом с пустым списком."),
  exercise("ts-optional-patch-review", "Снять или оставить подзаголовок", "challenge", "Спроектируйте payload обновления карточки, в котором отсутствие поля subtitle означает «оставить», null означает «убрать», а пустая строка является новым значением. Объясните, что отправится в JSON.",
    ["Описаны три различных действия.", "Учитывается, как JSON.stringify обрабатывает undefined и null."], "Договоритесь о смысле поля между клиентом и сервером до выбора проверки.",
    "type CardPatch = { subtitle?: string | null }\nconst unchanged: CardPatch = {}\nconst removed: CardPatch = { subtitle: null }\nconst replaced: CardPatch = { subtitle: '' }",
    "В JSON отсутствие ключа и пропущенный undefined дают отсутствие поля, null и пустая строка передаются явно. Проверка вручную нужна для проверки семантики API и аргументации."),
]
