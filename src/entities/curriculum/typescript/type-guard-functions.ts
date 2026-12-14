import { single } from '../material'
import { exercise, section, topic } from './material'

export const lesson = topic({
  id: "type-guard-functions", title: "Пользовательские Type Guards",
  description: "Проверяйте неизвестные значения и передавайте обоснованный тип вызывающему коду.",
  durationMinutes: 28, difficulty: "basic", keywords: ["type guard", "type predicate", "unknown", "Array.isArray", "every", "filter"],
  prerequisites: [{ moduleId: 'typescript', lessonId: "flow-narrowing" }],
  objectives: ["Написать корректный предикат с `value is Type`.", "Проверить структуру массива и его элементы.", "Отличить предикат типа от бизнес-ограничения."],
  sections: [
    section("predicate", "Предикат переносит факт через вызов",
      "Запись value is FieldIssue связывает исход проверки с типом входа. У честного предиката проверены все поля, от которых зависит код, а ложный результат действительно исключает FieldIssue. В форме это позволяет принять только сообщения, относящиеся к поддерживаемому полю и содержащие текст ошибки.", [
        "Распознаём сообщение валидации формы", "type FieldIssue = { field: 'name' | 'email'; message: string }\nfunction isFieldIssue(value: unknown): value is FieldIssue {\n  if (!value || typeof value !== 'object' || !('field' in value) || !('message' in value)) return false\n  return (value.field === 'name' || value.field === 'email') && typeof value.message === 'string'\n}\nconst responses: unknown[] = [{ field: 'email', message: 'Уточните адрес' }, { field: 'role' }]\nconst issues = responses.filter(isFieldIssue)",
        "Проверка допускает только известные имена полей формы.",
        "Выведенный тип issues — FieldIssue[]. Компонент может адресовать сообщение нужному полю без приведения.",
      ]),
    section("arrays", "Вложенные структуры и массивы",
      "Array.isArray подтверждает, что вход является массивом, но не удостоверяет тип элементов. Например, для строкового списка проверьте каждый элемент. При фильтрации внешнего списка предикат в filter нужен, чтобы результирующая коллекция имела суженный тип. Перед проверкой контракта решите, допустим ли пустой массив.", [
        "Оставить строки из входного массива", "function isLabel(value: unknown): value is string {\n  return typeof value === 'string'\n}\nconst mixed: unknown[] = ['HTML', null, 2, '']\nconst labels = mixed.filter(isLabel) // string[]",
        "filter сохраняет все элементы, удовлетворяющие предикату.",
        "Пустая строка — строка, поэтому такой фильтр её сохраняет.",
      ]),
    section("honesty", "Проверка формы и бизнес-правило",
      "Предикат value is number обязан отделять любые числа от остальных значений. Проверка только положительности не подходит к такой сигнатуре. Отрицательная ветка будет ошибочно считать, что число невозможно. Сначала сузьте тип через typeof, затем примените бизнес-правило обычным boolean или возвращайте отдельно нормализованное значение.", [
        "Порог скидки после сужения", "function minimumReached(value: unknown): boolean {\n  if (typeof value !== 'number') return false\n  // Порог — бизнес-правило, а не определение number.\n  return Number.isFinite(value) && value >= 500\n}",
        "typeof подтверждает тип независимо от диапазона.",
        "Флаг описывает пригодность значения для действия, а не принадлежность к number.",
      ]),
  ],
  mistakes: [
    { title: "Доверять форме без проверки полей", explanation: "Сигнатура предиката влияет на вывод. Корректность условий внутри функции нужно проверить отдельно." },
    { title: "Кодировать бизнес-фильтр как полноценный предикат number", explanation: "В отрицательную ветку законно попадают числа, которые не прошли правило." },
  ],
  cheatSheet: ["value is T связывает boolean с типом.", "Проверьте null прежде ключей.", "У массива проверяйте элементы.", "Сужение типа и бизнес-ограничение отвечают на разные вопросы."],
  questions: [
    single("guard-signature", "Чем предикат отличается в сигнатуре от boolean?", ["Текстом value is Type", "Возвратом числа", "Встроенной проверкой всех полей"], 0, "Связь результата и входного параметра выражена явно."),
    single("array-content", "Гарантирует ли Array.isArray строковые элементы?", ["Да", "Нет, элементы проверяются отдельно", "Только для JSON"], 1, "Класс контейнера не определяет содержимое."),
    single("guard-false", "Что произойдёт при ошибочном isNumber, проверяющем только положительные числа?", ["Ошибки не будет никогда", "Станут доступными методы объекта", "Отрицательная ветка может неверно исключить number"], 2, "Числа ≤ 0 законно не проходят проверку бизнес-правила."),
    single("guard-filter", "Какого типа ['x', null] после filter с предикатом строк?", ["string[]", "(string | null)[]", "readonly ['x']"], 0, "Перегрузка filter принимает предикат и возвращает массив его целевого типа."),
    single("guard-empty", "Что вернёт [].every(somePredicate)?", ["false", "true", "undefined"], 1, "У пустого массива нет нарушающих элементов."),
  ],
  interview: [
    { question: "Гарантирует ли TypeScript истинность пользовательского предиката?", answer: "Нет. Он проверяет допустимость заявленной сигнатуры и использует её для сужения. Разработчик отвечает за проверки всех нужных свойств и за корректность отрицательной ветки." },
    { question: "Как проверить ответ неизвестной формы, ожидая массив объектов?", answer: "Сначала убеждаюсь, что это массив. Затем проверяю каждый элемент отдельным предикатом объекта. Допустимость пустого массива и правила значений проверяю по договорённости о контракте." },
  ],
  sources: [
    { label: "TypeScript Handbook · Type predicates", url: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates" },
  ],
})

export const tasks = [
  exercise("ts-guard-badge", "Предикат для метки карточки", "basic", "Напишите isBadge(value) для unknown. Тип Badge содержит code: string и priority: number. Примитивы, null и объекты без нужных полей не подходят. Пустой код и нулевой приоритет допустимы.",
    ["В true-ветке вход сужается до Badge.", "Тип каждого поля проверяется на реальных данных."], "Сначала получите объект, затем проверяйте наличие и тип обоих полей.",
    "type Badge = { code: string; priority: number }\nfunction isBadge(value: unknown): value is Badge {\n  return value !== null && typeof value === 'object'\n    && 'code' in value && typeof value.code === 'string'\n    && 'priority' in value && typeof value.priority === 'number'\n}",
    "Доступ к полям следует за проверкой ключей. Проверка типа вместо истинности принимает допустимые пустую строку и ноль."),
  exercise("ts-guard-string-list", "Список подписей из внешнего источника", "basic", "isStringList(value) принимает unknown и сужает его до string[], если это массив, состоящий из строк. Разрешены пустой массив, пустая строка и повторяющиеся строки. Пропущенная позиция в массиве недопустима.",
    ["Контракт содержит type predicate.", "Смешанные массивы и объекты с length отклоняются."], "Проверьте контейнер и каждый элемент независимо.",
    "function isStringList(value: unknown): value is string[] {\n  return Array.isArray(value) && Array.from(value).every((item: unknown) => typeof item === 'string')\n}",
    "Array.isArray отсекает объекты с length. Array.from материализует пропуски как undefined, затем every проверяет элементы. Пустой список проходит, потому что нарушений нет."),
  exercise("ts-guard-price-review", "Предикат и порог цены", "challenge", "Разберите, почему проверка typeof value === 'number' && value > 0 не может надёжно сужать number | string через value is number. Предложите два отдельных шага.",
    ["Приведён числовой контрпример для отрицательной ветки.", "После проверки типа отдельно читается бизнес-условие."], "Подставьте 0 и проследите, что компилятор решит о false-ветке.",
    "function positive(value: number | string): boolean {\n  if (typeof value !== 'number') return false\n  return Number.isFinite(value) && value > 0\n}",
    "В false могут попасть строки, 0 и отрицательные числа. Возврат boolean сохраняет честный контракт, а typeof внутри функции разрешает числовые операции. Контрпример и объяснение проверяются вручную."),
]
