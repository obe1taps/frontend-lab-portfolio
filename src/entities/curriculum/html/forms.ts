import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson = {
  id: 'forms', status: 'ready', title: 'Формы: подписи и группы полей',
  description: 'Собирайте данные понятными полями и отделяйте браузерную проверку от серверной.',
  durationMinutes: 26, difficulty: 'basic', keywords: ['form', 'формы', 'input', 'label', 'required', 'validation', 'fieldset', 'name', 'min', 'pattern', 'встроенная валидация'],
  prerequisites: [{ moduleId: "html", lessonId: "semantics" }, { moduleId: "html", lessonId: "links-lists" }],
  objectives: ['Связывать подписи и элементы ввода.', 'Объяснять отправку именованных данных.', 'Выбирать встроенные ограничения и объяснять их пределы.'],
  sections: [
    markupSection('xml', 'labels', 'Поле, подпись и значение', 'Текст label связывается с id через for или оборачивает поле. name — имя отправляемого значения. placeholder служит примером, он исчезает при вводе и не заменяет устойчивую подпись. Выберите тип поля по данным: email, number, checkbox, select и textarea имеют разные назначения и клавиатурное поведение.', [
      'Поле почты с устойчивой подписью', '<form action="/signup" method="post">\n  <label for="email">Почта</label>\n  <input id="email" name="email" type="email" autocomplete="email" required>\n  <button type="submit">Подписаться</button>\n</form>',
      'label делает поле понятным и переводит в него фокус по нажатию.', 'Браузер отправит значение под ключом email, если поле участвует в отправке.',
    ]),
    markupSection('xml', 'native-checks', 'Встроенные правила', 'required требует значение. Для числа min и max задают диапазон, step — допустимый шаг, для текста применяются minlength и maxlength. email проверяет форму записи, не существование адреса. Браузер может заблокировать обычную отправку при ошибке. Сервер проверяет запрос самостоятельно, поскольку встроенную проверку можно обойти или запрос может приходить вне браузера.', [
      'Покупка от одной до пяти единиц', '<form>\n  <label for="qty">Количество</label>\n  <input id="qty" name="quantity" type="number" min="1" max="5" step="1" required>\n  <button type="submit">Добавить</button>\n</form>',
      'Диапазон и шаг задают понятные ограничения.', 'Пустое поле также недопустимо из-за required.',
    ]),
    markupSection('xml', 'groups', 'Группы и дополнительные сообщения', 'fieldset объединяет связанные поля, legend называет группу. Радиокнопки с одним name внутри формы образуют выбор одного значения. У каждой должна быть собственная подпись. Дополнительное описание или текст ошибки можно связать с полем через aria-describedby, сохраняя текст видимым.', [
      'Выбор способа доставки', '<fieldset>\n  <legend>Доставка</legend>\n  <label><input type="radio" name="delivery" value="pickup" checked> Самовывоз</label>\n  <label><input type="radio" name="delivery" value="courier"> Курьер</label>\n</fieldset>',
      'Общий name группирует радиокнопки.', 'legend объясняет, что означают варианты.',
    ]),
    { id: 'project-check', title: 'В проекте', blocks: [
      { kind: 'note', text: "В реальной форме клавиатурный маршрут и обозначения полей проверяйте до добавления скриптов. Нажатие на видимую подпись должно фокусировать нужное поле. Сравните идентификатор связи и имя отправки, затем добавьте подсказку формата и понятную причину ошибки." },
    ] },
  ],
  mistakes: [{ title: 'Отправлять поле только с id', explanation: 'id нужен для связи в документе. Для обычной отправки формы элементу нужен name.' }, { title: 'Полагаться на required как на защиту сервера', explanation: 'Ограничение браузера помогает человеку ввести данные. Сервер отдельно валидирует вход.' }],
  cheatSheet: ['label связан с полем через for/id.', 'name именует данные при отправке.', 'required и min/max поддерживают нативную проверку.', 'fieldset и legend описывают группу.'],
  questions: [
    single('submission', 'Какой атрибут задаёт ключ поля при обычной отправке формы?', ['id', 'name', 'placeholder'], 1, 'В отправляемом наборе используется имя name.'),
    single('label', 'К какому атрибуту input относится label for?', ['id', 'name', 'value'], 0, 'for ссылается на id элемента ввода.'),
    multiple('native', 'Какие атрибуты задают ограничения для числового поля?', ['required', 'max', 'step', 'autocomplete'], [0, 1, 2], 'autocomplete подсказывает заполнение, но не задаёт валидность числа.'),
    single('radio', 'Как объединить варианты radio в один выбор в пределах формы?', ['Указать один name', 'Повторить id', 'Повторить value'], 0, 'Радиокнопки с одинаковым name входят в группу.'),
    single('server', 'Гарантирует ли type="email" существование почты?', ['Да', 'Нет, проверяется только форма значения', 'Да, если есть required'], 1, 'Тип проверяет допустимый вид адреса, а не состояние почтового ящика.'),
  ],
  interview: [{ question: 'Чем placeholder отличается от label?', answer: 'placeholder показывает подсказку внутри пустого поля. label устойчиво именует поле и помогает управлять фокусом.', criteria: ["Опишите, что остаётся доступным после ввода и что произойдёт при нажатии на подпись."], mistakeTitles: ["Отправлять поле только с id"] }, { question: 'Почему нужна серверная валидация при встроенной браузерной?', answer: 'На сервер можно отправить произвольный запрос. Клиентские атрибуты помогают пользователю, но не ограничивают вход на сервере.', criteria: ["Разделите проверку формата, допустимость запроса и подтверждение владения почтой."], mistakeTitles: ["Полагаться на required как на защиту сервера"] }],
  sources: [{ label: 'MDN · Встроенная валидация форм', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation' }, { label: 'W3C WAI · Формы', url: 'https://www.w3.org/WAI/tutorials/forms/' }],
  related: [{ moduleId: 'html', lessonId: 'semantics' }, { moduleId: "html", lessonId: "input-controls" }, { moduleId: "html", lessonId: "constraint-validation" }, { moduleId: "html", lessonId: "accessible-names" }],
} satisfies Omit<ReadyLesson, 'order'>
export const tasks = [
  analysisExercise('html-form-order-count', 'Количество для корзины', 'beginner', 'Разметьте обязательное числовое поле quantity с подписью, диапазоном от 1 до 8 и целочисленным шагом.', ['Подпись связана с полем.', 'Имя участвует в отправке формы.'], 'label связывается по id, name передаёт ключ, ограничения проверяются средствами браузера.', { language: 'xml', code: '<label for="count">Количество</label>\n<input id="count" name="quantity" type="number" min="1" max="8" step="1" required>' }),
  analysisExercise('html-form-delivery', 'Группа способов доставки', 'basic', 'Сверстайте выбор одного из двух способов доставки. Группа и каждый вариант должны иметь доступные подписи.', ['Два radio имеют общий name и разные значения.', 'Группа названа.'], 'Легенда именует группу, обёрнутые label именуют варианты.', { language: 'xml', code: '<fieldset><legend>Доставка</legend>\n<label><input type="radio" name="delivery" value="courier">Курьер</label>\n<label><input type="radio" name="delivery" value="pickup">Самовывоз</label>\n</fieldset>' }),
  analysisExercise('html-form-validation-reason', 'Граница ответственности валидации', 'challenge', 'Команда добавила required и type="email". Объясните, что браузер проверит при отправке и что сервер должен всё равно проверить сам.', ['Различаются наличие, формат и существование адреса.', 'Есть причина независимой проверки сервера.'], 'Браузер проверит непустое значение и формат. Сервер обязан проверить допустимость своих входных данных. Если требуется знать, что адрес принадлежит человеку, нужен отдельный процесс подтверждения.'),
]
