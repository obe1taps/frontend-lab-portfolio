import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'rtk-query', status: 'ready', order: 4, title: 'RTK Query: кэш запросов и мутации',
  description: 'Подключайте типизированные запросы, используйте общий кэш и обновляйте данные после изменения.',
  durationMinutes: 26, difficulty: 'challenge', keywords: ['RTK Query', 'createApi', 'fetchBaseQuery', 'query', 'mutation', 'cache', 'tags', 'providesTags', 'invalidatesTags'],
  objectives: ['Различать query и mutation.', 'Подключать сервис к store.', 'Объяснять ключ кэша и инвалидирование.'],
  sections: [
    markupSection('tsx', 'query', 'Endpoint чтения и генерируемый хук', 'RTK Query хранит серверные данные, состояние запросов и подписки. createApi описывает сервис, а fetchBaseQuery упрощает сетевые обращения. Query чаще соответствует чтению и получает кэш по имени endpoint и сериализованным аргументам. Одинаковый запрос нескольких подписчиков может переиспользовать кэш.', [
      'Читаем карточку урока', "import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'\ntype Lesson = { id: string; title: string }\nconst api = createApi({ baseQuery: fetchBaseQuery({ baseUrl: '/api/' }), endpoints: builder => ({\n  lesson: builder.query<Lesson, string>({ query: id => 'lessons/' + encodeURIComponent(id) })\n}) })\nfunction Title({ id }: { id: string }) {\n  const { data, isLoading, isError } = api.useLessonQuery(id)\n  if (isLoading) return <p>Загрузка</p>\n  if (isError) return <p>Не удалось загрузить</p>\n  return <h2>{data?.title ?? 'Урок'}</h2>\n}",
      'Типы endpoint задают форму успешных данных и аргумента.', 'Хук отражает состояние подписки и отдаёт доступные данные.',
    ]),
    markupSection('typescript', 'setup', 'Reducer и middleware сервиса', 'Для поддержки кэша подключите reducer сервиса по api.reducerPath и добавьте api.middleware к стандартным middleware configureStore. Это обеспечивает управление жизненным циклом запросов. Для рефетча по фокусу и восстановлению соединения при соответствующей настройке можно подключить setupListeners.', [
      'Устанавливаем API в store', "import { configureStore } from '@reduxjs/toolkit'\nimport { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'\nconst api = createApi({ baseQuery: fetchBaseQuery({ baseUrl: '/api/' }), endpoints: () => ({}) })\nconst store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: defaults => defaults().concat(api.middleware) })",
      'Reducer хранит структуру кэша в собственной ветке.', 'Middleware обеспечивает связанные действия по запросам и подпискам.',
    ]),
    markupSection('typescript', 'tags', 'Изменения и инвалидирование', 'Mutation запускается явно и применяется для операций изменения. Теги связывают кэш чтения и последствия записи: query объявляет providesTags, мутация — invalidatesTags. При инвалидировании активные подписки могут обновить данные. Используйте точные теги, если нужно обновить конкретную запись, а не все списки. Кэш сервера и локальный черновик интерфейса имеют разных владельцев.', [
      'Связываем чтение и переименование', "import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'\ntype Item = { id: string; name: string }\nconst api = createApi({ baseQuery: fetchBaseQuery({ baseUrl: '/api/' }), tagTypes: ['Item'], endpoints: build => ({\n  item: build.query<Item, string>({ query: id => 'items/' + id, providesTags: (_value, _error, id) => [{ type: 'Item', id }] }),\n  rename: build.mutation<Item, Item>({ query: ({ id, name }) => ({ url: 'items/' + id, method: 'PATCH', body: { name } }), invalidatesTags: (_value, error, row) => error ? [] : [{ type: 'Item', id: row.id }] })\n}) })",
      'Запрос чтения помечает кэш тегом конкретной карточки.', 'После успешной мутации такой тег инвалидируется.',
    ]),
  ],
  mistakes: [{ title: 'Дублировать результаты query в отдельном слайсе без причины', explanation: 'Второй источник истины может рассинхронизироваться. Читайте кэш напрямую или выделяйте отдельно только данные приложения.' }, { title: 'Забыть middleware API', explanation: 'Reducer хранит состояние, но управление запросами и подписками требует middleware.' }],
  cheatSheet: ['Query обычно читает и кэширует.', 'Mutation запускается явно при изменении.', 'Ключ query учитывает endpoint и аргумент.', 'Теги связывают изменение с нужными данными кэша.'],
  questions: [
    single('key', 'Что обычно формирует ключ кэша RTK Query?', ['Endpoint и сериализованные аргументы', 'Только имя React-компонента', 'Цвет кнопки'], 0, 'Одинаковый endpoint с одинаковым аргументом разделяет запись.'),
    single('write', 'Что удобно использовать для PATCH?', ['Mutation', 'Только useState', 'Отдельный селектор без вызова'], 0, 'Mutation запускает изменение явно.'),
    multiple('setup', 'Что нужно подключить к store?', ['Reducer сервиса', 'Middleware сервиса', 'Сервер SQL внутри React'], [0, 1], 'Обе части обеспечивают кэш и управление запросами.'),
    single('tags', 'Как сообщить, что кэш чтения надо переоценить после изменения?', ['invalidatesTags', 'textContent', 'Новый ключ React без связи'], 0, 'Мутация инвалидирует поданную query метку.'),
    single('scope', 'Где оставить временный текст формы переименования?', ['Локально рядом с формой', 'Обязательно дублировать в query cache', 'В DOM-атрибуте класса'], 0, 'Неподтверждённый ввод относится к состоянию интерфейса.'),
  ],
  interview: [{ question: 'Почему RTK Query удобнее вручную написанных загрузчиков для нескольких экранов?', answer: 'Он управляет подписками, переиспользуемым кэшем, статусами и обновлением по тегам.' }, { question: 'Что происходит после инвалидирования тега?', answer: 'Связанные данные кэша считаются устаревшими. Активный query может быть запрошен снова.' }],
  sources: [{ label: 'Redux Toolkit · RTK Query', url: 'https://redux-toolkit.js.org/rtk-query/overview' }, { label: 'Redux Toolkit · Автоматическое обновление', url: 'https://redux-toolkit.js.org/rtk-query/usage/automated-refetching' }],
  related: [{ moduleId: 'redux-toolkit', lessonId: 'async-thunks' }, { moduleId: 'react', lessonId: 'routing-api' }],
}
export const tasks = [
  analysisExercise('rtk-query-shared-cache', 'Одна карточка на двух экранах', 'beginner', 'Два компонента используют одну конечную точку RTK Query для загрузки одной и той же карточки по id. Объясните, как они получают общий результат.', ['Указаны endpoint, аргумент и подписки.'], 'Компоненты подписываются на одну запись кэша при совпадающем endpoint и аргументе. Статусы и результат читаются из общего источника.'),
  analysisExercise('rtk-query-setup-store', 'Подключение сервиса к store', 'basic', 'Создайте API с типизированным чтением строк и подключите его reducer и middleware к store.', ['Редьюсер использует reducerPath.', 'Стандартные middleware сохраняются.'], 'Middleware добавляется к стандартному набору, не заменяя его.', { language: 'typescript', code: "import { configureStore } from '@reduxjs/toolkit'\nimport { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'\nconst api = createApi({ baseQuery: fetchBaseQuery({ baseUrl: '/api/' }), endpoints: build => ({ rows: build.query<string[], void>({ query: () => 'rows' }) }) })\nconst store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: defaults => defaults().concat(api.middleware) })" }),
  analysisExercise('rtk-query-invalidate-one', 'Обновление одной карточки', 'challenge', 'Два запроса читают уроки с id 1 и 2. Мутация меняет только второй. Опишите теги для адресного обновления и отличие от общего тега списка.', ['Мутация инвалидирует тег с id 2.', 'Указано назначение общего тега списка.'], 'Query объявляет { type: "Lesson", id } для каждой записи. Mutation инвалидирует только id 2. Общий тег списка удобен, если состав списка изменился и надо перечитать весь его набор.'),
]
