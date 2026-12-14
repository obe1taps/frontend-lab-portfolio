import { markupSection, single, multiple } from '../material'
import { markupExercise } from '../markup-exercise'
import type { ReadyLesson } from '../model'

export const lesson = {
  id: "overflow-debug", status: 'ready', title: "Переполнение и диагностика в DevTools",
  description: "Находите источник лишней прокрутки и оставляйте доступ к содержимому.",
  durationMinutes: 25, difficulty: "basic", keywords: ["overflow","min-width","scrollWidth","DevTools","ellipsis","таблица"],
  prerequisites: [{ moduleId: "css", lessonId: "flex-sizing" }, { moduleId: "css", lessonId: "grid-placement" }, { moduleId: "css", lessonId: "responsive-layout" }],
  related: [{ moduleId: "css", lessonId: "position-display" }, { moduleId: "css", lessonId: "organization" }],
  objectives: ["Различать видимое, прокручиваемое и обрезанное содержимое.","Локализовать переполнение.","Проверять длинные слова, таблицы и фокус."],
  sections: [
    markupSection("css", "container", "Где должна быть прокрутка", "overflow:auto создаёт доступную область для содержимого, когда оно превышает коробку. hidden визуально обрезает и может оставить программную прокрутку; clip не создаёт прокручиваемую область. Для широкой таблицы часто лучше локальный горизонтальный скролл.", [
      "Таблица заказов", ".orders-scroll { max-width:100%; overflow-x:auto; }\n.orders-table { min-width:540px; }",
      "Скролл остаётся у таблицы.", "Проверьте доступность прокручиваемой области с клавиатуры.",
    ]),
    markupSection("css", "long", "Длинные строки в колонке", "Найдите элемент, чья scrollWidth больше clientWidth. У Grid/Flex причиной может быть минимальный размер элемента. Для URL и идентификатора с длинной строкой допустим перенос anywhere.", [
      "Идентификатор доставки", ".panel { display:grid; grid-template-columns:minmax(0,1fr) 100px; }\n.identifier { min-width:0; overflow-wrap:anywhere; }",
      "Левая колонка уменьшается, правая остаётся стабильной.", "Длинный текст остаётся доступен полностью.",
    ]),
    markupSection("css", "ellipsis", "Осознанное сокращение", "text-overflow:ellipsis становится заметным при ограниченной коробке, отсутствии переноса, подходящем направлении переполнения и визуальном отсечении. Если название значимо, предусмотрите доступ к полной версии.", [
      "Короткое название карточки", ".card-name { max-width:200px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
      "Символ многоточия показывает усечение.", "Полное название должно оставаться доступным, например на странице карточки.",
    ]),
    { id: 'preview', title: 'В браузере', blocks: [
      { kind: 'preview', title: "Сравнить локальную прокрутку и перенос",
        html: "<p>ИдентификаторСверхдлинныйБезПробеловДляПроверкиПереноса</p><div tabindex=\"0\" aria-label=\"Широкая таблица\" class=\"scroll\"><table><caption>Заказы</caption><tbody><tr><th scope=\"row\">№ 17</th><td>Готов</td><td>Самовывоз</td></tr></tbody></table></div>",
        css: "body{font:16px system-ui;background:#edf3ff;color:#152239;padding:1rem}p{overflow-wrap:anywhere}.scroll{overflow-x:auto;background:#c9dcff}.scroll table{width:580px}th,td{padding:8px;text-align:left}" },
    ] },
  ],
  mistakes: [
    { title: "Скрывать горизонтальный overflow на всей странице", explanation: "Так ошибку можно спрятать вместе с данными, вынесенными за край." },
    { title: "Делать важный текст доступным только через tooltip при наведении", explanation: "Разрешите раскрытие или переход к полному тексту клавиатурой и касанием." },
  ],
  cheatSheet: ["Найдите коробку, превышающую доступную ширину.","Для таблицы используйте локальную прокрутку.","Проверьте данные, фокус и чтение после сокращения."],
  questions: [
    single("scroll", "Как локализовать прокрутку широкой таблицы?", ["Поместить её в прокручиваемую оболочку","Скрыть прокрутку всего документа","Обнулить размер текста"], 0, "Оболочка сохраняет данные и ограничивает прокрутку."),
    single("clip", "Какое значение не создаёт прокручиваемую область?", ["clip","auto","scroll"], 0, "clip отсекает за границей, не предоставляя программной прокрутки."),
    single("widths", "Какое наблюдение полезно для поиска горизонтального переполнения?", ["scrollWidth больше clientWidth","title содержит пробел","Тема браузера тёмная"], 0, "Это различие показывает дополнительную ширину содержимого."),
    multiple("long", "Что поможет длинному коду в гибкой колонке?", ["Разрешить уменьшение минимального размера","Разрешить перенос длинного слова","Увеличить положительный tabindex"], [0,1], "Нужно решить размер коробки и перенос текста."),
    single("ellipsis", "Что важно для сокращённого названия?", ["Доступ к полному тексту с клавиатуры и касанием","Только цвет","Обязательный hover"], 0, "Пользователю может понадобиться исходное значение."),
  ],
  interview: [
    { question: "Как найти элемент, который растягивает страницу?",
      answer: "Проверить размеры прокрутки и контейнеров, сузить область через DevTools и сравнить вычисленные min-width и пробелы в тексте.",
      criteria: ["Покажите порядок диагностики для таблицы и для длинного идентификатора."], mistakeTitles: ["Скрывать горизонтальный overflow на всей странице"] },
    { question: "Когда сокращение через ellipsis недопустимо без дополнительного действия?",
      answer: "Когда уникальное значение нужно прочитать целиком для решения задачи.",
      criteria: ["Предложите способ раскрытия на мобильном, доступный клавиатурой."], mistakeTitles: ["Делать важный текст доступным только через tooltip при наведении"] },
  ],
  sources: [
    { label: "W3C · CSS Overflow", url: "https://www.w3.org/TR/css-overflow-3/" },
    { label: "Chrome DevTools · CSS", url: "https://developer.chrome.com/docs/devtools/css/" },
  ],
} satisfies Omit<ReadyLesson, 'order'>

