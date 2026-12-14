import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'typescript-react', status: 'ready', order: 3, title: 'Собеседование: TypeScript и React',
  description: 'Покажите понимание типов, снимков состояния и жизненного цикла.',
  durationMinutes: 22, difficulty: 'basic', keywords: ['собеседование TypeScript', 'собеседование React', 'unknown', 'narrowing', 'state snapshot', 'effects', 'React questions'],
  objectives: ['Объяснять границу статических типов.', 'Прослеживать взаимодействие props, state и событий.', 'Различать вычисление для рендера и эффект.'],
  sections: [
    markupSection('typescript', 'types', 'Типы описывают ожидания, проверки защищают вход', 'На собеседовании отличайте unknown от any. Если данные приходят из сети, покажите конкретную проверку структуры. Используйте объединения, чтобы отделять режимы, и не выдавайте as за валидацию. TypeScript действует до выполнения.', [
      'Уточняем наличие строки', "function heading(data: unknown): string {\n  if (typeof data !== 'object' || data === null || !('title' in data)) return 'Без заголовка'\n  return typeof data.title === 'string' ? data.title : 'Без заголовка'\n}",
      'Проверка исключает null и отсутствие свойства.', 'Последняя проверка подтверждает тип title в рантайме.',
    ]),
    markupSection('tsx', 'state', 'Снимки состояния в одном обработчике', 'Если новый результат зависит от очереди обновлений, используйте предыдущий state как параметр функции. Местную переменную менять вместо state нельзя. При ответе покажите один клик, два обновления и ожидаемый результат, чтобы объяснить не только определение.', [
      'Два приращения в одном событии', "import { useState } from 'react'\nfunction Counter() {\n  const [count, setCount] = useState(0)\n  function addTwo() { setCount(n => n + 1); setCount(n => n + 1) }\n  return <button onClick={addTwo}>{count}</button>\n}",
      'Очередь применяет два updater один за другим.', 'Обработчик не читает промежуточное состояние из count.',
    ]),
    markupSection('tsx', 'effects', 'Эффект и производные значения', 'Если UI можно целиком описать из props и state, вычислите значение при рендере. useEffect нужен для внешних ресурсов и систем, например подписки. По вопросу об оптимизации сначала назовите измерение. memo, useMemo и useCallback не заменяют правильные зависимости или чистоту рендера.', [
      'Сумма вычисляется без эффекта', 'function Total({ prices }: { prices: number[] }) {\n  const sum = prices.reduce((total, price) => total + price, 0)\n  return <output>{sum}</output>\n}',
      'Сумма определяется текущим массивом.', 'Второй снимок этого же значения в state не нужен.',
    ]),
  ],
  mistakes: [{ title: 'Говорить, что TypeScript меняет данные', explanation: 'Аннотация только описывает контракт. Результат проверяется отдельным кодом.' }, { title: 'Хранить производное состояние без причины', explanation: 'Две копии одних данных сложнее синхронизировать. Начните с вычисления в рендере.' }],
  cheatSheet: ['unknown сужается проверкой.', 'Аннотации не меняют входные данные.', 'Updater читает очередь состояния.', 'Эффекты синхронизируют внешнее.'],
  questions: [
    single('type', 'Какой тип лучше для ещё не проверенного JSON?', ['unknown', 'Гарантированный User через as', 'always string'], 0, 'unknown требует проверки перед использованием.'),
    single('queue', 'Что нужно для двух последовательных обновлений от предыдущего числа?', ['Два updater', 'Изменить const state', 'Сразу прочитать новый count после setCount'], 0, 'Updater применяется к предыдущему результату очереди.'),
    multiple('effects', 'Что оправдывает внешний эффект?', ['Подписка на внешний ресурс', 'Синхронизация заголовка документа', 'Склейка двух props для текста'], [0, 1], 'Склейка вычисляется без эффекта.'),
    single('keys', 'Что происходит при смене key формы?', ['Её местное состояние может сброситься', 'TypeScript удаляет класс', 'Всегда меняется база данных'], 0, 'Ключ меняет идентичность экземпляра.'),
    single('memo', 'Как обосновать оптимизацию React?', ['Измерить дорогой сценарий', 'Любой useMemo обязателен', 'Отключить все зависимости'], 0, 'Оптимизация решает подтверждённую проблему.'),
  ],
  interview: [{ question: 'Чем unknown безопаснее any?', answer: 'unknown заставляет проверить вход до доступа к полям. any отключает такую гарантию.' }, { question: 'Когда не нужно использовать useEffect?', answer: 'Когда работу можно выполнить при рендере из входов или связать с явным событием. Эффект нужен для внешней синхронизации.' }],
  sources: [{ label: 'TypeScript · Narrowing', url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html' }, { label: 'React · Состояние как снимок', url: 'https://react.dev/learn/state-as-a-snapshot' }, { label: 'React · Когда эффекты не нужны', url: 'https://react.dev/learn/you-might-not-need-an-effect' }],
  related: [{ moduleId: 'typescript', lessonId: 'narrowing-api' }, { moduleId: 'react', lessonId: 'memo-render' }],
}
export const tasks = [
  analysisExercise('interview-type-runtime', 'Неверный id в JSON', 'beginner', 'В API иногда id строка, а тип описан как number. Расскажите, что увидит приложение и где поставить проверку.', ['Не предлагается as как валидатор.'], 'Проверяйте вход как unknown на границе разбора. Дальше UI получит подтверждённое значение или понятный отказ.'),
  analysisExercise('interview-react-queued', 'Очередь двух кликов', 'basic', 'Объясните результат двух updater в одном клике и отличие от двух setCount(count + 1) из того же рендера.', ['Различается снимок и функциональный updater.'], 'Updater читают результаты очереди, а два выражения count + 1 используют одно и то же значение из замыкания.'),
  analysisExercise('interview-react-memo-proof', 'Проверка предложения React.memo', 'challenge', 'Компонент получает объект props, создаваемый заново на каждый рендер. Объясните, почему memo может не помочь и что проверить до правки.', ['Есть оценка идентичности и измерение.'], 'Поверхностное сравнение увидит новую ссылку. Измерьте фактические затраты, упростите props до используемых значений и повторите профиль, прежде чем добавлять мемоизацию.'),
]
