import { markupSection, single, multiple } from '../material'
import { markupExercise } from '../markup-exercise'
import type { ReadyLesson } from '../model'

export const lesson = {
  id: "pseudo-selectors", status: 'ready', title: "Псевдоклассы, псевдоэлементы и состояния",
  description: "Оформляйте состояния клавиатуры, полей и элементов списка без лишней разметки.",
  durationMinutes: 25, difficulty: "basic", keywords: [":focus-visible",":nth-child",":checked",":disabled",":has","::before","::marker"],
  prerequisites: [{ moduleId: "css", lessonId: "selectors-cascade" }, { moduleId: "css", lessonId: "type-and-states" }],
  related: [{ moduleId: "html", lessonId: "accessible-names" }, { moduleId: "css", lessonId: "motion-preferences" }],
  objectives: ["Различать состояние и часть элемента.","Отображать клавиатурный фокус и ошибки.","Оставлять содержательный текст в документе."],
  sections: [
    markupSection("css", "focus", "Фокус клавиатуры и состояния", ":focus соответствует элементу в фокусе, :focus-visible — ситуации, когда браузер считает индикацию полезной. Состояние disabled передаёт неактивность нативного контрола. Поля с ошибкой стоит оформлять с видимым пояснением.", [
      "Действие и ошибка формы", ".save:focus-visible { outline: 3px solid #1359ad; outline-offset: 3px; }\n.save:disabled { opacity: .6; }\n.field[aria-invalid='true'] { border-color: #9b2844; }",
      "Отключение остаётся частью HTML.", "Фокус виден независимо от наведения.",
    ]),
    markupSection("css", "structure", "Выбираем элементы по дереву", ":nth-child считает позиции среди всех соседних элементов. :nth-of-type считает среди соседей того же типа. :has() позволяет выбирать родителя по отношению к потомку, например строку с отмеченным флажком.", [
      "Выбранная строка заказа", ".order:has(input:checked) { background:#e4eeff; }\n.orders > li:nth-child(even) { border-inline-start: 2px solid #728cb8; }",
      "выбор связан с состоянием нативного контрола.", "Специфичность :has зависит от его аргумента.",
    ]),
    markupSection("css", "parts", "Части элемента и декоративное содержимое", "Псевдоэлемент стилизует часть элемента или вставляет оформительский фрагмент. ::marker позволяет настроить маркер списка. У generated content ограничены сценарии доступности и копирования, поэтому важную подпись держите в HTML.", [
      "Выделить маркер и разделитель", ".steps li::marker { color:#1359ad; font-weight:bold; }\n.section-title::after { content:''; display:block; height:2px; background:#8aade5; }",
      "Смысл заголовка остаётся в исходном тексте.", "Полоса служит украшением.",
    ]),
    { id: 'preview', title: 'В браузере', blocks: [
      { kind: 'preview', title: "Проверить фокус, отметку и отключённое состояние",
        html: "<label class=\"order\"><input type=\"checkbox\"> Выбрать заказ</label><p><button class=\"save\">Сохранить</button> <button class=\"save\" disabled>Отправить</button></p>",
        css: "body{font:16px system-ui;background:#edf3ff;color:#152239;padding:1rem}.order{display:inline-block;padding:10px}.order:has(input:checked){background:#b9d1ff}.save{padding:8px}.save:focus-visible{outline:3px solid #1359ad;outline-offset:3px}.save:disabled{opacity:.6}" },
    ] },
  ],
  mistakes: [
    { title: "Убирать обводку без замены", explanation: "Сделайте видимый контрастный фокус и пройдите страницу по Tab." },
    { title: "Добавлять необходимое слово только через content", explanation: "Перенесите текст в HTML. Декоративные полосы и метки могут остаться псевдоэлементами." },
  ],
  cheatSheet: ["Состояние выражается псевдоклассом, часть элемента — псевдоэлементом.","Проверьте фокус клавиатурой.","Сохраняйте смысловой текст в DOM."],
  questions: [
    single("checked", "Что соответствует отмеченному checkbox?", [":checked","::marker",":disabled"], 0, ":checked описывает выбранное состояние."),
    single("focus", "Как выделить клавиатурный фокус без правила hover?", [":focus-visible","::before",":empty"], 0, ":focus-visible отражает решение браузера повысить заметность фокуса."),
    single("child", "Кого считает :nth-child(2)?", ["Второго ребёнка среди всех элементов-соседей","Второй тег этого типа","Любой второй текстовый узел"], 0, "Порядок включает соседние элементы других типов."),
    multiple("marker", "Что уместно изменить через ::marker?", ["Цвет маркера","Его начертание","HTML-семантику поля","Обязательное сообщение ошибки"], [0,1], "Псевдоэлемент оформляет маркер списка."),
    single("has", "Как выбрать строку по отмеченному вложенному input?", [".row:has(input:checked)",".row::checked",".row:focus-visible"], 0, ":has соответствует отношению к подходящему потомку."),
  ],
  interview: [
    { question: "Чем :focus-visible отличается от :focus?",
      answer: "Первый использует браузерные эвристики видимости, второй соответствует любому фокусу.",
      criteria: ["Опишите проверки с мышью, клавиатурой и текстовым полем."], mistakeTitles: ["Убирать обводку без замены"] },
    { question: "Что вынести из ::before в настоящий DOM?",
      answer: "Любую важную подпись, значимый статус и данные, которые нужны при чтении или копировании.",
      criteria: ["Приведите пример декоративной линии и семантического сообщения об ошибке."], mistakeTitles: ["Добавлять необходимое слово только через content"] },
  ],
  sources: [
    { label: "W3C · Selectors Level 4", url: "https://www.w3.org/TR/selectors-4/" },
    { label: "W3C · CSS Pseudo-Elements", url: "https://www.w3.org/TR/css-pseudo-4/" },
  ],
} satisfies Omit<ReadyLesson, 'order'>

export const tasks = [
  markupExercise("css-pseudo-checked-order", "Выделение выбранного заказа", "beginner", "Строка .order светлеет до #dbeafe только при отмеченном флажке. Рядом есть второй независимый заказ.",
    ["Отметка меняет цвет только выбранной строки.","После снятия отметки цвет возвращается."], "Проверьте состояние вложенного флажка у родителя.",
    { language: "css", code: ".order { background:#ffffff; }\n.order:has(input:checked) { background:#dbeafe; }" },
    "Правило следует реальному состоянию HTML-контрола."),
  markupExercise("css-pseudo-order-list", "Чётные строки списка заказов", "basic", "У списка .orders каждый чётный пункт получает заметный фон #e4eeff, а нечётные остаются белыми. Сделайте правило устойчивым к появлению нового пункта.",
    ["Проверяются пять последовательных пунктов.","Фон чередуется без специальных классов на пунктах."], "Селектор по позиции применится и к добавленным строкам.",
    { language: "css", code: ".orders > li { background:#ffffff; }\n.orders > li:nth-child(even) { background:#e4eeff; }" },
    "Позиция рассчитывается самим браузером."),
  markupExercise("css-pseudo-keyboard-ring", "Видимый фокус меню", "challenge", "Дайте кнопкам .action заметный индикатор клавиатурного фокуса. Проверьте два перехода Tab и Shift+Tab.",
    ["На обеих кнопках виден фокус, порядок понятен.","Состояние не зависит от наведения."], "Проверьте :focus-visible и оставьте нативное управление.",
    { language: "css", code: ".action:focus-visible { outline:3px solid #1359ad; outline-offset:3px; }" },
    "Обводка не изменяет геометрию layout. Клавиатурный сценарий проверяется вручную."),
]
