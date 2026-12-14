import { single } from '../material'
import { exercise, section, topic } from './material'

export const lesson = topic({
  id: "union-intersection-types", title: "Union и Intersection Types",
  description: "Смоделируйте альтернативные состояния и требования, которые должны выполняться вместе.",
  durationMinutes: 25, difficulty: "basic", keywords: ["union", "intersection", "дискриминант", "structural"],
  prerequisites: [{ moduleId: 'typescript', lessonId: "aliases-interfaces" }],
  objectives: ["Различать | и & по множеству допустимых значений.", "Сохранять связь между вариантом и полезной нагрузкой.", "Замечать несовместимые пересечения."],
  sections: [
    section("alternatives", "Альтернативы в одном контракте",
      "Объединение A | B принимает значения любого из двух типов. До проверки доступны только операции, которые допустимы для всех вариантов. Если один объект несёт все требования A и B, он тоже может подойти структурно. Чтобы явно разделить состояния, добавьте разный литеральный дискриминант в каждую форму.", [
        "Результат сохранения", "type Save = { status: 'saved'; id: number } | { status: 'error'; message: string }\nfunction summary(result: Save): string {\n  if (result.status === 'saved') return 'Запись ' + result.id\n  return result.message\n}",
        "Проверка status отделяет форму с id от формы с message.",
        "Тип запрещает ошибочный доступ к полю id в ветке error.",
      ]),
    section("both", "Совместные требования",
      "Пересечение A & B требует выполнить условия обоих типов. Оно пригодно для композиции независимых частей модели, например содержимого списка и признака выделения. В рантайме пересечение не сливает объекты, поэтому при необходимости создайте новое значение spread-оператором.", [
        "Выделенный элемент", "type Item = { id: number; caption: string }\ntype Selection = { selected: boolean }\ntype Selectable = Item & Selection\nconst item: Item = { id: 6, caption: 'CSS' }\nconst view: Selectable = { ...item, selected: true }",
        "Item и Selection описаны независимо.",
        "Spread добавляет данные в рантайме, а Selectable проверяет итоговую форму.",
      ]),
    section("conflicts", "Конфликт одинаковых полей",
      "Если A задаёт id как number, а B задаёт его как string, соответствующее поле пересечения имеет тип never. При несовместимых литеральных дискриминантах компилятор может свести к never всё пересечение. Если меняется представление одного поля, исключите его из старой формы до добавления новой.", [
        "Идентификатор для URL", "type DbRow = { id: number; label: string }\ntype RouteRow = Omit<DbRow, 'id'> & { id: string }\nconst route: RouteRow = { id: '42', label: 'Курс' }",
        "Omit убирает числовое требование к id на уровне типов.",
        "Новый контракт принимает строковый id. Преобразование существующего объекта нужно написать отдельно.",
      ]),
  ],
  mistakes: [
    { title: "Ожидать у union все поля обоих вариантов", explanation: "Сначала сузьте значение до варианта, у которого нужное поле гарантировано." },
    { title: "Использовать & как перезапись полей", explanation: "Пересечение накладывает требования одновременно, поэтому конфликт ведёт к never." },
  ],
  cheatSheet: ["A | B допускает любой вариант.", "A & B требует оба контракта.", "Литеральный дискриминант связывает статус с полями.", "Spread создаёт значение, & только тип."],
  questions: [
    single("union-access", "Что доступно без проверки у значения A | B?", ["Все поля обоих типов", "Только то, что гарантируют оба варианта", "Только поля первого типа"], 1, "До сужения значение может оказаться любым вариантом."),
    single("intersection-shape", "Что требует { id: number } & { active: boolean }?", ["Оба поля", "Любое одно поле", "Только active"], 0, "Требования объединяются для одного объекта."),
    single("tagged-state", "Какое поле может отличать успешный ответ от ошибочного?", ["status: string в обоих вариантах", "id: number в обоих вариантах", "Разные литералы status"], 2, "Разные литералы позволяют сузить тип по сравнению."),
    single("collision", "Какой тип у id в { id: number } & { id: string }?", ["never", "number | string", "unknown"], 0, "Нет значения, одновременно являющегося строкой и числом."),
    single("spread", "Создаёт ли тип A & B объект с двумя наборами свойств?", ["Да, при strict", "Нет, его создаёт JavaScript-код", "Да, если A — интерфейс"], 1, "Тип проверяет форму и исчезает в рантайме."),
  ],
  interview: [
    { question: "Почему два optional-поля могут плохо описывать ответ API?", answer: "Одна форма допускает отсутствие обоих полей или их одновременное наличие. Дискриминированное объединение гарантирует payload только при успехе и сообщение только при ошибке." },
    { question: "Что происходит при пересечении типов с конфликтующими полями?", answer: "Оба требования действуют одновременно. Например, id: number и id: string дают поле типа never. Чтобы заменить тип id, сначала исключите поле из прежней формы." },
  ],
  sources: [
    { label: "TypeScript Handbook · Object Types", url: "https://www.typescriptlang.org/docs/handbook/2/objects.html#intersection-types" },
    { label: "TypeScript Handbook · Everyday Types", url: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types" },
  ],
})

export const tasks = [
  exercise("ts-union-delivery-state", "Сообщение о доставке", "basic", "Объявите Delivery с вариантами { status: 'loading' }, { status: 'ready', days: number } и { status: 'failed', message: string }. deliveryLabel(value) возвращает «Загрузка», «Доставка: N» либо сообщение ошибки.",
    ["Данные обязательны только в своём варианте.", "Нулевой срок остаётся допустимым."], "Отделите три формы по status и проверьте его перед чтением данных.",
    "type Delivery = { status: 'loading' } | { status: 'ready'; days: number } | { status: 'failed'; message: string }\nfunction deliveryLabel(value: Delivery): string {\n  switch (value.status) {\n    case 'loading': return 'Загрузка'\n    case 'ready': return 'Доставка: ' + value.days\n    case 'failed': return value.message\n  }\n}",
    "У каждого case известна точная форма. Функция возвращает строку во всех трёх ветках и не заменяет 0 заглушкой."),
  exercise("ts-union-annotated-card", "Карточка с пометкой", "basic", "Опишите тип AnnotatedCard, у которого обязательны числовой id, строковый title и note со значением string или null. Функция hasNote(card) возвращает true для любой строки, включая пустую.",
    ["null допускается, пропуск note — нет.", "Пустая пометка отличается от отсутствующей."], "Выделите часть с пометкой и сравните note с признаком отсутствия.",
    "type Card = { id: number; title: string }\ntype Annotation = { note: string | null }\ntype AnnotatedCard = Card & Annotation\nfunction hasNote(card: AnnotatedCard): boolean {\n  return card.note !== null\n}",
    "Пересечение совмещает поля карточки и пометки. Проверка сравнивает с null явно, поэтому не теряет пустую строку."),
  exercise("ts-union-status-review", "Контракт ошибок формы", "challenge", "Переделайте { ok: boolean, value?: string, error?: string } для формы, где при успехе значение обязательно, а при ошибке обязательно сообщение. Объясните, какое невозможное состояние устранили.",
    ["При выборе ветки обязательное поле становится доступным.", "Объяснение называет хотя бы одну раньше допустимую странную комбинацию."], "Попробуйте мысленно создать { ok: true } и проверьте, где контракт должен выдать ошибку.",
    "type SubmitResult = { ok: true; value: string } | { ok: false; error: string }\nfunction show(result: SubmitResult): string {\n  return result.ok ? result.value : result.error\n}",
    "Дискриминант делает { ok: true } без value недопустимым. Проверка проверяет обоснование модели вручную, а однозначные операции с union уже покрыты автоматическими задачами."),
]
