import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'async-thunks', status: 'ready', order: 3, title: 'Асинхронные действия и createAsyncThunk',
  description: 'Описывайте этапы запроса, уточняйте тип ошибки и обрабатывайте отмену.',
  durationMinutes: 26, difficulty: 'challenge', keywords: ['createAsyncThunk', 'thunk', 'pending', 'fulfilled', 'rejected', 'unwrap', 'rejectWithValue', 'AbortSignal'],
  objectives: ['Разделять внешнюю работу и чистые редьюсеры.', 'Обрабатывать жизненный цикл запроса.', 'Различать rejected action, unwrap и отмену.'],
  sections: [
    markupSection('typescript', 'thunk', 'Функция-операция для middleware', 'Thunk — функция, которую middleware исполняет с доступом к dispatch и getState. createAsyncThunk оборачивает асинхронную работу и генерирует pending, fulfilled и rejected. Это позволяет хранить состояние процесса в слайсе, а выполнять запрос вне редьюсера. Сначала проверьте HTTP-статус. Ошибку запроса преобразуйте в предсказуемый результат.', [
      'Читаем текст урока', "import { createAsyncThunk } from '@reduxjs/toolkit'\nconst fetchLesson = createAsyncThunk<string, string>('lesson/fetch', async (id, { signal }) => {\n  const reply = await fetch('/api/lesson/' + encodeURIComponent(id), { signal })\n  if (!reply.ok) throw new Error('Ошибка запроса')\n  return reply.text()\n})",
      'Первый параметр типа — успешный результат, второй — аргумент при dispatch.', 'Сигнал можно передать API, которое поддерживает отмену.',
    ]),
    markupSection('typescript', 'lifecycle', 'Актуальное состояние запроса', 'В extraReducers добавляют реакции на этапы операции. При pending можно запомнить meta.requestId. При успехе и ошибке обновляйте состояние только для активного запроса, если экран работает по принципу последнего запуска. Для независимых ресурсов проще вести статусы по ключу. Такой выбор защищает от позднего ответа предыдущего запроса.', [
      'Принимаем только актуальный ответ', "import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'\nconst load = createAsyncThunk('note/load', async (id: string) => id)\nconst initial: { active?: string; data?: string } = {}\nconst note = createSlice({ name: 'note', initialState: initial, reducers: {}, extraReducers: builder => {\n  builder.addCase(load.pending, (state, action) => { state.active = action.meta.requestId })\n    .addCase(load.fulfilled, (state, action) => {\n      if (state.active === action.meta.requestId) state.data = action.payload\n    })\n} })",
      'Последний запуск заменяет active.', 'Пришедший ответ сравнивается с текущим активным идентификатором.',
    ]),
    markupSection('typescript', 'errors', 'Ошибки, unwrap и отмена', 'Promise от dispatch thunk обычно разрешается итоговым action, даже если это rejected. Чтобы получить обычный результат или исключение, вызывайте unwrap. rejectWithValue позволяет сохранить прикладную ошибку в payload. Возвращённое dispatch значение поддерживает abort, а внутри thunk передаётся signal. Отмена не означает, что удалённый сервер отменил свою работу.', [
      'Считываем известную прикладную ошибку', "import { configureStore, createAsyncThunk, createReducer } from '@reduxjs/toolkit'\nconst send = createAsyncThunk<string, string, { rejectValue: string }>('form/send', async (name, api) => {\n  if (name.trim() === '') return api.rejectWithValue('Имя обязательно')\n  return name.trim()\n})\nconst store = configureStore({ reducer: createReducer(0, () => {}) })\nasync function submit(name: string) {\n  try { return await store.dispatch(send(name)).unwrap() }\n  catch (error) { return typeof error === 'string' ? error : 'Ошибка' }\n}",
      'Пустое имя создаёт rejected с прикладным payload.', 'unwrap превращает итоговое действие в привычное получение результата или отказа.',
    ]),
  ],
  mistakes: [{ title: 'Ожидать обычный catch у dispatch(thunk)', explanation: 'Промис dispatch разрешается итоговым action. Для обыкновенной обработки ошибки используйте unwrap или проверку действия.' }, { title: 'Игнорировать порядок ответов', explanation: 'Два запуска могут завершиться в обратном порядке. Учитывайте requestId, ключ запроса или отмену.' }],
  cheatSheet: ['Thunk выполняет внешнюю работу.', 'pending, fulfilled и rejected меняют состояние через редьюсеры.', 'unwrap извлекает значение или ошибку.', 'requestId и abort помогают управлять конкурентными запросами.'],
  questions: [
    single('phases', 'Какое действие соответствует началу операции?', ['pending', 'fulfilled', 'cleanup'], 0, 'pending сообщает, что работа запущена.'),
    single('unwrap', 'Что возвращает dispatch createAsyncThunk при отказе без unwrap?', ['Итоговое rejected action в разрешённом промисе', 'Всегда отклонённый промис', 'DOM-элемент'], 0, 'Redux Toolkit возвращает действие для предсказуемой обработки.'),
    multiple('race-control', 'Что помогает отличать устаревший результат?', ['Сравнивать requestId', 'Отменять предыдущий запрос', 'Считать, что запущенный первым всегда приходит первым'], [0, 1], 'Ответы могут завершаться в любом порядке.'),
    single('payload', 'Чем передать известную ошибку формы в rejected payload?', ['rejectWithValue', 'useSelector', 'setTimeout'], 0, 'Метод формирует rejected с прикладным значением.'),
    single('network', 'Что передать fetch для связи с отменой thunk?', ['signal', 'Название reducer', 'Имя CSS-класса'], 0, 'AbortSignal поддерживает отмену fetch.'),
  ],
  interview: [{ question: 'Что генерирует createAsyncThunk?', answer: 'Thunk и action creators для pending, fulfilled и rejected, которыми можно управлять состоянием процесса.' }, { question: 'Для чего unwrap?', answer: 'Чтобы получить успешный payload или исключение из итогового действия и использовать обычный try/catch.' }],
  sources: [{ label: 'Redux Toolkit · createAsyncThunk', url: 'https://redux-toolkit.js.org/api/createAsyncThunk' }],
  related: [{ moduleId: 'redux-toolkit', lessonId: 'react-redux-types' }, { moduleId: 'redux-toolkit', lessonId: 'rtk-query' }],
}
export const tasks = [
  analysisExercise('rtk-thunk-life', 'Статусы загрузки главы', 'beginner', 'Опишите изменения интерфейса при pending, fulfilled и rejected. Данные прошлой главы не должны считаться результатом новой загрузки.', ['Показаны ожидание, результат и ошибка.'], 'На pending обозначьте загрузку новой главы. При успехе запишите полученный ответ, при отказе покажите причину и возможность повторить.'),
  analysisExercise('rtk-thunk-create', 'Типизированная загрузка текста', 'basic', 'Создайте createAsyncThunk, принимающий slug и возвращающий текст. Учитывайте HTTP-статус и сигнал отмены.', ['Указан тип аргумента и результата.'], 'Payload creator выполняет запрос вне редьюсера, а fetch получает signal.', { language: 'typescript', code: "import { createAsyncThunk } from '@reduxjs/toolkit'\nconst load = createAsyncThunk<string, string>('lesson/load', async (slug, { signal }) => {\n  const response = await fetch('/api/' + encodeURIComponent(slug), { signal })\n  if (!response.ok) throw new Error('Ответ сервера')\n  return response.text()\n})" }),
  analysisExercise('rtk-thunk-late', 'Поздний ответ старого поиска', 'challenge', 'Первый поиск пришёл после второго и затёр список. Опишите, как сохранить правило «последний запуск побеждает».', ['Указан идентификатор или отмена.', 'Проверка применяется к успеху и ошибке.'], 'В pending сохраните meta.requestId активного запроса. При fulfilled/rejected меняйте экран только для этого id. По возможности отменяйте предыдущую работу.'),
]
