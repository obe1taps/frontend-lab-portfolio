import { markupSection, single, multiple } from '../material'
import { markupExercise } from '../markup-exercise'
import type { ReadyLesson } from '../model'

export const lesson = {
  id: "motion-preferences", status: 'ready', title: "Доступное движение и отладка анимаций",
  description: "Управляйте движением по системной настройке и делайте его необязательным для понимания интерфейса.",
  durationMinutes: 25, difficulty: "basic", keywords: ["prefers-reduced-motion","animations","transform","reduced motion","accessibility","DevTools"],
  prerequisites: [{ moduleId: "css", lessonId: "motion" }, { moduleId: "css", lessonId: "responsive-layout" }],
  related: [{ moduleId: "css", lessonId: "pseudo-selectors" }, { moduleId: "css", lessonId: "organization" }],
  objectives: ["Сохранять информацию при отключённой анимации.","Выбирать ограниченный набор переходов.","Проверять normal и reduce в браузере."],
  sections: [
    markupSection("css", "transform", "Движение без перераскладки", "transform изменяет визуальное положение или форму коробки без пересчёта места соседей. Переход на выбранном свойстве удобен для короткой реакции. transition:all затрагивает и изменения, которые пользователь не ожидал.", [
      "Короткий подъём карточки", ".card { transition:transform 160ms ease; }\n.card:hover { transform:translateY(-2px); }",
      "Соседняя карточка сохраняет положение.", "Переход ограничен одним свойством.",
    ]),
    markupSection("css", "preference", "Системный запрос reduce", "prefers-reduced-motion: reduce сообщает, что пользователь предпочитает меньше движения. Уберите необязательные перемещения, прокрутку и циклы. Состояние можно передать текстом, рамкой или мгновенной сменой цвета.", [
      "Уведомление остаётся видимым", ".notice { animation:arrive 180ms ease-out; }\n@keyframes arrive { from { opacity:.4; transform:translateY(4px); } to { opacity:1; transform:none; } }\n@media (prefers-reduced-motion:reduce) { .notice { animation:none; } }",
      "В конечном состоянии содержимое читаемо.", "В reduce текст виден сразу.",
    ]),
    markupSection("css", "inspect", "Проверка двух условий", "В DevTools можно эмулировать reduce и смотреть вычисленное animation-name или transition-duration. Проверьте обе настройки на одном элементе и убедитесь, что смысл и фокус сохраняются. Для обязательного статуса используйте текст.", [
      "Прогресс отправки без обязательного движения", ".sending { color:#233d68; }\n@media (prefers-reduced-motion:no-preference) { .sending { animation: pulse 450ms ease-out; } }\n@keyframes pulse { from { opacity:.6; } to { opacity:1; } }",
      "При отключённом движении виден исходный статус.", "В обычном режиме движение кратковременное.",
    ]),
  ],
  mistakes: [
    { title: "Прятать текст до окончания анимации", explanation: "Основное состояние должно быть видимо даже после отмены движения." },
    { title: "Выбирать transition:all без цели", explanation: "Перечислите свойства, изменения которых ожидает пользователь." },
  ],
  cheatSheet: ["Движение помогает, когда подчёркивает знакомое изменение.","reduce оставляет смысл без перемещения.","Проверяйте фокус, статус и оба режима."],
  questions: [
    single("property", "Что ограничивает переход изменением transform?", ["transition-property:transform","transition-property:all","overflow:hidden"], 0, "Целевое свойство ограничивает эффект."),
    single("reduce", "Какое условие реагирует на системную настройку?", ["prefers-reduced-motion:reduce","hover:none","max-width:375px"], 0, "Настройка движения задаётся отдельным медиавыражением."),
    single("feedback", "Что должно остаться после отключения анимации сохранения?", ["Текст или другой понятный статус","Обязательно скрытый до окончания текст","Только синяя вспышка"], 0, "Смысл состояния не зависит от анимации."),
    single("flow", "Сдвигает ли translate соседей в обычном потоке?", ["Нет, коробка занимает прежнее место","Да, заново раскладывает всех","Только если движение длиннее 1s"], 0, "Transform меняет визуальный результат."),
    multiple("verify", "Какие проверки полезны для движения?", ["Обычная настройка","Эмуляция reduce","Клавиатурный фокус","Только размер CSS"], [0,1,2], "Эффект должен оставаться доступным во всех режимах."),
  ],
  interview: [
    { question: "Как сообщить о сохранении пользователю с reduce?",
      answer: "Показать конечное состояние и текст сразу, сократить или убрать необязательное движение.",
      criteria: ["Опишите, как проверить значение animation-name и доступность сообщения."], mistakeTitles: ["Прятать текст до окончания анимации"] },
    { question: "Как выбрать свойство для короткого подъёма карточки?",
      answer: "Transform передаёт визуальное смещение без изменения места соседей.",
      criteria: ["Назовите допустимое визуальное перекрытие и как его проверить в каталоге."], mistakeTitles: ["Выбирать transition:all без цели"] },
  ],
  sources: [
    { label: "W3C · Media Queries Level 5", url: "https://www.w3.org/TR/mediaqueries-5/#prefers-reduced-motion" },
    { label: "W3C · CSS Transforms", url: "https://www.w3.org/TR/css-transforms-1/" },
  ],
} satisfies Omit<ReadyLesson, 'order'>

export const tasks = [
  markupExercise("css-reduced-delivery-status", "Статус отправки с настройкой движения", "beginner", "Сделайте появление .status коротким в обычном режиме. При системном уменьшении движения текст виден сразу без анимации. Сравните два режима DevTools.",
    ["Обычный режим применяет краткий эффект.","При reduce статус виден сразу, эффект отключён."], "Оставьте явный стилистический блок для reduce.",
    { language: "css", code: ".status { animation:show 180ms ease-out; }\n@keyframes show { from { opacity:.5; } to { opacity:1; } }\n@media (prefers-reduced-motion:reduce) { .status { animation:none; } }" },
    "Потребуется ручное переключение настройки. Браузерная имитация использует Rendering в DevTools."),
  markupExercise("css-reduced-cta-shift", "Короткая реакция кнопки", "basic", "Добавьте подъём .cta на 2px при наведении и видимый клавиатурный фокус. Снизьте движение по системной настройке, сохранив реакцию цветом.",
    ["Проверено наведение, клавиатура и reduce.","Соседняя кнопка не смещается."], "Разведите визуальное движение и обратную связь.",
    { language: "css", code: " .cta { transition:transform 140ms ease; }\n.cta:hover { transform:translateY(-2px); background:#dbeafe; }\n.cta:focus-visible { outline:3px solid #1359ad; }\n@media (prefers-reduced-motion:reduce) { .cta { transition:none; } .cta:hover { transform:none; } }" },
    "Наведение остаётся различимым, клавиатурный фокус не зависит от анимации."),
  markupExercise("css-reduced-motion-analysis", "Аудит движения дашборда", "challenge", "Воспроизведите краткий переход статуса и проверьте, почему transition:all усложняет диагностику. Задокументируйте сокращение движения, вариант без перехода и сохранение статуса.",
    ["Список переходящих свойств явно ограничен.","Проверены оба режима и сохранение текста."], "Начните с Computed и Rendering в DevTools.",
    { language: "css", code: ".status { transition:background-color 120ms ease; }\n.status[data-state='saved'] { background-color:#dbeafe; }\n@media (prefers-reduced-motion:reduce) { .status { transition:none; } }" },
    "Остаётся понятный текстовый статус, действие стиля локализовано."),
]
