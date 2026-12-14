import { markupSection, multiple, single } from '../material'
import { markupExercise } from '../markup-exercise'
import type { ReadyLesson } from '../model'

export const lesson = {
  id: "constraint-validation", status: 'ready', title: "Встроенная валидация форм",
  description: "Настраивайте ограничения, проверяйте границы и объясняйте ошибки.",
  durationMinutes: 25, difficulty: "basic", keywords: ["constraint validation","pattern","validity","required"],
  prerequisites: [{ moduleId: "html", lessonId: "input-controls" }],
  related: [{ moduleId: "html", lessonId: "accessible-names" }, { moduleId: "javascript-advanced", lessonId: "event-routing" }],
  objectives: ["Проверять формат, диапазон и шаг.","Различать checkValidity и reportValidity.","Отделять встроенные ограничения от проверки на сервере."],
  sections: [
    markupSection("xml", "values", "Границы и шаг", "required запрещает пустой ввод. У числового поля min и max включают границы. step отсчитывается от базы, например min. При min=1 и step=2 допустимы 1, 3, 5.", [
      "Нечётная партия товара", "<label>Партия <input name=\"batch\" type=\"number\" min=\"1\" max=\"9\" step=\"2\" required></label>",
      "2 внутри диапазона, но не попадает в допустимый шаг.", "1 и 9 допустимы.",
    ]),
    markupSection("xml", "pattern", "Шаблон и объяснение", "У поддерживаемых текстовых типов pattern сопоставляется со всем непустым значением. required нужен отдельно. Видимая инструкция объясняет формат до ошибки.", [
      "Номер заявки", "<label for=\"ticket\">Номер заявки</label><input id=\"ticket\" name=\"ticket\" pattern=\"[A-Z]{2}[0-9]{4}\" required aria-describedby=\"format\"><p id=\"format\">Две заглавные латинские буквы и четыре цифры, например AB1234.</p>",
      "Пробелы вокруг номера не соответствуют шаблону.", "Текст формата доступен через описание.",
    ]),
    markupSection("xml", "states", "Проверка и отправка", "checkValidity сообщает результат без вывода нативной подсказки, reportValidity также сообщает пользователю о проблеме. Обычная попытка отправки проходит ограничения; вызов form.submit() пропускает интерактивную проверку. Сервер самостоятельно проверяет входные данные.", [
      "Проверка формы из DevTools", "<form id=\"booking\"><label>Почта <input type=\"email\" name=\"email\" required></label><button>Подтвердить</button></form>",
      "Сравните checkValidity() до и после ввода адреса.", "Сопоставьте результаты с reportValidity() и обычной кнопкой отправки в локальной странице.",
    ]),
    { id: 'preview', title: 'В браузере', blocks: [
      { kind: 'preview', title: "Попробовать ограничения формы",
        html: "<form><label>Номер заявки <input name=\"code\" required pattern=\"[A-Z]{2}[0-9]{4}\" placeholder=\"AB1234\"></label><p>Пустое поле и ab1234 не проходят проверку.</p><button>Проверить форму</button></form>",
        css: "body{font:16px system-ui;color:#17233a;background:#edf3ff;padding:1rem} input,button{padding:.5rem}input{max-width:100%}input:focus:invalid{outline:2px solid #a1324a}" },
    ] },
  ],
  mistakes: [
    { title: "Считать pattern проверкой непустоты", explanation: "Пустой ввод допустим без required." },
    { title: "Полагаться на встроенную проверку для защиты сервера", explanation: "Сервер принимает HTTP-запрос независимо от того, прошёл ли пользователь обычную форму." },
  ],
  cheatSheet: ["required и формат отвечают за разные ошибки.","Проверьте обе границы и значение между шагами.","Сервер проверяет свои входные данные."],
  questions: [
    multiple("step", "Какие значения допустимы при min=1, max=6, step=2?", ["1","2","5","6"], [0,2], "Допустимый шаг отсчитывается от min."),
    single("empty", "Как закрыть пустой ввод при наличии pattern?", ["required","autocomplete","inputmode"], 0, "pattern не заменяет required."),
    single("full", "Как поведёт себя pattern=\"[0-9]{4}\" со значением ABC1234?", ["Пройдёт по подстроке","Отклонит","Разрешит только после blur"], 1, "Шаблон относится ко всему непустому значению."),
    single("report", "Что отличает reportValidity от checkValidity?", ["Может показать подсказку пользователю","Отправляет запрос","Убирает все ошибки"], 0, "reportValidity запускает отображение ошибок, если браузер их не отменил."),
    single("server-check", "Где повторно проверять допустимость заказа?", ["На сервере","Только в CSS","Только в DevTools"], 0, "Сервер независимо проверяет запрос."),
  ],
  interview: [
    { question: "Почему поле с pattern принимает пустую строку?",
      answer: "Шаблон проверяет непустое значение, требование непустоты задаётся required.",
      criteria: ["Назовите полезный случай необязательного поля и по одному допустимому и недопустимому значению."], mistakeTitles: ["Считать pattern проверкой непустоты"] },
    { question: "Зачем проверка заказа на сервере, если форма валидна?",
      answer: "Браузер даёт обратную связь, а HTTP-запрос может быть отправлен другим способом.",
      criteria: ["Отдельно опишите сообщение пользователю и отклонение невыполнимого заказа на сервере."], mistakeTitles: ["Полагаться на встроенную проверку для защиты сервера"] },
  ],
  sources: [
    { label: "WHATWG · Constraint validation", url: "https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constraints" },
    { label: "MDN · Constraint validation", url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation" },
  ],
} satisfies Omit<ReadyLesson, 'order'>

export const tasks = [
  markupExercise("html-validation-quantity", "Границы заказа", "beginner", "Разметьте обязательное поле quantity с подписью. Оно принимает целые числа от 2 до 6 включительно.",
    ["Пустое, 1, 2.5 и 7 отклонены.","2, 4 и 6 допустимы."], "Проверьте обе границы и шаг.",
    { language: "xml", code: "<form><label>Количество <input name=\"quantity\" type=\"number\" min=\"2\" max=\"6\" step=\"1\" required></label></form>" },
    "Нативные ограничения различают пустое значение, выход из диапазона и неверный шаг."),
  markupExercise("html-validation-invite", "Формат кода приглашения", "basic", "Сделайте обязательное поле invite. Допустима ровно пара заглавных латинских букв и четыре цифры. Покажите формат рядом с полем и свяжите подсказку с ним.",
    ["AB1234 и ZZ0000 допустимы, пустой, ab1234 и XX12345 отклонены.","У поля есть имя и связанное описание."], "У шаблона одна часть для букв и другая для цифр. Используйте aria-describedby для текста рядом.",
    { language: "xml", code: "<form><label for=\"invite\">Код приглашения</label><input id=\"invite\" name=\"invite\" required pattern=\"[A-Z]{2}[0-9]{4}\" aria-describedby=\"format\"><p id=\"format\">Две заглавные латинские буквы и четыре цифры.</p></form>" },
    "Подпись именует поле, описание объясняет формат, required закрывает пустой ввод."),
  markupExercise("html-validation-booking-review", "Граница проверки брони", "challenge", "Сравните checkValidity и reportValidity на неполной форме брони. Объясните, где проверяется наличие мест.",
    ["Записаны результаты для пустого ввода и валидного заказа.","Наличие мест проверяется на сервере."], "Разделите правила формата и доступность самой брони.",
    { language: "xml", code: "<form id=\"booking\"><label>Дата <input name=\"date\" type=\"date\" required></label><label>Места <input name=\"seats\" type=\"number\" min=\"1\" max=\"4\" required></label><button>Забронировать</button></form>" },
    "У пустой формы checkValidity() даёт false, reportValidity() дополнительно помогает найти неверное поле. Валидный ввод не гарантирует наличие мест."),
]
