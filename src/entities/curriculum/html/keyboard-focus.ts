import { markupSection, multiple, single } from '../material'
import { markupExercise } from '../markup-exercise'
import type { ReadyLesson } from '../model'

export const lesson = {
  id: "keyboard-focus", status: 'ready', title: "Клавиатура и управление фокусом",
  description: "Проверяйте логичный обход, ссылку пропуска и поведение диалога.",
  durationMinutes: 25, difficulty: "basic", keywords: ["keyboard","focus","skip link","tabindex","dialog"],
  prerequisites: [{ moduleId: "html", lessonId: "links-lists" }, { moduleId: "html", lessonId: "forms" }],
  related: [{ moduleId: "html", lessonId: "accessible-names" }, { moduleId: "css", lessonId: "type-and-states" }],
  objectives: ["Предсказывать последовательность клавиатурного обхода.","Различать tabindex 0 и -1.","Проверять вход и выход из модального диалога."],
  sections: [
    markupSection("xml", "order", "Сначала правильный документ", "В обычном порядке Tab следует DOM-порядку нативных интерактивных элементов. Положительные tabindex обгоняют естественный порядок. -1 оставляет возможность программного фокуса вне обычного обхода.", [
      "Поиск перед действиями", "<label>Поиск <input name=\"q\"></label><button type=\"button\">Найти</button><a href=\"/help\">Справка</a>",
      "Пройдите три элемента с Tab и обратно с Shift+Tab.", "Порядок соответствует чтению сверху вниз.",
    ]),
    markupSection("xml", "skip", "Обход повторяющейся навигации", "Ссылка пропуска должна быть ранним фокусируемым элементом, становиться видимой при фокусе и вести к уникальному фрагменту. tabindex=-1 даёт цели способность принять фокус при необходимости, сохраняя обычный порядок Tab.", [
      "Перейти к основному содержимому", "<a class=\"skip\" href=\"#content\">К содержанию</a><nav aria-label=\"Разделы\"><a href=\"/catalog\">Каталог</a></nav><main id=\"content\" tabindex=\"-1\"><h1>Карточки</h1><a href=\"/orders\">Заказы</a></main>",
      "Ссылка получает фокус перед меню.", "Проверьте следующий Tab после перехода.",
    ]),
    markupSection("xml", "dialog", "Модальный диалог и возврат", "Нативный dialog, вызванный через showModal(), делает фон неинтерактивным. Дайте окну имя и кнопку закрытия, проверяйте Escape и возврат фокуса. Форма method=dialog закрывает окно вместо отправки данных.", [
      "Окно справки", "<button id=\"open\" type=\"button\">Открыть справку</button><dialog id=\"help\" aria-labelledby=\"help-title\"><h2 id=\"help-title\">Справка</h2><form method=\"dialog\"><button>Закрыть</button></form></dialog>",
      "В отдельном документе вызовите showModal() из обработчика кнопки.", "Перед закрытием и после него проверьте document.activeElement.",
    ]),
  ],
  mistakes: [
    { title: "Исправлять порядок положительным tabindex", explanation: "Меняйте порядок исходных элементов или отдельный сценарий программного фокуса." },
    { title: "Оставлять пользователя без выхода из окна", explanation: "Предусмотрите закрытие с клавиатуры и понятное место возврата фокуса." },
  ],
  cheatSheet: ["Tab и Shift+Tab проверяют реальную последовательность.","Для модального окна проверьте вход, Escape и возврат.","Видимый фокус остаётся важен в любой теме."],
  questions: [
    multiple("native", "Какие элементы обычно участвуют в Tab без добавления tabindex?", ["Активная кнопка","Ссылка с href","Обычный div","label без фокусируемого потомка"], [0,1], "Кнопки и ссылки поддерживают клавиатуру."),
    single("minus", "Что означает tabindex=\"-1\"?", ["Допустим программный фокус, обычный Tab пропускает элемент","Первый при Tab","Фокус полностью запрещён"], 0, "-1 исключает последовательный обход."),
    single("order", "Как исправить неправильную последовательность Tab у обычных полей?", ["Переставить поля в DOM по смыслу","Поставить всем tabindex=2","Только поменять CSS order"], 0, "DOM-порядок определяет обычный обход."),
    single("modal", "Какой метод делает нативный dialog модальным?", ["showModal()","show()","focus()"], 0, "showModal помещает окно в модальный режим."),
    single("return", "Куда вернуть фокус после закрытия, если кнопка открытия осталась и задача не требует другого продолжения?", ["К кнопке открытия","В начало адресной строки","На произвольный заголовок"], 0, "Первоначальный элемент сохраняет контекст."),
  ],
  interview: [
    { question: "Что не так с положительным tabindex для исправления визуального порядка?",
      answer: "Положительные значения создают приоритет вне естественной DOM-последовательности и могут обогнать остальные контроли.",
      criteria: ["Объясните, как проверить Tab и Shift+Tab после изменения разметки."], mistakeTitles: ["Исправлять порядок положительным tabindex"] },
    { question: "Как проверяете доступность модального окна вручную?",
      answer: "Проверяю имя, начальный фокус, ограничение взаимодействия с фоном, закрытие и возврат.",
      criteria: ["Опишите поведение Escape и случай, когда кнопка открытия была удалена из DOM."], mistakeTitles: ["Оставлять пользователя без выхода из окна"] },
  ],
  sources: [
    { label: "W3C APG · Keyboard interface", url: "https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/" },
    { label: "W3C APG · Modal dialog", url: "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/" },
  ],
} satisfies Omit<ReadyLesson, 'order'>