export const tasks = [
  markupExercise("css-overflow-orders-table", "Локальный скролл таблицы", "beginner", "Таблица .orders-table должна остаться не уже 560px. При 375px прокрутка требуется внутри .orders-scroll, а страница остаётся в пределах окна.",
    ["Сама таблица не сжалась.","Прокручивается оболочка, отсутствует общий горизонтальный скролл."], "Проверьте scrollWidth у таблицы, оболочки и документа.",
    { language: "css", code: ".orders-scroll { overflow-x:auto; max-width:100%; }\n.orders-table { min-width:560px; }" },
    "Место прокрутки ограничено оболочкой."),
  markupExercise("css-overflow-shipment-code", "Длинный код доставки", "basic", "Полный .shipment в колонке .details сохраняется и переносится при 375px. Действие рядом остаётся полностью видимым.",
    ["На узкой ширине код занимает несколько строк.","Колонка и документ не переполнены."], "Разрешите сжатие трека и перенос самого кода.",
    { language: "css", code: ".details { display:grid; grid-template-columns:minmax(0,1fr) 100px; gap:8px; }\n.shipment { overflow-wrap:anywhere; }" },
    "Трек сжимается, код не теряется."),
  markupExercise("css-overflow-repro-steps", "Отчёт о переполнении", "challenge", "Для строки товара найдите причину выхода длинной подписи за панель. Сравните computed min-width и размеры коробки. Запишите минимальное исправление и проверку текста с увеличением.",
    ["Источник переполнения назван и подтверждён измерением.","На узком экране исходный текст доступен полностью."], "Сначала найдите коробку, затем сравните режим переноса текста.",
    { language: "css", code: ".row { display:flex; gap:8px; }\n.row .label { min-width:0; overflow-wrap:anywhere; }\n.row button { flex-shrink:0; }" },
    "Это типичное исправление для гибкой строки. Итог зависит от проверенного контейнера."),
]
