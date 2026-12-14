import { markupSection, single, multiple } from '../material'
import { markupExercise } from '../markup-exercise'
import type { ReadyLesson } from '../model'

export const lesson = {
  id: "container-queries", status: 'ready', title: "Container Queries для компонентов",
  description: "Меняйте раскладку компонента по размеру его области внутри страницы.",
  durationMinutes: 25, difficulty: "basic", keywords: ["container query","container-type","container-name","cqi","адаптивные компоненты"],
  prerequisites: [{ moduleId: "css", lessonId: "responsive-layout" }, { moduleId: "css", lessonId: "grid-placement" }],
  related: [{ moduleId: "css", lessonId: "variables-fluid" }, { moduleId: "css", lessonId: "overflow-debug" }],
  objectives: ["Отличать запрос контейнера от медиавыражения.","Объявлять контейнер и адресовать его потомков.","Проверять один компонент сразу в широкой и узкой областях."],
  sections: [
    markupSection("css", "context", "Кому принадлежит размер", "container-type:inline-size делает размер по строчной оси доступным для запросов. Контейнером выступает оболочка, запрос стилизует её потомка. Ширину оболочки обычно задаёт внешняя раскладка.", [
      "Одна карточка в разных колонках", ".slot { container-type:inline-size; }\n.card { display:grid; gap:8px; }\n@container (min-width:440px) { .card { grid-template-columns:120px minmax(0,1fr); } }",
      "В тесной колонке карточка остаётся одноколоночной.", "Широкая область перестраивает только своего потомка.",
    ]),
    markupSection("css", "naming", "Как выбрать нужного предка", "При вложенности запрос без имени использует ближайшего подходящего контейнера. Имя позволяет выбрать конкретный предок, когда промежуточный блок тоже является контейнером.", [
      "Запрос ширины области каталога", ".catalog { container: catalog / inline-size; }\n.widget { container: widget / inline-size; }\n@container catalog (min-width:600px) { .item { padding:16px; } }",
      "Имя catalog связывает правило с областью каталога.", "Ближайший widget не подменяет условие.",
    ]),
    markupSection("css", "composition", "Медиавыражения и запросы вместе", "Media Queries удобны для общей композиции страницы. Container Queries — для повторно используемого компонента в разных колонках. cqi зависит от строчного размера подходящего контейнера, а не от ширины страницы.", [
      "Внутренние отступы компонента", ".slot { container-type:inline-size; }\n.card { padding:12px; }\n@container (min-width:440px) { .card { padding-inline:4cqi; } }",
      "Базовый стиль работает и вне большой области.", "Два одинаковых компонента меняются независимо.",
    ]),
    { id: 'preview', title: 'В браузере', blocks: [
      { kind: 'preview', title: "Сравнить карточки при одном размере окна",
        html: "<section class=\"slot narrow\"><article class=\"card\"><strong>Курс</strong><span>Узкая область</span></article></section><section class=\"slot wide\"><article class=\"card\"><strong>Курс</strong><span>Широкая область</span></article></section>",
        css: "body{font:16px system-ui;background:#edf3ff;color:#152239;padding:1rem}.slot{container-type:inline-size;margin-bottom:12px}.narrow{max-width:260px}.wide{max-width:620px}.card{display:grid;gap:8px;background:#c9dcff;padding:12px}@container (min-width:440px){.card{grid-template-columns:120px 1fr}}" },
    ] },
  ],
  mistakes: [
    { title: "Запрашивать контейнер, стилизуя этот же элемент", explanation: "Назначьте контейнер оболочке и изменяйте потомка." },
    { title: "Опираться на viewport для локальной карточки", explanation: "Проверьте одновременно две области разной ширины в одном окне." },
  ],
  cheatSheet: ["Query зависит от области компонента.","Оболочка предоставляет размер, потомок меняется.","Имя помогает выбирать нужный контейнер."],
  questions: [
    single("declaration", "Что делает оболочку доступной для запросов ширины по inline-оси?", ["container-type:inline-size","display:none","overflow:hidden"], 0, "Это свойство определяет возможность запроса."),
    single("target", "Что обычно меняется по запросу ширины оболочки?", ["Её потомок","Только сама оболочка","Только viewport"], 0, "Оболочка служит источником размера."),
    single("named", "Зачем нужно имя контейнера?", ["Выбрать нужного предка среди нескольких","Создать глобальную переменную","Включить JavaScript"], 0, "Имя уточняет, чью ширину использует правило."),
    multiple("both", "Что можно проверить при одной ширине viewport?", ["Узкую карточку в боковой колонке","Широкую карточку в основной области","Только одно состояние"], [0,1], "Два контейнера могут иметь разные размеры."),
    single("contrast", "Что разумнее использовать для перестройки всего layout страницы?", ["Media Query","Обязательный script","Единицу em без условий"], 0, "В таком случае условие от viewport отражает весь интерфейс."),
  ],
  interview: [
    { question: "Почему @container не меняет саму оболочку по её ширине?",
      answer: "Запрашиваемый контейнер ищется среди предков стилизуемого элемента.",
      criteria: ["Предложите структуру из оболочки и карточки для устранения проблемы."], mistakeTitles: ["Запрашивать контейнер, стилизуя этот же элемент"] },
    { question: "Как проверить, что решение действительно реагирует на контейнер?",
      answer: "В одном viewport разместить одинаковый компонент в двух областях разных размеров.",
      criteria: ["Укажите наблюдаемое изменение и заодно сценарий вложенного именованного контейнера."], mistakeTitles: ["Опираться на viewport для локальной карточки"] },
  ],
  sources: [
    { label: "W3C · CSS Container Queries", url: "https://www.w3.org/TR/css-conditional-5/#container-queries" },
    { label: "MDN · CSS container queries", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries" },
  ],
} satisfies Omit<ReadyLesson, 'order'>

export const tasks = [
  markupExercise("css-container-product-tile", "Карточка в двух колонках", "beginner", "Одинаковые .product в двух .slot. Узкая область до 260px размещает название и описание друг под другом, широкая от 440px — рядом при ширине окна 960px.",
    ["Узкая карточка в одну колонку, широкая в две одновременно.","Идентичные классы карточек."], "Дайте оболочке возможность сообщать свою ширину.",
    { language: "css", code: ".slot { container-type:inline-size; }\n.product { display:grid; gap:8px; }\n@container (min-width:440px) { .product { grid-template-columns:120px minmax(0,1fr); } }" },
    "Контейнеры реагируют независимо от общей ширины окна."),
  markupExercise("css-container-panel-padding", "Плотность панели", "basic", "У .content в узкой .slot внутренние отступы 8px, а в широкой области от 480px — 20px. Проверьте обе панели в одном окне.",
    ["Горизонтальный отступ узкого экземпляра 8px, широкого 20px."], "Один набор правил с условием для оболочки.",
    { language: "css", code: ".slot { container-type:inline-size; }\n.content { padding:8px; }\n@container (min-width:480px) { .content { padding:20px; } }" },
    "Размер области определяет плотность интерфейса."),
  markupExercise("css-container-nested-name", "Контекст вложенного виджета", "challenge", "Во внешней .region шириной 620px лежит внутренняя .widget шириной 240px. У .stat отступ 24px, когда внешняя область не уже 560px. При этом оба контейнера должны оставаться пригодными для запросов.",
    ["Оба предка объявлены контейнерами.","Вычисленный отступ использует ширину внешней области."], "Назовите внешнего предка и адресуйте его из запроса.",
    { language: "css", code: ".region { container: region / inline-size; }\n.widget { container-type:inline-size; }\n.stat { padding:8px; }\n@container region (min-width:560px) { .stat { padding:24px; } }" },
    "Имя удерживает правило на уровне внешней области."),
]
