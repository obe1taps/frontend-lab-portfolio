import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'components', status: 'ready', order: 1, title: 'Компоненты, JSX и props',
  description: 'Собирайте интерфейс из функций и передавайте данные от родителя к ребёнку.',
  durationMinutes: 24, difficulty: 'beginner', keywords: ['React', 'компонент', 'functional component', 'JSX', 'props', 'children', 'fragment', 'композиция'],
  objectives: ['Объяснять назначение React и компонентный подход.', 'Читать JSX и вставлять JavaScript-выражения.', 'Передавать и использовать неизменяемые props.'],
  sections: [
    markupSection('tsx', 'component', 'Функция как часть интерфейса', 'React помогает описывать интерфейс через его данные. Компонент — функция, возвращающая UI. Имя пользовательского компонента начинается с заглавной буквы, а элементы вроде div пишутся строчными. Вызывайте компонент через JSX, чтобы React управлял его идентичностью. Объявляйте компоненты на верхнем уровне файла, чтобы не создавать новый тип на каждом рендере родителя.', [
      'Переиспользуем заголовок', "function CourseTitle() { return <h1>Frontend Lab</h1> }\nfunction Overview() {\n  return <main><CourseTitle /><p>Выберите урок.</p></main>\n}",
      'CourseTitle используется как отдельный компонент внутри main.', 'Overview описывает состав страницы.',
    ]),
    markupSection('tsx', 'jsx', 'Разметка и выражения', 'JSX — расширение синтаксиса. Сборка превращает его в JavaScript-выражения. Соседние элементы группируют в один контейнер или Fragment. У пустого элемента нужен закрывающий слэш. Выражения внутри фигурных скобок вычисляются, а строка внутри кавычек остаётся буквальной. className задаёт CSS-класс, htmlFor связывает label с input.', [
      'Динамический заголовок без лишнего div', 'function Tile({ title, count }: { title: string; count: number }) {\n  return <><h2 className="tile-title">{title}</h2><p>Уроков: {count}</p></>\n}',
      'Фрагмент объединяет соседние элементы без отдельного DOM-узла.', 'Заголовок и число читаются из props.',
    ]),
    markupSection('tsx', 'props', 'Поток данных и композиция', 'Props передаёт родитель при каждом рендере. Условие, текст или callback — обычные значения входного объекта. Дочерний компонент не изменяет props. Если требуется действие наверху, передайте функцию через props и вызовите её по событию. children позволяет вставить в компонент вложенное содержимое без знания его подробностей.', [
      'Карточка с разными вложениями', "import type { ReactNode } from 'react'\nfunction Panel({ title, children }: { title: string; children: ReactNode }) {\n  return <section><h2>{title}</h2>{children}</section>\n}\nfunction Home() {\n  return <Panel title=\"Теория\"><p>Начните с типов данных.</p></Panel>\n}",
      'Panel получает заголовок и содержимое при вызове из родителя.', 'Новый сценарий может передать другой JSX, не меняя Panel.',
    ]),
  ],
  mistakes: [{ title: 'Писать имя компонента со строчной буквы', explanation: 'В JSX это выглядит как имя встроенного элемента. Для пользовательских компонентов начинайте с заглавной.' }, { title: 'Мутировать объект, полученный в props', explanation: 'Props принадлежат рендеру родителя. Изменения запрашиваются через переданный callback.' }],
  cheatSheet: ['Компонент — функция, возвращающая UI.', 'JSX использует {выражение} и className.', 'Props идут от родителя к ребёнку.', 'children передаёт вложенную разметку.'],
  questions: [
    single('capital', 'Как React отличает <Card /> от <section>?', ['По регистру начала имени', 'По содержанию CSS', 'По числу атрибутов'], 0, 'Пользовательские компоненты начинаются с заглавной.'),
    single('jsx-class', 'Как задать CSS-класс в JSX?', ['className', 'stylesOnly', 'classFor'], 0, 'Стандартное свойство React — className.'),
    multiple('props', 'Что может прийти через props?', ['Строка', 'Функция', 'Вложенный JSX'], [0, 1, 2], 'Props — обычные значения, включая callbacks и children.'),
    single('expression', 'Как вывести переменную title в JSX?', ['<h2>{title}</h2>', '<h2>title</h2>', '<h2>"title"</h2>'], 0, 'Фигурные скобки вычисляют выражение.'),
    single('mutation', 'Кто устанавливает значение props конкретному дочернему компоненту?', ['Родитель при рендере', 'Дочерний компонент мутацией', 'CSS'], 0, 'Родитель передаёт данные в JSX или при композиции.'),
  ],
  interview: [{ question: 'Что React делает с JSX?', answer: 'Инструмент сборки преобразует JSX в JavaScript, который создаёт описание элементов для React.' }, { question: 'Чем props отличаются от переменной внутри компонента?', answer: 'Props — входные данные от родителя. Локальная переменная вычисляется в конкретном вызове функции компонента.' }],
  sources: [{ label: 'React · Быстрый старт', url: 'https://react.dev/learn' }, { label: 'React · Передача props', url: 'https://react.dev/learn/passing-props-to-a-component' }],
  related: [{ moduleId: 'typescript', lessonId: 'react-types' }, { moduleId: 'react', lessonId: 'conditional-lists' }],
}
export const tasks = [
  analysisExercise('react-ui-heading', 'Компонент заголовка', 'beginner', 'Напишите компонент CourseHeading с обязательным title. Используйте его на странице курса.', ['Компонент получает данные через props.'], 'Имя компонента заглавное, заголовок подставляется из выражения.', { language: 'tsx', code: 'function CourseHeading({ title }: { title: string }) { return <h1>{title}</h1> }\nconst page = <CourseHeading title="CSS" />' }),
  analysisExercise('react-ui-shell', 'Композиция панели', 'basic', 'Создайте переиспользуемую панель с заголовком и вложенной разметкой. Оберните в неё короткое пояснение.', ['Панель не знает содержимого заранее.'], 'children позволяет компоновать UI без специального свойства для каждой части.', { language: 'tsx', code: "import type { ReactNode } from 'react'\nfunction Panel({ title, children }: { title: string; children: ReactNode }) {\n  return <section><h2>{title}</h2>{children}</section>\n}\nconst panel = <Panel title=\"Прогресс\"><p>Начните с урока.</p></Panel>" }),
  analysisExercise('react-ui-prop-owner', 'Исправление потока данных', 'challenge', 'Компонент получает item и при клике меняет item.title напрямую. Предложите контракт, при котором действие передаётся родителю, и покажите JSX кнопки.', ['Props не мутируют.', 'Родитель получает осмысленный параметр.'], 'Дочерний компонент сообщает намерение. Родитель меняет принадлежащее ему состояние.', { language: 'tsx', code: 'type Props = { item: { id: number }; onRename: (id: number) => void }\nfunction Rename({ item, onRename }: Props) {\n  return <button type="button" onClick={() => onRename(item.id)}>Переименовать</button>\n}' }),
]