export const tasks = [
  markupExercise("html-focus-skip", "Обход меню каталога", "beginner", "Сделайте раннюю ссылку «К содержанию», ведущую к основному блоку #content, и разместите меню со ссылкой «Каталог» перед основным содержимым.",
    ["Первая ссылка ведёт к существующему main.","Порядок доступен без положительных tabindex."], "Оставьте ссылку перед nav. У цели допустим tabindex=-1.",
    { language: "xml", code: "<a href=\"#content\">К содержанию</a><nav aria-label=\"Разделы\"><a href=\"/catalog\">Каталог</a></nav><main id=\"content\" tabindex=\"-1\"><h1>Список товаров</h1><a href=\"/orders\">Заказы</a></main>" },
    "Текстовая ссылка остаётся ранней клавиатурной остановкой и ведёт сразу к содержимому."),
  markupExercise("html-focus-native-actions", "Порядок формы фильтра", "basic", "В одной форме расположите по смыслу поле поиска query и кнопку «Найти». После формы разместите ссылку «Справка» на /help. Все три доступны штатным обходом.",
    ["Порядок нативных элементов — поле, кнопка, ссылка.","Разметка сохраняет этот порядок без положительных tabindex."], "Проверьте исходную последовательность в документе.",
    { language: "xml", code: "<form><label>Поиск <input name=\"query\"></label><button>Найти</button></form><a href=\"/help\">Справка</a>" },
    "Последовательность кодируется разметкой и сохраняется при обратном обходе."),
  markupExercise("html-focus-dialog", "Маршрут фокуса диалога", "challenge", "В отдельном HTML-документе откройте модальное окно справки кнопкой. Проверьте имя, отсутствие перехода к элементам фона, Escape и возврат на кнопку.",
    ["Окно открывается клавиатурой и имеет имя.","Escape закрывает окно и возвращает фокус."], "Нативный dialog поддерживает showModal() и форму method=dialog.",
    { language: "xml", code: "<button id=\"open\" type=\"button\">Открыть справку</button><dialog id=\"help\" aria-labelledby=\"help-title\"><h2 id=\"help-title\">Справка</h2><form method=\"dialog\"><button>Закрыть</button></form></dialog>\n<script>\n  const dialog = document.querySelector('#help')\n  document.querySelector('#open').addEventListener('click', () => dialog.showModal())\n</script>" },
    "Изолированный предпросмотр не запускает сценарии. Проверьте нативное окно в обычном браузере."),
]
