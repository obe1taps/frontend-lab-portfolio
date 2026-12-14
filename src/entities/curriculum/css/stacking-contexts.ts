import { markupSection, single, multiple } from '../material'
import { markupExercise } from '../markup-exercise'
import type { ReadyLesson } from '../model'

export const lesson = {
  id: "stacking-contexts", status: 'ready', title: "Z-index и контексты наложения",
  description: "Диагностируйте, почему слой с большим номером остаётся под соседней областью.",
  durationMinutes: 25, difficulty: "basic", keywords: ["z-index","stacking context","isolation","opacity","transform","top layer"],
  prerequisites: [{ moduleId: "css", lessonId: "position-display" }],
  related: [{ moduleId: "css", lessonId: "motion" }],
  objectives: ["Различать локальный и родительский порядок.","Распознавать причины нового контекста.","Различать обычное наложение и верхний слой."],
  sections: [
    markupSection("css", "within", "Локальный порядок", "Для двух позиционированных соседей в одном контексте z-index задаёт уровни. Более высокий положительный индекс рисуется позже. Позиционированные элементы с одинаковым уровнем обычно следуют порядку дерева.", [
      "Подпись поверх фото", ".card { position: relative; }\n.image { position: relative; z-index: 0; }\n.badge { position: absolute; top: 8px; right: 8px; z-index: 1; }",
      "Позиция определяет пересечение, индекс — внешний вид в месте пересечения.", "Числа достаточно малы и понятны.",
    ]),
    markupSection("css", "boundary", "Родитель ограничивает потомка", "Свойства transform, opacity меньше 1 и isolation:isolate могут создать собственный контекст. Соседи сравнивают целые контексты. Потомок с 999 не перепрыгивает соседний контейнер, если контекст родителя находится ниже.", [
      "Бейдж и промо-слой", ".tile { position: relative; isolation: isolate; z-index: 1; }\n.badge { position: absolute; z-index: 99; }\n.promo { position: relative; z-index: 2; }",
      "Сначала сравниваются .tile и .promo.", "Внутри .tile значение 99 остаётся локальным.",
    ]),
    markupSection("css", "top", "Когда нужен верхний слой", "Модальный dialog, открытый через showModal(), попадает в верхний слой браузера. Это полезно, когда элемент должен лежать над обычным деревом и управлять фокусом. Изменение одного z-index не даёт модальной семантики.", [
      "Фон нативного диалога", "dialog::backdrop { background: rgb(16 25 43 / 55%); }\ndialog { border: 0; padding: 20px; }",
      "Псевдоэлемент оформляет фон поверх страницы.", "Положение в верхнем слое зависит от способа открытия.",
    ]),
    { id: 'preview', title: 'В браузере', blocks: [
      { kind: 'preview', title: "Посмотреть порядок пересекающихся карточек",
        html: "<div class=\"tile\">Карточка<span>Локальный z-index: 99</span></div><div class=\"promo\">Соседний слой: 2</div>",
        css: "body{font:16px system-ui;background:#edf3ff;color:#152239;padding:1rem}.tile{position:relative;isolation:isolate;z-index:1;background:#c1d7ff;width:220px;height:120px;padding:12px}.tile span{position:absolute;z-index:99;right:0;bottom:15px;background:#ffe19c;padding:8px}.promo{position:relative;z-index:2;margin:-54px 0 0 70px;background:#314f8b;color:white;width:200px;padding:14px}" },
    ] },
  ],
  mistakes: [
    { title: "Увеличивать индекс потомка без проверки родителя", explanation: "Найдите ближайшие контексты и сравните их уровни." },
    { title: "Считать position:fixed эквивалентом модального окна", explanation: "Модальность и верхний слой определяются браузерным поведением, включая фокус." },
  ],
  cheatSheet: ["Уровни сравниваются внутри одного контекста.","Потомок не выходит из контекста порядком z-index.","Нативный модальный dialog использует верхний слой."],
  questions: [
    single("sprite", "Какая запись сама создаёт контекст наложения?", ["isolation:isolate","padding:8px","color:red"], 0, "isolation изолирует содержимое в отдельном контексте."),
    single("separate", "У родителя A z-index:1, у его потомка 999, у соседнего B z-index:2. Кто сверху при пересечении?", ["B","Потомок A","Страница всегда покажет последний тег"], 0, "Родительские уровни важнее внутренних."),
    multiple("transform", "Какие вычисленные значения могут создать контекст?", ["transform со значением, отличным от none","opacity:0.9","margin:0","font-size:20px"], [0,1], "Transform и неполная прозрачность создают собственный контекст."),
    single("modal", "Как открыть нативный dialog в верхнем слое модально?", ["showModal()","Установить только z-index","Поменять font-weight"], 0, "showModal помещает окно в модальный верхний слой."),
    single("debug", "Что проверить первым, когда z-index:999 не помог?", ["Контексты родителей и пересечение геометрии","Увеличить до 99999","Добавить CSS-переменную"], 0, "Диагностика начинается с контекстов и реального перекрытия."),
  ],
  interview: [
    { question: "Почему меню с большим z-index расположилось под шапкой?",
      answer: "Меню могло оказаться внутри нижележащего контекста своего родителя.",
      criteria: ["Назовите свойства, которые проверите на предке, и безопасное изменение структуры."], mistakeTitles: ["Увеличивать индекс потомка без проверки родителя"] },
    { question: "Почему верхний слой не равен z-index:9999?",
      answer: "Верхний слой управляется браузером отдельно от обычного дерева контекстов.",
      criteria: ["Сравните show() и showModal(), включая взаимодействие с фоном."], mistakeTitles: ["Считать position:fixed эквивалентом модального окна"] },
  ],
  sources: [
    { label: "MDN · Stacking context", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Positioned_layout/Stacking_context" },
    { label: "WHATWG · Dialog", url: "https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element" },
  ],
} satisfies Omit<ReadyLesson, 'order'>

export const tasks = [
  markupExercise("css-stack-card-badge", "Бейдж над фото", "beginner", "В .tile два перекрывающихся слоя .photo и .badge. Сделайте бейдж видимым сверху в области пересечения, оба остаются внутри карточки.",
    ["Badge видим первым в точке пересечения.","Пересечение осталось, элементы внутри карточки."], "Разместите бейдж в верхнем правом углу над общим слоем фото.",
    { language: "css", code: ".tile { position: relative; }\n.photo { position: absolute; inset: 0; z-index: 0; }\n.badge { position: absolute; top: 0; right: 0; z-index: 1; }" },
    "Геометрия пересекается, каскад слоёв ставит бейдж выше."),
  markupExercise("css-stack-modal-map", "Приоритет панели фильтров", "basic", "На панели .stage перекройте .sidebar блоком .popup в общей точке. Сайдбар остаётся видим в свободной области.",
    ["Оба слоя остаются на экране и реально пересекаются.","В общей точке верхний элемент принадлежит .popup."], "Сравните индексы непосредственных слоёв.",
    { language: "css", code: ".stage { position: relative; }\n.sidebar { position: absolute; left: 0; top: 0; z-index: 1; }\n.popup { position: absolute; left: 50px; top: 0; z-index: 2; }" },
    "Результат виден при проверке порядка отрисовки слоёв."),
  markupExercise("css-stack-debug-repro", "Разбор наложения в DevTools", "challenge", "Объясните перекрытие меню предком шапки, даже если у меню локальный индекс 99. Продемонстрируйте изменение на уровне двух соседних слоёв.",
    ["Объяснена граница контекста.","Исправление видно при сохранении наложения."], "Найдите, на каком уровне сравниваются siblings.",
    { language: "css", code: ".toolbar { isolation: isolate; position: relative; z-index: 3; }\n.menu { position: absolute; z-index: 1; }\n.banner { position: relative; z-index: 2; }" },
    "Приоритет контейнера toolbar выше приоритета banner. Локальный индекс меню не сравнивается напрямую с banner."),
]
