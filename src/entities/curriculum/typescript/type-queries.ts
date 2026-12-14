import { single } from '../material'
import { exercise, section, topic } from './material'

export const lesson = topic({
  id: "type-queries", title: "keyof, typeof и Indexed Access Types",
  description: "Выводите типы ключей и значений из источника, который уже используется в коде.",
  durationMinutes: 27, difficulty: "challenge", keywords: ["keyof", "typeof", "indexed access", "key", "typeof array"],
  prerequisites: [{ moduleId: 'typescript', lessonId: "generic-constraints" }],
  objectives: ["Различать typeof в JavaScript и в позиции типа.", "Получать типы свойств и элементов без копирования.", "Сохранять связь между ключом и возвращаемым значением."],
  sections: [
    section("type-query", "Два значения typeof",
      "В JavaScript typeof value вычисляет строковую категорию, например 'object'. В позиции типа TypeScript typeof value читает статический тип объявленной переменной. Вместе с keyof это позволяет получить ключи объекта без отдельного списка. Ключи типа могут быть строками, числами или symbol, поэтому keyof не равен Object.keys.", [
        "Имена полей фильтра", "const filters = { sort: 'popular', page: 1, pinned: false }\ntype Filters = typeof filters\ntype FilterKey = keyof Filters\nfunction resetField(key: FilterKey): void {\n  console.log(key)\n}\nresetField('page')",
        "typeof filters переносит форму конфигурации в позицию типа.",
        "keyof оставляет три ключа. Вызов принимает один из них.",
      ]),
    section("indexed-value", "Чтение типа по индексу",
      "T['id'] извлекает тип поля. Если индекс сам является объединением ключей, результат становится объединением типов этих полей. У массива T[number] полезен для получения типа элемента, например при получении элементов списка из схемы ответа.", [
        "Один элемент выдачи", "type SearchResponse = { results: { id: number; title: string }[]; total: number }\ntype Result = SearchResponse['results'][number]\nconst first: Result = { id: 8, title: 'Grid' }",
        "Первое индексирование берёт весь тип массива results.",
        "Второе индексирование извлекает форму одной записи.",
      ]),
    section("dependent-access", "Сигнатура для связанного чтения",
      "Если параметр key описать просто как keyof T, выражение в коде остаётся безопасным, но результатом будет объединение типов всех свойств. Выделите K, чтобы вывод зависел от фактического аргумента. Данные из адресной строки сначала проверяйте во время выполнения, потому что keyof не преобразует строку в безопасный ключ.", [
        "Значение поля формы", "function read<T, K extends keyof T>(model: T, key: K): T[K] {\n  return model[key]\n}\nconst done = read({ title: 'Модуль', complete: false }, 'complete')",
        "Параметр K выводится как 'complete'.",
        "Возвращаемый тип берётся по этому ключу и остаётся boolean.",
      ]),
  ],
  mistakes: [
    { title: "Применять keyof к значению без typeof", explanation: "keyof ожидает тип. Для переменной сначала напишите typeof переменной." },
    { title: "Использовать T[keyof T], когда нужен тип конкретного поля", explanation: "Это объединение всех типов. Для точного результата вынесите ключ в отдельный параметр типа." },
  ],
  cheatSheet: ["typeof value в типе считывает статический тип.", "keyof T даёт ключи.", "T[K] даёт тип значения ключа.", "ArrayType[number] даёт элемент."],
  questions: [
    single("type-query-form", "Как получить статический тип переменной settings?", ["keyof settings", "typeof settings в позиции типа", "Object.keys(settings)"], 1, "Type query берёт уже выведенный тип переменной."),
    single("type-keyof", "Что даёт keyof { theme: string; zoom: number }?", ["string | number", "{ theme: string }", "'theme' | 'zoom'"], 2, "keyof собирает имена полей."),
    single("type-indexed", "Что даёт Config['zoom'], если zoom имеет тип number?", ["number", "'zoom'", "Config"], 0, "Индексированием получаем тип свойства."),
    single("type-element", "Как получить тип элемента из Array<{ id: number }>?", ["Array['id']", "Array<{ id: number }>[number]", "keyof Array<number>"], 1, "Индекс number обозначает тип доступного элемента массива."),
    single("type-external-key", "Гарантирует ли keyof, что строка из URL — допустимый ключ?", ["Да, при strict", "Да, при typeof", "Нет, её проверяют в рантайме"], 2, "keyof работает только на уровне типов."),
  ],
  interview: [
    { question: "Чем typeof в TypeScript при объявлении типа отличается от typeof во время выполнения?", answer: "В объявлении типа typeof извлекает статическую форму переменной. В исполняемом выражении typeof возвращает строковую категорию JavaScript, например 'object'. Эти два результата применяются в разных контекстах." },
    { question: "Почему `Object.keys(object)` нельзя всегда считать `(keyof T)[]`?", answer: "Из-за структурной совместимости в runtime объект может содержать дополнительные поля. Object.keys даёт только собственные перечисляемые строковые ключи, в том числе строковые представления числовых. keyof относится к объявленному типу." },
  ],
  sources: [
    { label: "TypeScript Handbook · Typeof Type Operator", url: "https://www.typescriptlang.org/docs/handbook/2/typeof-types.html" },
    { label: "TypeScript Handbook · Indexed Access Types", url: "https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html" },
  ],
})

export const tasks = [
  exercise("ts-query-settings-value", "Точное чтение значения настройки", "basic", "Напишите readSetting(settings, key). Функция принимает объект и любой его существующий ключ. Возвращаемый тип должен совпадать с типом именно выбранного свойства.",
    ["Несуществующий ключ отклоняется.", "Число, boolean и объект сохраняют свои конкретные типы."], "Ключ заслуживает отдельного параметра типа, связанного с объектом.",
    "function readSetting<T extends object, K extends keyof T>(settings: T, key: K): T[K] {\n  return settings[key]\n}",
    "Ограничение ключа гарантирует доступ. Возвращаемый T[K] сохраняет тип поля для конкретного K."),
  exercise("ts-query-response-row", "Тип строки из схемы ответа", "basic", "Объявите ApiResponse с обязательными rows и total. rows хранит объекты с id: number и status 'ready' или 'hidden'. Выведите ApiRow из типа rows, а RowStatus — из ApiRow.",
    ["Идентификатор числовой, статусы ограничены.", "Тип ApiRow соответствует ровно элементу rows."], "На каждом шаге снимайте по одному уровню: массив, элемент, поле.",
    "type ApiResponse = { rows: { id: number; status: 'ready' | 'hidden' }[]; total: number }\ntype ApiRow = ApiResponse['rows'][number]\ntype RowStatus = ApiRow['status']",
    "Изменение статуса непосредственно в схеме обновляет оба производных типа. Три объявления показывают путь к данным."),
  exercise("ts-query-dynamic-review", "Столбец таблицы из адреса", "challenge", "Опишите, как использовать пользовательский параметр URL для выбора столбца объектов со свойствами title и count. Покажите проверку, после которой доступ к объекту безопасен, и объясните случай неизвестного имени.",
    ["Строка или null проверяется до индексирования.", "Для неизвестного столбца есть осмысленный результат."], "Список известных ключей можно выразить сравнением строк для двух полей.",
    "const row = { title: 'Курс', count: 6 }\nfunction readColumn(value: string | null) {\n  if (value === 'title' || value === 'count') return row[value]\n  return null\n}",
    "Сравнение с литералами проверяет запрос в рантайме. После него у value только допустимые ключи, а неизвестное имя даёт null. Открытое объяснение оценивается вручную."),
]
