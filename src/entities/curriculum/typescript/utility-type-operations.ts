import { single } from '../material'
import { exercise, section, topic } from './material'

export const lesson = topic({
  id: "utility-type-operations", title: "Utility Types для моделей интерфейса",
  description: "Собирайте патчи, публичные модели и словари из исходных типов.",
  durationMinutes: 27, difficulty: "challenge", keywords: ["Partial", "Required", "Pick", "Omit", "Record", "Readonly", "mapped types"],
  prerequisites: [{ moduleId: 'typescript', lessonId: "type-queries" }],
  objectives: ["Выбрать нужные поля и степень обязательности.", "Описать исчерпывающий словарь по ключам.", "Отделить изменение типа от преобразования объекта."],
  sections: [
    section("projection", "Выбор и исключение свойств",
      "Pick<T, K> сохраняет перечисленные поля T с их модификаторами. Omit<T, K> удаляет их из объявленной формы. Если модель содержит приватные данные, смены типа недостаточно: создайте объект только с нужными полями. Pick для публичного результата делает список разрешённых полей явным и устойчивым к появлению нового приватного поля.", [
        "Публичная запись карточки", "type Internal = { id: number; title: string; debug: string }\ntype PublicCard = Pick<Internal, 'id' | 'title'>\nfunction publish({ id, title }: Internal): PublicCard {\n  // Возвращаем новый объект только с разрешёнными полями.\n  return { id, title }\n}",
        "Pick выражает целевую форму.",
        "Деструктуризация и литерал реально исключают debug из результата.",
      ]),
    section("patch", "Обязательность и доступ на запись",
      "Partial<T> делает поля верхнего уровня необязательными, Required<T> требует их присутствия, а Readonly<T> запрещает изменение через данный тип. Для патча полезно сперва выбрать разрешённые поля, чтобы случайно не сделать редактируемым id. Все эти утилиты поверхностны: вложенные поля сохраняют собственный тип.", [
        "Форма и нормализованное значение", "type Options = { density?: 'compact' | 'normal'; page?: number }\nfunction defaults(input: Options): Readonly<Required<Options>> {\n  return { density: input.density ?? 'normal', page: input.page ?? 1 }\n}",
        "?? задаёт обязательные значения для пропущенных полей.",
        "Readonly описывает использование результата. Он не замораживает объект.",
      ]),
    section("record", "Исчерпывающая таблица",
      "Record<K, V> требует значение V для каждого ключа из K. Подходит для переводов, значков и подписей статусов. Если K — конечный union, удаление одной строки из таблицы вызывает диагностику. Для частичной таблицы можно применить Partial<Record<K, V>> и обработать возможное отсутствие.", [
        "Подписи состояний запроса", "type State = 'pending' | 'ready' | 'failed'\nconst label: Readonly<Record<State, string>> = {\n  pending: 'Загрузка',\n  ready: 'Готово',\n  failed: 'Ошибка',\n}\nconst current = label.ready",
        "Компилятор проверяет наличие всех трёх подписей.",
        "Readonly не позволяет поменять подпись через объявленный тип.",
      ]),
  ],
  mistakes: [
    { title: "Ожидать, что Omit удалит поле в рантайме", explanation: "TypeScript проверяет объявленную форму, а JavaScript-значение нужно преобразовать отдельно." },
    { title: "Применять Partial ко всей сущности для патча", explanation: "Тогда объект патча может содержать id или системные поля. Выберите допустимый набор сначала." },
  ],
  cheatSheet: ["Pick оставляет поля, Omit исключает.", "Partial ослабляет обязательность, Required усиливает.", "Record моделирует таблицу по ключам.", "Readonly ограничивает запись на верхнем уровне."],
  questions: [
    single("utility-pick", "Как оставить только id и title из Data?", ["Omit<Data, 'id' | 'title'>", "Pick<Data, 'id' | 'title'>", "Required<Data>"], 1, "Pick выбирает перечисленные ключи."),
    single("utility-patch", "Как разрешить необязательное обновление только title?", ["Partial<Data>", "Required<Pick<Data, 'title'>>", "Partial<Pick<Data, 'title'>>"], 2, "Сначала выбирается редактируемое поле, затем становится необязательным."),
    single("utility-required", "Что делает Required<T>?", ["Требует свойства верхнего уровня", "Замораживает значение", "Удаляет возможный null"], 0, "Модификатор ? снимается с полей. Он не заменяет runtime-валидацию."),
    single("utility-record", "Что произойдёт при отсутствии ключа ready в Record<'ready' | 'pending', string>?", ["Подставится пустая строка", "Диагностика типов", "Подставится undefined"], 1, "Конечный набор ключей требует значение для каждого."),
    single("utility-omit-runtime", "Как действительно исключить поле перед сериализацией?", ["Присвоить значение переменной типа Omit", "Применить Readonly", "Создать новый объект из разрешённых полей"], 2, "В JSON попадают фактические данные объекта, а не его TypeScript-тип."),
  ],
  interview: [
    { question: "Как типизировать PATCH, если часть полей никогда не должна редактироваться?", answer: "Сначала выбираю допустимые поля через Pick, затем добавляю необязательность через Partial. Смысл пропуска, null и пустого значения согласовываю с API и реализую отдельно." },
    { question: "Почему Omit не защищает от передачи скрытого поля?", answer: "Это преобразование типа, а исходный JavaScript-объект остаётся прежним. Для публикации строю новый объект по разрешённому списку и проверяю сериализацию." },
  ],
  sources: [
    { label: "TypeScript Handbook · Utility Types", url: "https://www.typescriptlang.org/docs/handbook/utility-types.html" },
  ],
})

