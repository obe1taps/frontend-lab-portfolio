import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'controlled-forms', status: 'ready', order: 7, title: 'Управляемые формы и валидация',
  description: 'Выбирайте источник значения поля, проверяйте данные и показывайте ошибки.',
  durationMinutes: 24, difficulty: 'basic', keywords: ['form', 'forms', 'controlled', 'uncontrolled', 'FormData', 'validation', 'onChange', 'onSubmit'],
  objectives: ['Отличать value от defaultValue.', 'Собирать поля формы через FormData.', 'Совмещать ограничения браузера с проверкой приложения.'],
  sections: [
    markupSection('tsx', 'controlled', 'Значение принадлежит React', 'Управляемое поле получает value из состояния и onChange, который его обновляет. Этот подход полезен для живого поиска, пересчёта и отображения подсказок. Для текстового поля держите value строкой с первого рендера. Переключение между undefined и строкой может превратить неуправляемое поле в управляемое и вызвать предупреждение.', [
      'Управляемый запрос', "import { useState } from 'react'\nfunction Search() {\n  const [query, setQuery] = useState('')\n  return <><input aria-label=\"Запрос\" value={query} onChange={e => setQuery(e.currentTarget.value)} />\n    <p>Длина: {query.length}</p></>\n}",
      'Состояние определяет текущее значение поля.', 'Когда человек печатает, обработчик обновляет состояние и подсказку.',
    ]),
    markupSection('tsx', 'uncontrolled', 'Значение принадлежит DOM', 'Неуправляемому полю можно задать defaultValue. Дальнейший текст хранит DOM. При отправке прочитайте FormData из самой формы. Именованные элементы участвуют в данных, пропущенные и disabled могут не попасть в набор. У FormData.get результат может быть строкой, файлом или null. Не ожидайте всегда строку.', [
      'Форма без состояния каждого символа', "import type { FormEvent } from 'react'\nfunction Newsletter({ subscribe }: { subscribe: (email: string) => void }) {\n  function handle(event: FormEvent<HTMLFormElement>) {\n    event.preventDefault()\n    const email = new FormData(event.currentTarget).get('email')\n    if (typeof email === 'string') subscribe(email.trim())\n  }\n  return <form onSubmit={handle}><label>Почта<input name=\"email\" type=\"email\" required /></label>\n    <button type=\"submit\">Подписаться</button></form>\n}",
      'Событие onSubmit охватывает клики и отправку с клавиатуры.', 'Заполненное значение извлекается из формы в момент отправки.',
    ]),
    markupSection('tsx', 'validation', 'Ошибки пользователя и сервера', 'Используйте встроенные атрибуты для простых ограничений. Правила между несколькими полями и серверные ответы проверяются отдельно. Видимое сообщение связывайте с полем, чтобы оно было понятно и при использовании клавиатуры. Если отправка асинхронная, покажите ожидание и не теряйте введённые данные при отказе.', [
      'Сообщение связано с полем', 'function Promo({ error }: { error?: string }) {\n  return <><label>Промокод<input name="promo" aria-invalid={Boolean(error)} aria-describedby={error ? "promo-error" : undefined} /></label>\n    {error && <p id="promo-error">{error}</p>}</>\n}',
      'Поле указывает на текст только при его наличии.', 'Подпись остаётся видимой независимо от результата проверки.',
    ]),
  ],
  mistakes: [{ title: 'Задать value и забыть onChange', explanation: 'Значение остаётся тем, которое React передал. Подключите обновление либо используйте defaultValue для неуправляемого поля.' }, { title: 'Проверять только onClick отправляющей кнопки', explanation: 'Форма может отправляться клавиатурой. Общая точка обработки — onSubmit.' }],
  cheatSheet: ['Управляемое: value + onChange.', 'Неуправляемое: defaultValue, чтение DOM.', 'FormData опирается на name.', 'Ошибка должна быть видимой и связанной с полем.'],
  questions: [
    single('owner', 'Где источник истины для управляемого поля?', ['React state или props', 'defaultValue после каждого ввода', 'ID поля'], 0, 'React задаёт текущее value из данных приложения.'),
    single('default', 'Что указывает начальное значение неуправляемого поля?', ['defaultValue', 'Обязательный onClick', 'aria-invalid'], 0, 'Дальше значение хранит сам DOM.'),
    multiple('submit', 'Что может быть результатом FormData.get?', ['Строка', 'File', 'null'], [0, 1, 2], 'Тип зависит от найденного поля и его содержимого.'),
    single('keyboard', 'Какой обработчик формы охватывает отправку через Enter?', ['onSubmit', 'onMouseEnter', 'onScroll'], 0, 'Событие относится к отправке формы.'),
    single('error', 'Как связать сообщение ошибки с полем?', ['aria-describedby на id сообщения', 'className без подписи', 'alt ошибки'], 0, 'Идентификатор собирает программную связь с сообщением.'),
  ],
  interview: [{ question: 'В чём отличие controlled и uncontrolled?', answer: 'У первого текущее значение задаёт React. У второго значение хранится в DOM, а React может задать старт и прочитать на отправке.' }, { question: 'Можно ли использовать только проверку на клиенте?', answer: 'Нет. Клиентская проверка помогает взаимодействию, а сервер проверяет все принимаемые данные независимо.' }],
  sources: [{ label: 'React · input', url: 'https://react.dev/reference/react-dom/components/input' }, { label: 'MDN · FormData', url: 'https://developer.mozilla.org/en-US/docs/Web/API/FormData' }],
  related: [{ moduleId: 'react', lessonId: 'state-events' }, { moduleId: 'html', lessonId: 'forms' }],
}
export const tasks = [
  analysisExercise('react-form-controlled', 'Поле запроса с подсчётом', 'beginner', 'Свяжите input с state и покажите число введённых символов.', ['Поле управляется с первого рендера.'], 'Начальная пустая строка и onChange поддерживают один источник данных.', { language: 'tsx', code: "import { useState } from 'react'\nfunction Query() {\n  const [value, setValue] = useState('')\n  return <><input aria-label=\"Запрос\" value={value} onChange={e => setValue(e.currentTarget.value)} /><output>{value.length}</output></>\n}" }),
  analysisExercise('react-form-submit-entry', 'Сбор введённого имени', 'basic', 'Создайте неуправляемую форму имени. Отправка по кнопке или клавиатуре выводит допустимую строку в переданную функцию.', ['Используется onSubmit и FormData.'], 'Разметка формы и именованный элемент позволяют прочитать значение только в нужный момент.', { language: 'tsx', code: "import type { FormEvent } from 'react'\nfunction Form({ save }: { save: (name: string) => void }) {\n  function onSubmit(event: FormEvent<HTMLFormElement>) {\n    event.preventDefault()\n    const name = new FormData(event.currentTarget).get('name')\n    if (typeof name === 'string' && name.trim() !== '') save(name.trim())\n  }\n  return <form onSubmit={onSubmit}><label>Имя<input name=\"name\" required /></label><button>Отправить</button></form>\n}" }),
  analysisExercise('react-form-network-feedback', 'Сервер отклонил почту', 'challenge', 'Форма локально валидна, но сервер ответил, что почта занята. Опишите состояния поля и отправки и способ сохранить введённый текст.', ['Ошибка связана с нужным полем.', 'Различены ожидание и отказ.'], 'Не очищайте состояние ввода при отказе. Снимите ожидание, покажите рядом причину и свяжите сообщение с полем. Пользователь может исправить данные или повторить отправку.'),
]
