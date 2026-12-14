import { markupSection, single, multiple } from '../material'
import { markupExercise } from '../markup-exercise'
import type { ReadyLesson } from '../model'

export const lesson = {
  id: "responsive-layout", status: 'ready', title: "Адаптивная вёрстка и Media Queries",
  description: "Переходите от базовой мобильной раскладки к широкому интерфейсу по потребности контента.",
  durationMinutes: 25, difficulty: "basic", keywords: ["responsive","mobile-first","media queries","viewport","breakpoint","адаптивность"],
  prerequisites: [{ moduleId: "css", lessonId: "grid-responsive" }, { moduleId: "css", lessonId: "sizing-units" }],
  related: [{ moduleId: "css", lessonId: "container-queries" }, { moduleId: "html", lessonId: "responsive-images" }],
  objectives: ["Строить базовую раскладку без медиавыражений.","Выбирать порог по содержимому.","Проверять ширину чуть ниже, на пороге и выше."],
  sections: [
    markupSection("css", "base", "Начинаем с маленькой области", "Сохраните доступ ко всем разделам на тесной ширине. Базовые правила управляют порядком и переносом. Медиавыражение с min-width дополняет их, когда рядом помещаются две колонки.", [
      "Панель настроек на узком и широком экране", ".settings { display: grid; gap: 12px; }\n@media (min-width: 700px) { .settings { grid-template-columns: 210px minmax(0,1fr); } }",
      "При 699px работает базовая одна колонка.", "При 700px новое правило уточняет сетку.",
    ]),
    markupSection("css", "threshold", "Выбираем ширину по данным", "Вместимость определяется минимальной шириной областей, зазором и отступами страницы. Проверьте длинные подписи и увеличение масштаба. Порог не обязан совпадать с конкретной моделью телефона.", [
      "Карточки, которым нужно 230px", ".listing { display:grid; gap:16px; }\n@media (min-width: 520px) { .listing { grid-template-columns: repeat(2,minmax(0,1fr)); } }",
      "Под ширину двух карточек зарезервированы 460px, промежуток и поля.", "Вложенная узкая колонка — повод рассмотреть Container Queries.",
    ]),
    markupSection("css", "capabilities", "Устройства ввода независимо от размера", "hover и pointer описывают основное устройство ввода. Экран может быть широким и сенсорным. Доступность не должна зависеть от наведения. Обязательные действия видны сразу.", [
      "Дополнительное выделение мышью", ".action:focus-visible { outline: 2px solid #1359ad; }\n@media (hover: hover) { .action:hover { background:#dce8f8; } }",
      "Клавиатурный фокус определён отдельно от hover.", "При сенсорном вводе основное действие остаётся доступным.",
    ]),
    { id: 'preview', title: 'В браузере', blocks: [
      { kind: 'preview', title: "Переключить ширину адаптивной панели",
        html: "<div class=\"settings\"><nav>Настройки · уведомления</nav><main>Параметры профиля</main></div>",
        css: "body{font:16px system-ui;background:#edf3ff;color:#152239;padding:1rem}.settings{display:grid;gap:12px}.settings>*{background:#c9dcff;padding:16px}@media (min-width:700px){.settings{grid-template-columns:210px minmax(0,1fr)}}" },
    ] },
  ],
  mistakes: [
    { title: "Выбирать пороги по списку устройств", explanation: "Проверяйте, когда данные перестают помещаться." },
    { title: "Прятать необходимое действие до hover", explanation: "Обязательное действие должно быть доступно клавиатуре и касанию." },
  ],
  cheatSheet: ["Сначала базовая раскладка.","Порог подбирается для содержимого.","Проверяйте три точки вокруг порога."],
  questions: [
    single("base", "При каком размере срабатывает min-width:700px?", ["700px и выше","Только ниже 700px","Только на сенсорном экране"], 0, "Минимальное условие включает границу."),
    single("reason", "Как выбирать порог для новой колонки?", ["По месту для содержимого и промежутков","Только по модели телефона","По размеру PNG"], 0, "Вместимость важнее категории устройства."),
    multiple("hover", "Какие сценарии нужно проверить независимо от hover?", ["Клавиатуру","Касание","Только скриншот"], [0,1], "Основные действия остаются доступны без наведения."),
    single("boundary", "Какие значения полезны вокруг порога 700px?", ["699, 700 и 701","Только 1440","Только 375"], 0, "Три значения обнаруживают ошибку на самой границе."),
    single("width", "Когда условия от viewport могут оказаться слишком грубыми?", ["Один компонент находится в широком и узком контейнерах в том же окне","Только когда нет HTML","Когда нужен alt изображения"], 0, "Для локального размера подходят запросы контейнера."),
  ],
  interview: [
    { question: "Как определить breakpoint для раздела настроек?",
      answer: "Измерить минимальную ширину меню и основной области, учесть зазоры, отступы и длинные подписи.",
      criteria: ["Опишите три ширины, на которых подтвердите результат."], mistakeTitles: ["Выбирать пороги по списку устройств"] },
    { question: "Почему hover нельзя считать признаком desktop?",
      answer: "Ширина окна и характеристики основного ввода независимы, есть широкие сенсорные устройства и клавиатура.",
      criteria: ["Назовите действие, которое должно оставаться доступным без hover, и как это проверить."], mistakeTitles: ["Прятать необходимое действие до hover"] },
  ],
  sources: [
    { label: "W3C · Media Queries", url: "https://www.w3.org/TR/mediaqueries-4/" },
  ],
} satisfies Omit<ReadyLesson, 'order'>

export const tasks = [
  markupExercise("css-responsive-settings", "Раскладка настроек", "beginner", "В .settings основной блок ниже меню до 699px включительно. С 700px меню слева, содержимое справа. На узкой ширине горизонтальной прокрутки страницы нет.",
    ["Перестройка происходит на границе.","На телефоне нет переполнения."], "Проверьте 699 и 700px.",
    { language: "css", code: ".settings { display:grid; gap:12px; }\n@media (min-width:700px) { .settings { grid-template-columns:180px minmax(0,1fr); } }" },
    "Базовая раскладка и один порог покрывают оба состояния."),
  markupExercise("css-responsive-landing-strip", "Карточки лендинга", "basic", "Три карточки .offers показаны одной колонкой при 375px, двумя при 768px и тремя при 960px. Карточки не меняют исходный порядок.",
    ["У каждого экрана ожидаемое количество колонок.","Границы карточек не пересекаются и не выходят за область."], "Сравните широкую панель и среднюю колонку.",
    { language: "css", code: ".offers { display:grid; gap:12px; }\n@media (min-width:640px) { .offers { grid-template-columns:repeat(2,minmax(0,1fr)); } }\n@media (min-width:900px) { .offers { grid-template-columns:repeat(3,minmax(0,1fr)); } }" },
    "Изменяются треки, а исходный порядок карточек остаётся."),
  markupExercise("css-responsive-input-states", "Действия на клавиатуре и тачскрине", "challenge", "У действия сохраните базовую читаемость, выделите клавиатурный фокус и добавьте необязательную визуальную реакцию на hover. Проверьте курсор, клавиатуру и имитацию сенсорного ввода.",
    ["Фокус виден без наведения.","Сенсорный режим не теряет ни подпись, ни действие."], "Вынесите hover-реакцию отдельно от доступности действия.",
    { language: "css", code: ".action { padding: .6rem 1rem; }\n.action:focus-visible { outline: 3px solid #1359ad; }\n@media (hover:hover) { .action:hover { background:#dce8f8; } }" },
    "Действие доступно в базовом стиле, а наведение лишь сообщает дополнительное состояние."),
]
