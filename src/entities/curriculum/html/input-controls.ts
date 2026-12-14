import { markupSection, single, multiple } from '../material'
import { markupExercise } from '../markup-exercise'
import type { ReadyLesson } from '../model'

export const lesson = {
  id: "input-controls", status: 'ready', title: "Поля ввода и отправляемые данные",
  description: "Подбирайте тип, имя и автозаполнение для каждого поля формы.",
  durationMinutes: 25, difficulty: "basic", keywords: ["input","autocomplete","inputmode","formdata","disabled","readonly","select"],
  prerequisites: [{ moduleId: "html", lessonId: "forms" }],
  related: [{ moduleId: "html", lessonId: "constraint-validation" }, { moduleId: "html", lessonId: "accessible-names" }],
  objectives: ["Различать ввод, удобную клавиатуру и формат данных.","Прогнозировать состав FormData.","Использовать автозаполнение и подписи."],
  sections: [
    markupSection("xml", "contact", "Подходящая клавиатура и семантика", "Почта, телефон и пароль имеют специальные типы. type=tel не навязывает формат. Почтовый индекс или код могут начинаться с нуля, поэтому остаются текстом. inputmode влияет на клавиатуру, а autocomplete объясняет, какие данные ожидаются.", [
      "Контакты доставки", "<label>Телефон <input type=\"tel\" name=\"phone\" autocomplete=\"tel\"></label>\n<label>Индекс <input name=\"zip\" inputmode=\"numeric\" autocomplete=\"postal-code\"></label>",
      "Телефон может содержать +.", "Текстовый индекс хранит ведущий ноль.",
    ]),
    markupSection("xml", "data", "Что включается в отправку", "Отправляются имена и значения доступных элементов формы. disabled исключается, readonly с именем остаётся. Неотмеченные checkbox и radio отсутствуют. У отмеченного checkbox без value обычно получается on, поэтому задавайте нужное значение явно.", [
      "Сведения о доставке", "<form>\n  <label>Заказ <input name=\"order\" value=\"A-17\" readonly></label>\n  <label>Купон <input name=\"coupon\" value=\"TEST\" disabled></label>\n  <label><input type=\"checkbox\" name=\"gift\" value=\"yes\"> Подарок</label>\n</form>",
      "order попадёт в FormData.", "coupon и неотмеченный gift отсутствуют.",
    ]),
    markupSection("xml", "controls", "Предсказуемые кнопки и выбор", "У button в форме по умолчанию тип submit. Для локального действия задайте type=button. select передаёт value выбранного option. Группы полей получают название через fieldset и legend.", [
      "Редактор способа получения", "<form>\n  <label>Получение\n    <select name=\"delivery\">\n      <option value=\"pickup\">Самовывоз</option>\n      <option value=\"courier\">Курьер</option>\n    </select>\n  </label>\n  <button type=\"button\">Показать условия</button>\n  <button type=\"submit\">Сохранить</button>\n</form>",
      "Текст варианта отделён от отправляемого значения.", "Открытие условий не отправляет форму.",
    ]),
    { id: 'preview', title: 'В браузере', blocks: [
      { kind: 'preview', title: "Сравнить подписанное и неподписанное поле",
        html: "<form><p><label for=\"good\">Почта</label> <input id=\"good\" name=\"email\" autocomplete=\"email\"></p><p><input placeholder=\"Почта\" name=\"other\"></p></form>",
        css: "body{font:16px system-ui;color:#17233a;background:#edf3ff;padding:1rem} input{max-width:100%;margin:.25rem;padding:.5rem} label{display:inline-block}" },
    ] },
  ],
  mistakes: [
    { title: "Хранить индекс как число", explanation: "Арифметика для индекса не нужна. Текст с цифровой клавиатурой сохраняет формат." },
    { title: "Отключать поле, которое должно отправляться", explanation: "disabled исключает значение. Для неизменяемого текстового поля подходит readonly." },
  ],
  cheatSheet: ["type описывает данные, inputmode помогает вводу.","name нужен для отправки.","readonly и disabled по-разному влияют на FormData."],
  questions: [
    single("zip", "Как сохранить 001105 как введённый индекс?", ["Текстовое поле с inputmode=numeric","type=number для арифметики","type=range"], 0, "Индекс является строковым идентификатором."),
    multiple("formdata", "Что попадёт в FormData при наличии имени?", ["readonly текстовое поле","disabled поле","отмеченный checkbox","неотмеченный checkbox"], [0,2], "Отключённые и неотмеченные поля исключаются."),
    single("select", "Какое значение передаст <option value=\"pickup\">Самовывоз</option>?", ["Самовывоз","pickup","name"], 1, "value отделяет код от отображаемой подписи."),
    single("button", "Что нужно несохраняющей кнопке внутри формы?", ["type=\"button\"","readonly","autocomplete=\"off\""], 0, "Явный тип предупреждает случайную отправку."),
    single("auth", "Какой токен автозаполнения подходит существующему паролю при входе?", ["new-password","current-password","one-time-code"], 1, "current-password используется для имеющегося пароля."),
  ],
  interview: [
    { question: "Чем inputmode отличается от type на числовом индексе?",
      answer: "inputmode подсказывает экранную клавиатуру. type задаёт семантику и может влиять на встроенную проверку.",
      criteria: ["Покажите на индексе с ведущим нулём, почему числовое значение меняет смысл."], mistakeTitles: ["Хранить индекс как число"] },
    { question: "Почему значение отображается, но в FormData его нет?",
      answer: "Причины включают отсутствие name, disabled или отсутствие отметки у checkbox.",
      criteria: ["Для readonly и disabled сравните состав FormData и наблюдаемое поведение клавиатуры."], mistakeTitles: ["Отключать поле, которое должно отправляться"] },
  ],
  sources: [
    { label: "WHATWG · Form controls", url: "https://html.spec.whatwg.org/multipage/form-control-infrastructure.html" },
    { label: "W3C WAI · Labeling controls", url: "https://www.w3.org/WAI/tutorials/forms/labels/" },
  ],
} satisfies Omit<ReadyLesson, 'order'>

