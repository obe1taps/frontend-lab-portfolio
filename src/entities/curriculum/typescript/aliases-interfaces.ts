import { single } from '../material'
import { exercise, section, topic } from './material'

export const lesson = topic({
  id: "aliases-interfaces", title: "Type Alias и Interface",
  description: "Дайте имена формам данных и выберите способ их расширять.",
  durationMinutes: 24, difficulty: "basic", keywords: ["type alias", "interface", "extends", "структурная типизация", "declaration merging"],
  prerequisites: [{ moduleId: 'typescript', lessonId: "function-types" }],
  objectives: ["Описать объект обоими способами.", "Объяснить структурную совместимость.", "Выбрать interface для расширяемой границы и type для объединения."],
  sections: [
    section("shape", "Модель объекта",
      "Interface объявляет форму объекта. Type alias присваивает имя любому типу, включая форму объекта, объединение или кортеж. В обоих случаях компилятор сравнивает доступные свойства. При передаче готовой переменной дополнительные поля обычно допустимы, а свежий литерал проверяется строже, чтобы найти опечатки.", [
        "Общие свойства строки выдачи", "interface Row { id: number; label: string }\ntype RowView = { id: number; label: string }\nfunction caption(row: RowView): string {\n  return row.label\n}\nconst entry = { id: 1, label: 'Курс', hidden: false }\ncaption(entry) // Совместимость по структуре.",
        "У entry есть оба обязательных поля RowView.",
        "Дополнительное hidden не мешает чтению label через интерфейс компонента.",
      ]),
    section("extension", "Расширение интерфейса",
      "Интерфейс может расширить другой через extends. Если одинаковое свойство объявлено с несовместимым типом, ошибка возникнет у объявления интерфейса. Объединять объявления интерфейса по одному имени можно в одной области объявления, если части согласованы. Делать это случайно в моделях компонентов неудобно, потому что так труднее найти полный контракт.", [
        "Кэшированная строка", "interface Entry { id: number }\ninterface CachedEntry extends Entry { cachedAt: number }\nconst entry: CachedEntry = { id: 7, cachedAt: 123 }\n// id доступен по контракту Entry.",
        "Entry содержит общий идентификатор.",
        "CachedEntry добавляет время, сохраняя первоначальный тип id.",
      ]),
    section("choice", "Когда нужен псевдоним",
      "Для состояния из нескольких вариантов нужен type, поскольку interface не объявляет объединение. Для формы props в собственном приложении допустимы оба варианта. Смотрите на выражаемую модель и локальные соглашения команды. Объявление интерфейса и псевдонима не создаёт конструктор или проверку в JavaScript.", [
        "Ключ панели", "type PanelName = 'settings' | 'activity'\ninterface PanelProps { name: PanelName; title: string }\nconst panel: PanelProps = { name: 'activity', title: 'История' }",
        "Псевдоним ограничивает поле name двумя литералами.",
        "Интерфейс объединяет это требование с обязательным заголовком.",
      ]),
  ],
  mistakes: [
    { title: "Считать одинаковые формы несовместимыми из-за разных имён", explanation: "Для обычных объектов TypeScript сравнивает структуру, включая типы обязательных свойств." },
    { title: "Пытаться переоткрыть type", explanation: "Одинаковые псевдонимы в одной области вызывают ошибку. Для намеренного объединения объявлений подходит interface." },
  ],
  cheatSheet: ["При одинаковой форме оба объявления совместимы.", "type подходит для union и tuple.", "interface extends описывает расширение объекта.", "Свежий литерал проходит проверку лишних полей."],
  questions: [
    single("union-alias", "Чем объявить тип 'day' | 'night'?", ["interface", "type", "class без полей"], 1, "Псевдоним может ссылаться на объединение литералов."),
    single("shape-compatible", "Можно ли присвоить { id: number } типу другого имени с такой же формой?", ["Да, если структура совпадает", "Нет, имена обязаны совпадать", "Только через приведение"], 0, "Обычные объекты сравниваются по структуре."),
    single("reopen", "Какое объявление может объединиться с одноимённым совместимым объявлением?", ["type", "const", "interface"], 2, "Это механизм слияния интерфейсов."),
    single("extends-conflict", "Если расширяющий интерфейс заменит number на string у обязательного поля?", ["Оба типа допустимы", "Компилятор покажет ошибку", "Останется последний тип"], 1, "Производная форма должна быть совместима с базовой."),
    single("extra-field", "Где обычная проверка лишнего поля строже?", ["При передаче свежего литерала напрямую", "При передаче уже созданной переменной", "При чтении существующего поля"], 0, "Так ловятся опечатки в объекте, написанном прямо под целевой контракт."),
  ],
  interview: [
    { question: "Как выбираете между type и interface для props?", answer: "Оба подходят для формы props. Я использую принятую в проекте форму, interface выбираю для расширяемого контракта, а type для модели из альтернативных вариантов. Пример выбора зависит от модели." },
    { question: "Почему переменная с лишним полем может подходить, а тот же литерал — нет?", answer: "У готовой переменной проверяется совместимость обязательных полей. При передаче свежего литерала действует дополнительная проверка лишних свойств, которая ловит ошибки в именах." },
  ],
  sources: [
    { label: "TypeScript Handbook · Everyday Types", url: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#differences-between-type-aliases-and-interfaces" },
    { label: "TypeScript Handbook · Declaration Merging", url: "https://www.typescriptlang.org/docs/handbook/declaration-merging.html" },
  ],
})

export const tasks = [
  exercise("ts-alias-panel-key", "Ключ панели настроек", "beginner", "Объявите PanelKey, поддерживающий только значения account и notifications, и константу initialPanel со значением account. По типу initialPanel доступно только её фактическое значение.",
    ["В PanelKey ровно два допустимых ключа.", "Начальное значение известно компилятору как литерал."], "Разделите набор разрешённых ключей и конкретное начальное значение.",
    "type PanelKey = 'account' | 'notifications'\nconst initialPanel = 'account'",
    "Псевдоним описывает допустимые варианты. Неизменяемая строковая константа выводится как литерал account, который входит в PanelKey."),
  exercise("ts-alias-selectable-row", "Выбираемая строка каталога", "basic", "Опишите BaseRow с числовым id и строковым title. SelectableRow должна сохранять эту форму и требовать selected типа boolean. Напишите visibleTitle(row), которая добавляет «Выбрано: » только к выбранному заголовку.",
    ["У selectable-строки обязательны три свойства.", "Подпись зависит от selected."], "Используйте общий контракт для формы и отдельно опишите данные выбора.",
    "interface BaseRow { id: number; title: string }\ninterface SelectableRow extends BaseRow { selected: boolean }\nfunction visibleTitle(row: SelectableRow): string {\n  return row.selected ? 'Выбрано: ' + row.title : row.title\n}",
    "Расширение даёт совместимость с BaseRow. Функция читает selected через производную форму, поэтому выбранность всегда известна."),
  exercise("ts-alias-contract-review", "Контракт для плагинов", "challenge", "Предложите тип для внутреннего состояния вкладки и форму настроек, которую библиотека сознательно позволяет дополнять. Объясните, где это создаёт риск для потребителей типов.",
    ["Можно различить состояния с разными данными.", "Объяснено, какие объявления могут сливаться и где контролировать конфликт."], "Посмотрите отдельно на закрытый набор значений и явно расширяемую форму.",
    "type TabState = { kind: 'closed' } | { kind: 'open'; tabId: number }\ninterface PluginSettings { title: string }\ninterface PluginSettings { icon?: string }",
    "Клиент сужает TabState по kind. Слияние интерфейса расширяет форму и влияет на все места его использования, поэтому новые поля лучше вводить необязательными, если контракт должен остаться совместимым. Оцениваем выбор и обоснование вручную."),
]
