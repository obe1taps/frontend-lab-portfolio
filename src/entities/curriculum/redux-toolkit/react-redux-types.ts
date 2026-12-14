import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'react-redux-types', status: 'ready', order: 2, title: 'React Redux: Provider, селекторы и типизация',
  description: 'Подключайте компоненты к store и выводите типы из реальной конфигурации.',
  durationMinutes: 25, difficulty: 'basic', keywords: ['React Redux', 'Provider', 'useSelector', 'useDispatch', 'RootState', 'AppDispatch', 'withTypes', 'selector'],
  objectives: ['Делать store доступным через Provider.', 'Читать нужное значение селектором, отправлять действия dispatch.', 'Выводить RootState и AppDispatch из store.'],
  sections: [
    markupSection('tsx', 'provider', 'Подключение store к дереву React', 'Provider делает один экземпляр store доступным внутри поддерева. useSelector подписывает компонент на результат селектора, useDispatch возвращает dispatch. Не создавайте store при каждом рендере Provider, иначе сменится владелец состояния. Старайтесь выбирать только данные, нужные компоненту.', [
      'Шапка читает количество', "import { configureStore } from '@reduxjs/toolkit'\nimport { Provider, useSelector } from 'react-redux'\nconst store = configureStore({ reducer: { count: (state = 0) => state } })\ntype RootState = ReturnType<typeof store.getState>\nfunction Header() {\n  const count = useSelector((state: RootState) => state.count)\n  return <output>{count}</output>\n}\nfunction App() { return <Provider store={store}><Header /></Provider> }",
      'Provider передаёт существующий экземпляр store.', 'Селектор читает только count.',
    ]),
    markupSection('tsx', 'typed', 'Типизированные хуки', 'RootState можно вывести через ReturnType<typeof store.getState>, AppDispatch через typeof store.dispatch. В актуальном React Redux метод withTypes создаёт типизированные версии хуков. Обычно их экспортируют из отдельного файла, чтобы компоненты не дублировали типы и не создавали циклические зависимости со store.', [
      'Чтение и действие с проверяемыми типами', "import { configureStore, createSlice } from '@reduxjs/toolkit'\nimport { useDispatch, useSelector } from 'react-redux'\nconst slice = createSlice({ name: 'counter', initialState: 0, reducers: { add: state => state + 1 } })\nconst store = configureStore({ reducer: { counter: slice.reducer } })\nconst useAppDispatch = useDispatch.withTypes<typeof store.dispatch>()\nconst useAppSelector = useSelector.withTypes<ReturnType<typeof store.getState>>()\nfunction Counter() {\n  const total = useAppSelector(state => state.counter)\n  const dispatch = useAppDispatch()\n  return <button onClick={() => dispatch(slice.actions.add())}>{total}</button>\n}",
      'Типы происходят из строения настоящего store.', 'Контракт отправляемого действия соответствует слайсу.',
    ]),
    markupSection('typescript', 'selection', 'Стабильный результат селектора', 'По умолчанию useSelector сравнивает предыдущий и новый результаты по строгой идентичности. Новый объект на каждом вызове может вызвать рендер даже при тех же данных. Для двух простых полей можно подписаться двумя вызовами. Для дорогих производных данных пригодится мемоизированный селектор, но только при наблюдаемой пользе.', [
      'Селектор количества из состояния', 'type RootState = { cart: { ids: readonly string[] } }\nconst selectCount = (state: RootState) => state.cart.ids.length\nconst result = selectCount({ cart: { ids: ["a", "b"] } })',
      'Для числа повторный результат с тем же значением сравнивается как равный.', 'Количество вычисляется из списка и не требует отдельного поля в store.',
    ]),
  ],
  mistakes: [{ title: 'Возвращать новый объект без необходимости', explanation: 'Результаты useSelector сравниваются по идентичности. Выберите примитивы отдельно или используйте осознанную стратегию сравнения.' }, { title: 'Дублировать вручную форму корня', explanation: 'Тип из getState остаётся согласованным с подключёнными редьюсерами.' }],
  cheatSheet: ['Provider связывает дерево и store.', 'useSelector читает, useDispatch отправляет.', 'RootState выводится из getState.', 'Селектору полезен стабильный результат.'],
  questions: [
    single('provider', 'Как компонент получает доступ к store?', ['Через Provider', 'Через глобальный CSS', 'Через произвольный prop навигации'], 0, 'Provider делает состояние доступным хукам React Redux.'),
    single('read', 'Что делает useSelector?', ['Читает и подписывается на результат селектора', 'Отправляет HTTP-запрос', 'Изменяет action напрямую'], 0, 'useSelector связан с чтением состояния.'),
    multiple('typed', 'Какие типы следует выводить из store?', ['RootState из getState', 'AppDispatch из dispatch', 'Строковые id из DOM'], [0, 1], 'Фактическая конфигурация становится источником типов.'),
    single('identity', 'Почему selector, возвращающий новый объект, может вызвать лишний рендер?', ['Результат сравнивается по ссылке', 'Все объекты уже глубокие копии store', 'Он меняет адрес страницы'], 0, 'Новая ссылка отличается от предыдущей.'),
    single('derive', 'Нужно ли отдельно хранить count, если он равен ids.length?', ['Обычно нет, его можно вычислить', 'Всегда да', 'Только при использовании TypeScript'], 0, 'Производные значения удобно вычислять селектором.'),
  ],
  interview: [{ question: 'В чём разница между selector и reducer?', answer: 'Selector читает или вычисляет значение из состояния. Reducer вычисляет новое состояние по действию.' }, { question: 'Почему AppDispatch лучше написать через typeof store.dispatch?', answer: 'Так тип учитывает подключённые middleware и фактический контракт отправки действий.' }],
  sources: [{ label: 'React Redux · Хуки', url: 'https://react-redux.js.org/api/hooks' }, { label: 'React Redux · TypeScript', url: 'https://react-redux.js.org/using-react-redux/usage-with-typescript' }],
  related: [{ moduleId: 'redux-toolkit', lessonId: 'store-slices' }, { moduleId: 'react', lessonId: 'memo-render' }],
}
export const tasks = [
  analysisExercise('rtk-selector-derived', 'Селектор количества', 'beginner', 'Создайте селектор числа идентификаторов в cart.ids. Не добавляйте дублирующее поле count.', ['Результат вычисляется из фактической ветки.'], 'Примитивный результат не меняет ссылку на объект без необходимости.', { language: 'typescript', code: 'type RootState = { cart: { ids: string[] } }\nconst selectCount = (state: RootState) => state.cart.ids.length' }),
  analysisExercise('rtk-react-typed-reads', 'Хук с типом корневого store', 'basic', 'Выведите тип корня из store с веткой settings и получите типизированный вариант useSelector.', ['Отдельное ручное описание формы не требуется.'], 'withTypes использует тип getState и сохраняет проверку селекторов.', { language: 'typescript', code: "import { configureStore } from '@reduxjs/toolkit'\nimport { useSelector } from 'react-redux'\nconst store = configureStore({ reducer: { settings: (state = { theme: 'light' }) => state } })\nconst useAppSelector = useSelector.withTypes<ReturnType<typeof store.getState>>()"}),
  analysisExercise('rtk-selector-identity', 'Почему панель снова рендерится', 'challenge', 'Компонент читает useSelector(state => ({ count: state.cart.ids.length })). При других действиях значения не изменились, но панель снова рендерится. Объясните причину и предложите минимальное исправление.', ['Указано сравнение ссылок.', 'Исправление не требует глобальной мемоизации.'], 'Выберите само число. Возвращаемый объект создаётся новым при каждом вызове, а число с тем же значением сравнивается равным.'),
]
