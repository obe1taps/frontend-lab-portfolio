import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'react-types', status: 'ready', order: 6, title: 'Типизация React-компонентов и событий',
  description: 'Опишите входы компонента, нативные атрибуты и состояния интерфейса в TSX. Если React для вас новый, сначала разберите компоненты и useState по связанным урокам.',
  durationMinutes: 23, difficulty: 'basic', keywords: ['React', 'TypeScript React', 'TSX', 'props', 'ReactNode', 'ComponentProps', 'ChangeEvent', 'useState'],
  objectives: ['Задавать форму props без обязательной обёртки React.FC.', 'Типизировать события и состояние.', 'Понимать разницу между ReactNode и строкой.'],
  sections: [
    markupSection('tsx', 'props', 'Props как тип обычного аргумента', 'TSX позволяет писать JSX-разметку и проверять её типы. Функциональный компонент получает входные данные props как аргумент. Указывайте тип по назначению каждого поля. Заголовок часто строка, обработчик — функция. Для вложенного содержимого подходит ReactNode, который допускает текст, элементы и пустые значения.', [
      'Карточка с заголовком и содержимым', "import type { ReactNode } from 'react'\ntype CardProps = { title: string; children?: ReactNode }\nfunction Card({ title, children }: CardProps) {\n  return <article><h2>{title}</h2>{children}</article>\n}\nconst example = <Card title=\"Курс\"><p>Уроки.</p></Card>",
      'title обязателен, children можно пропустить.', 'Функция выводит свой возвращаемый тип из JSX.',
    ]),
    markupSection('tsx', 'events', 'Тип DOM-события и текущий элемент', 'Для встроенного onChange TypeScript часто выводит тип события из JSX. У вынесенного обработчика можно указать ChangeEvent<HTMLInputElement>. currentTarget представляет элемент, которому принадлежит обработчик. У input его value — строка. Поля разной природы полезно обрабатывать отдельно или явно проверять форму.', [
      'Читаем текст поля ввода', "import type { ChangeEvent } from 'react'\nfunction Field({ onText }: { onText: (text: string) => void }) {\n  function onChange(event: ChangeEvent<HTMLInputElement>) {\n    onText(event.currentTarget.value)\n  }\n  return <input aria-label=\"Запрос\" onChange={onChange} />\n}",
      'Параметр типа указывает, что текущий элемент — input.', 'Внешний callback получает строковое значение, а не объект события.',
    ]),
    markupSection('tsx', 'state', 'Виды состояния в интерфейсе', 'Начальное null или пустой массив могут дать слишком узкий вывод типа. Когда ожидаются дальнейшие варианты, укажите параметр типа у useState. Объединение с литеральным status помогает не перепутать состояние загрузки и наличие данных. Сами хуки и реактивные обновления разбираются в модуле React.', [
      'Состояние карточки с двумя режимами', "import { useState } from 'react'\ntype State = { status: 'empty' } | { status: 'ready'; title: string }\nfunction LessonLabel() {\n  const [state, setState] = useState<State>({ status: 'empty' })\n  return <button type=\"button\" onClick={() => setState({ status: 'ready', title: 'Теория' })}>\n    {state.status === 'ready' ? state.title : 'Открыть'}\n  </button>\n}",
      'Тип параметра разрешает оба состояния, хотя начальное только одно.', 'Проверка status даёт доступ к title только в ready.',
    ]),
    markupSection('tsx', "view-contract", "Типы на границе компонента", "Props описывают вход компонента и не служат проверкой ответа API. Сначала нормализуйте внешнее значение; после этого используйте модель в props. Обработчики React получают тип события из элемента JSX. Когда обработчик вынесен из JSX, задайте ChangeEvent<HTMLInputElement> или используйте типизированный контракт пропа. currentTarget указывает на элемент с обработчиком, а target может относиться к источнику всплывшего события.", [
      "Переиспользуемое поле фильтра", "import type { ChangeEvent } from 'react'\ntype FilterProps = { value: string; onChangeValue: (text: string) => void }\nfunction SearchField({ value, onChangeValue }: FilterProps) {\n  function handleChange(event: ChangeEvent<HTMLInputElement>) {\n    onChangeValue(event.currentTarget.value)\n  }\n  return <label>Поиск<input value={value} onChange={handleChange} /></label>\n}",
      "Компонент получает текущую строку и сообщает новую строку родителю.",
      "ChangeEvent привязывает currentTarget к HTMLInputElement и сохраняет тип value.",
      "Родитель не зависит от устройства события и может валидировать строку отдельно.",
    ]),
  ],
  mistakes: [{ title: 'Делать все props необязательными', explanation: 'Обязательные для рендера данные должны быть в контракте. ? оставляйте для действительно пропускаемых входов.' }, { title: 'Использовать string для любого children', explanation: 'Если компонент принимает JSX и текст, ReactNode моделирует их вместе.' }],
  cheatSheet: ['Props — тип аргумента компонента.', 'ReactNode подходит для содержимого children.', 'Тип события часто выводится прямо из JSX.', 'useState<T> задаёт допустимые будущие состояния.'],
  questions: [
    single('props', 'Где типизировать props функционального компонента?', ['В аннотации аргумента', 'В CSS-селекторе', 'Только через обязательный React.FC'], 0, 'Компонент является функцией, поэтому достаточно описать параметр.'),
    single('children', 'Что подойдёт для children, принимающего текст и JSX?', ['number', 'ReactNode', 'void'], 1, 'ReactNode описывает разные используемые значения.'),
    multiple('event', 'Что верно для onChange у input?', ['Тип события часто выводится из JSX', 'currentTarget.value содержит строку', 'Обработчик обязан принимать unknown без проверки'], [0, 1], 'Место подключения знает нативный элемент и его события.'),
    single('state', 'Почему у useState иногда указывают параметр типа явно?', ['Начальное значение не выражает все будущие варианты', 'JSX всегда запрещает вывод типов', 'Чтобы создать второй хук'], 0, 'Узкое начальное состояние может выводиться точнее, чем нужно компоненту.'),
    single('change', 'Как типизировать вынесенный обработчик смены текста input?', ['ChangeEvent<HTMLInputElement>', 'MouseEvent<HTMLDivElement>', 'ReactNode'], 0, 'Событие и тип элемента должны соответствовать полю.'),
  ],
  interview: [{ question: 'Обязательно ли писать React.FC?', answer: 'Нет. Достаточно аннотировать props, а возвращаемый JSX обычно выводится автоматически.' }, { question: 'Зачем у useState задавать union?', answer: 'Чтобы перечислить допустимые режимы и сделать доступ к данным зависимым от текущего статуса.' }],
  sources: [{ label: 'React · Использование TypeScript', url: 'https://react.dev/learn/typescript' }, { label: 'TypeScript · JSX', url: 'https://www.typescriptlang.org/docs/handbook/jsx.html' }],
  related: [{ moduleId: 'react', lessonId: 'components' }, { moduleId: 'react', lessonId: 'state-events' }, { moduleId: 'typescript', lessonId: 'narrowing-api' }, { moduleId: 'typescript', lessonId: 'function-types' }],
}
export const tasks = [
  { ...analysisExercise('ts-react-badge-props', 'Props подписи', 'beginner', 'Опишите компонент Badge с обязательной текстовой подписью label и необязательным флагом active.', ['Необязательность active выражена в типе.'], 'Props оформляют явный контракт, а запасное значение применяется при пропуске флага.', { language: 'tsx', code: 'type BadgeProps = { label: string; active?: boolean }\nfunction Badge({ label, active = false }: BadgeProps) {\n  return <span data-active={active}>{label}</span>\n}' }), hint: "Разделите обязательный текст метки и необязательное оформление." },
  { ...analysisExercise('ts-react-input-handler', 'Тип обработчика поиска', 'basic', 'Типизируйте компонент поиска, который передаёт родителю строку нового запроса. Хэндлер должен быть отдельной функцией.', ['Родитель получает текст вместо объекта события.'], 'Тип ChangeEvent<HTMLInputElement> даёт нужное DOM-свойство текущего поля.', { language: 'tsx', code: "import type { ChangeEvent } from 'react'\nfunction Search({ onQuery }: { onQuery: (text: string) => void }) {\n  const update = (event: ChangeEvent<HTMLInputElement>) => onQuery(event.currentTarget.value)\n  return <input aria-label=\"Поиск\" onChange={update} />\n}" }), hint: "Параметр получает событие React для input, а строку берите из элемента с обработчиком." },
  { ...analysisExercise('ts-react-state-forms', 'Режимы формы', 'challenge', 'Опишите состояние формы с двумя режимами: editing и saved, где saved хранит id результата. Напишите компонент, показывающий id только после проверки.', ['Поле id читается только из saved.'], 'Дискриминант сохраняет связь между состоянием и данными.', { language: 'tsx', code: "type State = { status: 'editing' } | { status: 'saved'; id: number }\nfunction Result({ state }: { state: State }) {\n  return <p>{state.status === 'saved' ? state.id : 'Редактирование'}</p>\n}" }), hint: "Создайте отдельные формы состояния и прочитайте id только в нужной ветке." },
]