export const tasks = [
  exercise("ts-utility-public-tile", "Публичная карточка без служебного поля", "basic", "Тип Tile хранит идентификатор id: number, title: string и internalNote: string. Выведите PublicTile с id и title. exposeTile(tile) должна вернуть новый объект только с публичными свойствами.",
    ["У выходного значения нет internalNote в рантайме.", "На уровне типа остаются оба публичных поля."], "Понадобятся и описание типа, и создание нового объекта.",
    "type Tile = { id: number; title: string; internalNote: string }\ntype PublicTile = Pick<Tile, 'id' | 'title'>\nfunction exposeTile(tile: Tile): PublicTile {\n  return { id: tile.id, title: tile.title }\n}",
    "Pick ограничивает форму в TypeScript. Новый литерал реально отбрасывает internalNote перед использованием результата."),
  exercise("ts-utility-status-labels", "Словарь подписей для загрузки", "basic", "Опишите LoadStatus как pending | done | failed. Создайте labels с обязательными строковыми значениями для всех статусов и без возможности записи через его тип. Подписи: «Загрузка», «Готово», «Ошибка».",
    ["Нельзя убрать ключ или изменить подпись через labels.", "Значения точно соответствуют статусам."], "Соберите словарь по конечному набору ключей и ограничьте операции записи.",
    "type LoadStatus = 'pending' | 'done' | 'failed'\nconst labels: Readonly<Record<LoadStatus, string>> = {\n  pending: 'Загрузка', done: 'Готово', failed: 'Ошибка',\n}",
    "Record обеспечивает полноту списка. Readonly закрывает присваивание полей через объявленный тип."),
  exercise("ts-utility-nested-review", "Поверхностный или вложенный патч", "challenge", "Для формы с настройкой appearance: { theme, density } предложите патч, который может менять только density внутри appearance. Сравните с Partial всей формы и объясните, как сохранить theme при объединении.",
    ["Нельзя изменить theme через новый контракт.", "При построении обновлённого объекта сохраняется обязательный theme."], "Сделайте допустимым пропуск самого раздела и допустимого вложенного поля независимо.",
    "type Appearance = { theme: 'light' | 'dark'; density: number }\ntype Patch = { appearance?: Partial<Pick<Appearance, 'density'>> }\nfunction apply(appearance: Appearance, patch: Patch): Appearance {\n  return { ...appearance, density: patch.appearance?.density ?? appearance.density }\n}",
    "Partial верхнего уровня не меняет тип вложенной записи. В новом контракте изменяется только density, а theme переносится из исходного объекта. Разбор стратегии объединения проверяется вручную."),
]
