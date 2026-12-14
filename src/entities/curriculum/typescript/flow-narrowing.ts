import { single } from '../material'
import { exercise, section, topic } from './material'

export const lesson = topic({
  id: "flow-narrowing", title: "Сужение типов по ходу выполнения",
  description: "Следите за типом в каждом пути выполнения и сохраняйте корректные нулевые значения.",
  durationMinutes: 26, difficulty: "basic", keywords: ["narrowing", "control flow", "typeof", "in", "discriminant"],
  prerequisites: [{ moduleId: 'typescript', lessonId: "special-types" }],
  objectives: ["Прослеживать тип в каждой ветке.", "Отличать проверки равенства, наличия поля и истинности.", "Пользоваться ранним выходом из функции."],
  sections: [
    section("control-flow", "Тип зависит от того, как дошли до строки",
      "Компилятор отслеживает проверки JavaScript и использует их в местах, куда попадает управление. После раннего return исключённый вариант не участвует в оставшемся коде. Если суженную переменную переназначить, вывод снова зависит от записанного значения. Это удобно в функциях форматирования и обработчиках ввода.", [
        "Нормализация поля поиска", "function searchTerm(input: string | number | null): string {\n  if (input === null) return ''\n  // Здесь число или строка.\n  if (typeof input === 'number') return input.toString()\n  return input.trim()\n}",
        "Ранний выход убирает null.",
        "Проверка typeof делит оставшиеся варианты, поэтому trim вызывается только у строки.",
      ]),
    section("presence", "Наличие поля и дискриминант",
      "Оператор in проверяет ключ объекта, в том числе унаследованный. Для примитивов и null сначала исключите их как неверное основание. У union с optional-свойством вариант может остаться возможным в обеих ветках. При моделировании своих данных часто проще различать варианты по обязательному литеральному полю.", [
        "Панель ошибки или результата", "type Search = { kind: 'result'; titles: string[] } | { kind: 'error'; reason: string }\nfunction description(model: Search): string {\n  if (model.kind === 'error') return model.reason\n  return 'Найдено: ' + model.titles.length\n}",
        "Сравнение kind сохраняет связь статуса с данными.",
        "Пустой массив остаётся корректным результатом.",
      ]),
    section("truthiness", "Проверка значения и проверка наличия",
      "Проверка if (value) исключает 0, пустую строку, false, NaN, null и undefined. Ноль часто несёт смысл: найдено ноль результатов, выбран первый индекс, снят лимит. Если нас интересует отсутствие, сравните с null или undefined, либо используйте ?? для безопасной подстановки.", [
        "Индекс активного пункта", "function selectedIndex(index: number | null): string {\n  return index === null ? 'Нет выбора' : 'Выбран ' + index\n}\nselectedIndex(0) // Первый пункт всё ещё выбран.",
        "Проверка исключает только вариант null.",
        "Тип number в другой ветке включает 0.",
      ]),
  ],
  mistakes: [
    { title: "Применять in к null", explanation: "Оператор требует объект справа. Для unknown сначала проверьте тип и исключите null." },
    { title: "Использовать проверку истинности для индекса", explanation: "Так индекс 0 ошибочно превращается в «нет выбора»." },
  ],
  cheatSheet: ["typeof подходит для примитивов.", "in проверяет наличие ключа на объекте.", "Сравнение дискриминанта выделяет вариант.", "Ранний return сужает оставшийся код."],
  questions: [
    single("after-return", "После if (x === null) return для x: string | null какой остаётся тип?", ["unknown", "string", "string | null"], 1, "В оставшийся код ветка null не попадает."),
    single("truth-zero", "Как проверить отсутствие индекса типа number | null?", ["!index", "Boolean(index)", "index === null"], 2, "Индекс 0 является значением и должен сохраниться."),
    single("in-branch", "Может ли вариант с optional-полем сохраниться в обеих ветках in?", ["Да", "Нет", "Только без strict"], 0, "Поле разрешено, но может отсутствовать."),
    single("typeof-null", "Чему равен typeof null в JavaScript?", ["'null'", "'object'", "'undefined'"], 1, "Перед объектными проверками отдельно исключайте null."),
    single("reassign", "Что происходит с выводом типа после присваивания другой допустимой формы?", ["Остаётся исходное сужение", "Переменная становится never", "Компилятор учитывает присвоенный тип"], 2, "Control flow анализирует записи, а не только условия."),
  ],
  interview: [
    { question: "Пример, где truthiness портит сужение?", answer: "Если выбранный индекс имеет тип number | null, проверка if (!index) ошибочно убирает 0. Сравнение index === null отделяет только отсутствие выбора." },
    { question: "Что даёт ранний return с точки зрения TypeScript?", answer: "Он завершает один путь управления. После возврата компилятор может исключить варианты, для которых эта ветка была обязательной. Это видно, например, после проверки входа на null." },
  ],
  sources: [
    { label: "TypeScript Handbook · Narrowing", url: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html" },
  ],
})

export const tasks = [
  exercise("ts-flow-format-coupon", "Нормализация кода купона", "basic", "couponCode(input) принимает string | number | null. Строку обрежьте по краям и переведите в верхний регистр, число представьте строкой, null верните без изменений.",
    ["Результат содержит string или null.", "Пустой текст и число 0 сохраняют смысл."], "Начните с варианта, у которого вообще нет строковых или числовых методов.",
    "function couponCode(input: string | number | null): string | null {\n  if (input === null) return null\n  return typeof input === 'number' ? input.toString() : input.trim().toUpperCase()\n}",
    "Ранний выход убирает null. Затем typeof даёт каждой ветке только подходящие операции."),
  exercise("ts-flow-list-count", "Счётчик результатов поиска", "basic", "Опишите SearchState как { kind: 'ready', items: string[] } или { kind: 'pending', progress: number }. resultCount(state) возвращает размер списка для ready, а для pending возвращает null.",
    ["Пустой результат ready даёт 0.", "Число progress не подменяет количество элементов."], "Свяжите нужное поле с вариантом, проверив его литеральный статус.",
    "type SearchState = { kind: 'ready'; items: string[] } | { kind: 'pending'; progress: number }\nfunction resultCount(state: SearchState): number | null {\n  return state.kind === 'ready' ? state.items.length : null\n}",
    "После проверки kind items доступно в ready. Состояние pending ещё не содержит результата, поэтому возвращаем null."),
  exercise("ts-flow-optional-review", "Что проверяет in у двух форм", "challenge", "Сравните { caption?: string } и { count: number }. Разберите, почему проверка 'caption' in value ещё не делает значение формой с count в противоположной ветке. Покажите версию с дискриминантом.",
    ["Разобрана ветка без свойства caption.", "В исправленном варианте можно обратиться к count без приведения."], "Смоделируйте объект первой формы, у которого нет caption.",
    "type Tile = { kind: 'caption'; caption?: string } | { kind: 'count'; count: number }\nfunction tileText(tile: Tile): string {\n  return tile.kind === 'count' ? String(tile.count) : tile.caption ?? ''\n}",
    "Optional-поле может отсутствовать в первой форме, так что отрицательная проверка in не обещает вторую форму. Обязательное kind различает их во всех случаях. Вручную оценивается ход рассуждений."),
]
