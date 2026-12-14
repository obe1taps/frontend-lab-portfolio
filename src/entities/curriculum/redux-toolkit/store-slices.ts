import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'store-slices', status: 'ready', order: 1, title: 'Глобальное состояние, Redux и createSlice',
  description: 'Отличайте локальное состояние от общего и описывайте изменения через actions, reducers и store.',
  durationMinutes: 27, difficulty: 'basic', keywords: ['redux', 'redux toolkit', 'global state', 'store', 'action', 'reducer', 'configureStore', 'createSlice', 'immer'],
  objectives: ['Определять, кому нужно состояние.', 'Прослеживать dispatch → reducer → новое состояние.', 'Создавать slice и подключать его к store.'],
  sections: [
    markupSection('typescript', 'flow', 'Однонаправленный поток данных', 'Store хранит общее состояние. Action описывает, что произошло, а dispatch отправляет его. Reducer вычисляет следующее состояние из предыдущего состояния и действия. Он должен быть предсказуемым: запросы, случайные числа и таймеры располагаются за его пределами. Подписчики читают новый результат после обновления.', [
      'Простейшая модель редьюсера', "type State = { count: number }\ntype Action = { type: 'increment' } | { type: 'reset' }\nfunction reducer(state: State, action: Action): State {\n  return action.type === 'increment' ? { count: state.count + 1 } : { count: 0 }\n}\nconst next = reducer({ count: 1 }, { type: 'increment' })",
      'Действие описывает событие.', 'Функция возвращает новый счётчик, не меняя вход.',
    ]),
    markupSection('typescript', 'slice', 'Рекомендованный набор инструментов', 'Redux Toolkit упрощает обычную настройку Redux. createSlice группирует начальное состояние, редьюсеры и сгенерированные action creators. В редьюсере слайса Immer даёт черновик: запись выглядит как мутация, но итоговое состояние создаётся иммутабельно. Используйте черновик или верните новое значение, не смешивая оба подхода в одном вызове.', [
      'Слайс избранного', "import { createSlice, type PayloadAction } from '@reduxjs/toolkit'\nconst favorites = createSlice({\n  name: 'favorites',\n  initialState: { ids: [] as string[] },\n  reducers: { added(state, action: PayloadAction<string>) {\n    if (!state.ids.includes(action.payload)) state.ids.push(action.payload)\n  } },\n})\nconst action = favorites.actions.added('arrays')",
      'createSlice генерирует тип действия из имени и ключа редьюсера.', 'push меняет черновик Immer, а не предыдущее состояние Redux.',
    ]),
    markupSection('typescript', 'ownership', 'Что держать глобально', 'configureStore соединяет редьюсеры и стандартные middleware. Выносите данные в store, если нескольким независимым экранам нужен общий источник состояния. Состояние раскрытия локального меню, черновик одного поля или вычислимые данные редко требуют Redux. Данные сервера часто удобнее хранить в кэше запросов, чтобы не дублировать загрузку в нескольких слайсах.', [
      'Подключение слайса и отправка действия', "import { configureStore, createSlice } from '@reduxjs/toolkit'\nconst cart = createSlice({ name: 'cart', initialState: { count: 0 }, reducers: { added(state) { state.count += 1 } } })\nconst store = configureStore({ reducer: { cart: cart.reducer } })\nstore.dispatch(cart.actions.added())\nconst count = store.getState().cart.count",
      'Ключ cart задаёт расположение ветки состояния.', 'Dispatch отправляет действие и обновляет ветку через редьюсер.',
    ]),
  ],
  mistakes: [{ title: 'Запустить fetch из редьюсера', explanation: 'Редьюсер вычисляет следующее состояние и не запускает внешнюю работу. Для асинхронности используются middleware и соответствующие инструменты.' }, { title: 'Хранить глобально всё подряд', explanation: 'Состояние одного диалога обычно остаётся в компоненте, а вычисляемую сумму проще получить селектором.' }],
  cheatSheet: ['Action описывает событие, dispatch отправляет.', 'Reducer вычисляет состояние.', 'createSlice создаёт редьюсер и действия.', 'configureStore собирает независимые ветки.'],
  questions: [
    single('dispatch', 'Что передаётся в dispatch в базовом Redux?', ['Action', 'CSS-правило', 'Случайное DOM-событие вместо модели'], 0, 'Действие описывает, что произошло.'),
    single('role', 'Что делает reducer?', ['Вычисляет следующее состояние', 'Сам запрашивает сервер', 'Создаёт DOM'], 0, 'Reducer — чистое вычисление из предыдущего значения и действия.'),
    multiple('slice', 'Что помогает создать createSlice?', ['Сгенерированные action creators', 'Редьюсер ветки', 'Автоматический HTTP-сервер'], [0, 1], 'Slice объединяет описание ветки и доступные действия.'),
    single('immer', 'На чём работает state.ids.push внутри обычного slice reducer?', ['На черновике Immer', 'На старой истории браузера', 'На неизменяемом DOM'], 0, 'Immer превращает правку черновика в иммутабельный результат.'),
    single('local', 'Где обычно держать раскрытие одного локального меню?', ['В состоянии компонента', 'Обязательно в Redux', 'В action без состояния'], 0, 'Глобальное хранилище оправдано, когда состояние действительно разделяется.'),
  ],
  interview: [{ question: 'Что такое однонаправленный поток Redux?', answer: 'Интерфейс отправляет событие, редьюсер вычисляет новое состояние, подписчики повторно читают данные.' }, { question: 'Почему кажущаяся мутация внутри createSlice допустима?', answer: 'Она идёт по черновику Immer, который создаёт новое состояние, сохраняя прежнюю версию.' }],
  sources: [{ label: 'Redux Toolkit · Быстрый старт', url: 'https://redux-toolkit.js.org/tutorials/quick-start' }, { label: 'Redux Toolkit · createSlice', url: 'https://redux-toolkit.js.org/api/createSlice' }],
  related: [{ moduleId: 'react', lessonId: 'context-hooks' }, { moduleId: 'redux-toolkit', lessonId: 'react-redux-types' }],
}
export const tasks = [
  analysisExercise('rtk-local-or-global', 'Границы состояния каталога', 'beginner', 'Распределите по владельцам: открыт ли фильтр на одной странице, корзина в шапке и оформлении, сумма цен товаров корзины.', ['Указано, что можно вычислять без хранения.'], 'Раскрытие живёт рядом с фильтром. Корзина — кандидат на общее состояние. Сумму рассчитывают по данным корзины.'),
  analysisExercise('rtk-cart-slice', 'Слайс количества товаров', 'basic', 'Опишите slice с количеством count и действием add на целое число.', ['Payload типизирован.', 'Начальное значение равно 0.'], 'createSlice связывает имя действия, тип данных и вычисление следующего состояния.', { language: 'typescript', code: "import { createSlice, type PayloadAction } from '@reduxjs/toolkit'\nconst cart = createSlice({ name: 'cart', initialState: { count: 0 }, reducers: { add(state, action: PayloadAction<number>) { state.count += action.payload } } })" }),
  analysisExercise('rtk-configure-tree', 'Настройка двух ветвей', 'challenge', 'Настройте store с ветками ui и cart. Отправьте действие cart и покажите обращение к обновлённой ветке.', ['Расположение соответствует ключам reducer.', 'Другой слайс не получает изменение своего состояния.'], 'configureStore использует ключи объекта для структуры корневого состояния.', { language: 'typescript', code: "import { configureStore, createSlice } from '@reduxjs/toolkit'\nconst cart = createSlice({ name: 'cart', initialState: { count: 0 }, reducers: { add(state) { state.count += 1 } } })\nconst ui = createSlice({ name: 'ui', initialState: { open: false }, reducers: {} })\nconst store = configureStore({ reducer: { cart: cart.reducer, ui: ui.reducer } })\nstore.dispatch(cart.actions.add())\nconst count = store.getState().cart.count" }),
]
