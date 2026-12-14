import { markupSection, single, multiple } from '../material'
import { markupExercise } from '../markup-exercise'
import type { ReadyLesson } from '../model'

export const lesson = {
  id: "grid-placement", status: 'ready', title: "CSS Grid: линии, области и размещение",
  description: "Управляйте общими колонками интерфейса и сохраняйте логический порядок чтения.",
  durationMinutes: 25, difficulty: "basic", keywords: ["grid","grid areas","grid lines","autoplacement","minmax","track"],
  prerequisites: [{ moduleId: "css", lessonId: "grid-responsive" }],
  related: [{ moduleId: "css", lessonId: "responsive-layout" }, { moduleId: "css", lessonId: "container-queries" }],
  objectives: ["Размещать элементы по линиям и областям.","Различать явные и неявные треки.","Согласовывать визуальный порядок и порядок фокуса."],
  sections: [
    markupSection("css", "lines", "Линии и треки", "У двух колонок три вертикальные линии. grid-column:1 / -1 занимает явную сетку от первой до последней линии. minmax(0,1fr) даёт треку возможность сжиматься при содержимом, чья минимальная ширина иначе велика.", [
      "Шапка перед меню и данными", ".layout { display: grid; grid-template-columns: 180px minmax(0,1fr); gap: 16px; }\n.layout header { grid-column: 1 / -1; }",
      "Шапка занимает оба трека.", "Ниже авторазмещение ставит два следующих элемента в колонки.",
    ]),
    markupSection("css", "areas", "Области как карта интерфейса", "Имена областей делают макет читаемым. Каждая область должна быть прямоугольной. Точку используют для пустой ячейки. grid-area назначает элемент области.", [
      "Структура дашборда", ".dashboard { display:grid; grid-template-columns: 140px 1fr; grid-template-areas:'head head' 'menu data'; }\n.dashboard > header { grid-area: head; }\n.dashboard > nav { grid-area: menu; }\n.dashboard > main { grid-area: data; }",
      "Связь разметки с областями названа явно.", "Правила задают общие колонки для разных рядов.",
    ]),
    markupSection("css", "auto", "Явная и неявная часть", "Если явно задана только сетка колонок, дополнительные ряды создаёт авторазмещение. grid-auto-rows задаёт правило для них. dense может визуально заполнить ранние пробелы более поздними элементами, поэтому избегайте его там, где последовательность важна.", [
      "Общие ряды карточек", ".catalog { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); grid-auto-rows: minmax(75px, auto); gap: 10px; }",
      "Каждая тройка заполняет один ряд.", "Последний неполный ряд сохраняет ширины колонок.",
    ]),
    { id: 'preview', title: 'В браузере', blocks: [
      { kind: 'preview', title: "Посмотреть раскладку из общих треков",
        html: "<div class=\"dashboard\"><header>Дашборд</header><nav>Навигация</nav><main>Данные заказа</main><footer>Итоги</footer></div>",
        css: "body{font:16px system-ui;background:#edf3ff;color:#152239;padding:1rem}.dashboard{display:grid;grid-template-columns: minmax(90px,1fr) 2fr;gap:8px}.dashboard>*{background:#c9dcff;padding:12px}.dashboard header,.dashboard footer{grid-column:1/-1}" },
    ] },
  ],
  mistakes: [
    { title: "Использовать dense для упорядоченных действий", explanation: "Визуальная перестановка не меняет чтение и Tab." },
    { title: "Делать именованную область непрямоугольной", explanation: "Разделите её на независимые области или поменяйте схему." },
  ],
  cheatSheet: ["Линии ограничивают треки.","Именованная область прямоугольна.","Неявная сетка появляется при размещении за явными границами."],
  questions: [
    single("lines", "Сколько вертикальных линий ограничивает три колонки?", ["4","3","2"], 0, "Есть две внешние и две внутренние границы."),
    single("start", "Что означает grid-column:1 / -1 в явной сетке?", ["От первой до последней линии","От первой до первой","До ближайшего неявного ряда"], 0, "Отрицательный индекс считается от конца явной сетки."),
    single("area", "Какова форма каждой именованной области?", ["Прямоугольник","Любая связная","Только одна клетка"], 0, "Область — прямоугольная группа ячеек."),
    single("auto", "Что задаёт grid-auto-rows?", ["Размеры неявных рядов","Плоский DOM-порядок","Размер шрифта"], 0, "Это правила для автоматически созданных рядов."),
    multiple("tab", "Что нужно проверить, если карточки перемещаются визуально?", ["Чтение в DOM-порядке","Последовательность Tab","Только число CSS-правил"], [0,1], "Визуальный порядок не гарантирует совпадение с логическим."),
  ],
  interview: [
    { question: "Как Grid отличается от переносимого Flexbox при общей сетке карточек?",
      answer: "Grid имеет общие треки для линий в противоположном направлении, Flexbox раскладывает линии отдельно.",
      criteria: ["Покажите на неполном последнем ряду, почему это важно."], mistakeTitles: ["Использовать dense для упорядоченных действий"] },
    { question: "Когда выбирать grid-template-areas вместо номеров линий?",
      answer: "Области читаются как карта и хорошо подходят семантическим зонам, а линии удобны для простого размещения и spanning.",
      criteria: ["Приведите пример недопустимой карты и предложите исправление."], mistakeTitles: ["Делать именованную область непрямоугольной"] },
  ],
  sources: [
    { label: "W3C · CSS Grid Layout", url: "https://www.w3.org/TR/css-grid-2/" },
  ],
} satisfies Omit<ReadyLesson, 'order'>

export const tasks = [
  markupExercise("css-grid-places-dashboard", "Зоны дашборда", "beginner", "Разместите шапку и подвал .dashboard на всю ширину. Между ними меню шириной 120px и основная область находятся в одном ряду с промежутком 12px.",
    ["Шапка и подвал совпадают с полной шириной.","Меню и основная область делят один ряд."], "Для общих зон подходят линии и именованные области.",
    { language: "css", code: ".dashboard { display:grid; grid-template-columns:120px minmax(0,1fr); gap:12px; }\n.dashboard header, .dashboard footer { grid-column:1 / -1; }" },
    "Шапка и подвал занимают весь ряд, две зоны между ними делят треки."),
  markupExercise("css-grid-places-orders", "Заказы в общих колонках", "basic", "Разложите пять карточек .orders по три на ряд. При широкой рабочей области второй ряд начинает первые две колонки той же ширины. Промежутки 10px.",
    ["Первые три карточки в одном ряду одинаковой ширины.","Карточки 4 и 5 совпадают со столбцами 1 и 2."], "Дайте всем строкам один набор треков.",
    { language: "css", code: ".orders { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; }" },
    "Общие треки сохраняют совпадение во втором ряду."),
  markupExercise("css-grid-places-summary", "Сводка и соседний заказ", "challenge", "Первая карточка .summary в .orders занимает две из трёх равных колонок, следующая помещается справа, остальные начинаются со следующего ряда.",
    ["Сводка занимает два соседних трека.","Поздние карточки сохраняют визуальный порядок."], "Попросите одну карточку охватить два трека.",
    { language: "css", code: ".orders { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; }\n.summary { grid-column:span 2; }" },
    "Охват двух колонок не требует перестановки элементов в исходнике."),
]