export const tasks = [
  markupExercise("html-controls-signin", "Поля формы входа", "beginner", "Разметьте форму с «Почта» и «Пароль». Имена email и password используются при отправке. У поля пароля должен быть правильный токен для уже существующего пароля.",
    ["Оба поля имеют связанные видимые подписи и подходящие типы.","FormData содержит оба имени, пароль использует автозаполнение текущего пароля."], "У type и autocomplete разные роли.",
    { language: "xml", code: "<form><label>Почта <input type=\"email\" name=\"email\" autocomplete=\"email\"></label><label>Пароль <input type=\"password\" name=\"password\" autocomplete=\"current-password\"></label><button type=\"submit\">Войти</button></form>" },
    "Связанные label дают имя полям. Атрибуты type и autocomplete поддерживают ввод."),
  markupExercise("html-controls-postcode", "Индекс получателя", "basic", "Разметьте поле «Индекс» с именем zip и начальным значением 001105. Оно должно подсказывать цифровую клавиатуру и почтовое автозаполнение.",
    ["Поле остаётся текстовым и сохраняет ведущие нули в FormData.","Есть подпись и подсказки для клавиатуры и автозаполнения."], "Не превращайте почтовый индекс в number.",
    { language: "xml", code: "<form><label>Индекс <input name=\"zip\" value=\"001105\" inputmode=\"numeric\" autocomplete=\"postal-code\"></label></form>" },
    "Браузер сохраняет строковое значение индекса."),
  markupExercise("html-controls-order-payload", "Состав данных заказа", "challenge", "Дайте номеру order значение A-17, доступное при отправке, без свободного редактирования. Поле coupon временно выключено. Флаг gift необязательный, передаёт yes только когда отмечен.",
    ["Начальная FormData содержит order, не содержит coupon и gift.","Отметка флага добавляет gift=yes. Поля понятно именованы."], "Сравните поведения readonly, disabled и checkbox.",
    { language: "xml", code: "<form><label>Заказ <input name=\"order\" value=\"A-17\" readonly></label><label>Купон <input name=\"coupon\" disabled></label><label><input type=\"checkbox\" name=\"gift\" value=\"yes\">Подарок</label></form>" },
    "Один элемент остаётся успешным контролом, а второй и неотмеченный флаг исключаются."),
]
