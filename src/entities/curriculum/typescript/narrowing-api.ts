import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'
import { exercise } from './material'

export const lesson: ReadyLesson = {
  id: 'narrowing-api', status: 'ready', order: 5, title: 'Типизация HTTP и проверка ответов API',
  description: 'Типизируйте асинхронный ответ и различайте отказ запроса, неверный JSON и неожиданную форму данных.',
  durationMinutes: 36, difficulty: 'challenge', keywords: ['type guards', 'narrowing', 'unknown', 'api', 'async', 'Promise', 'fetch', 'runtime validation'],
  objectives: ['Различать сетевую ошибку, HTTP-статус и ошибки тела ответа.', 'Подготовить данные из HTTP-ответа для компонента.', 'Выбрать поведение интерфейса для каждого исхода.'],
  sections: [
    markupSection('typescript', 'guards', "Отмена и сбой до получения ответа", "Запрос может отклониться до получения Response. Пользовательская отмена и ошибка соединения ведут к разным действиям: отменённый запрос обычно не требует уведомления, после ошибки можно предложить повтор. При стандартной отмене через AbortController браузер отклоняет запрос исключением AbortError. Если приложению известно состояние самого сигнала, его также можно использовать при классификации.", [
      "Определяем реакцию интерфейса на отклонённый запрос", "type RequestProblem = { kind: 'cancelled' } | { kind: 'network'; message: string }\nfunction identifyProblem(reason: unknown): RequestProblem {\n  if (reason instanceof DOMException && reason.name === 'AbortError') return { kind: 'cancelled' }\n  return { kind: 'network', message: reason instanceof Error ? reason.message : 'Соединение прервано' }\n}",
      "Стандартная отмена получает собственный вариант без сообщения об ошибке.",
      "Остальные значения приводим к понятному сообщению. Причина отклонения может отличаться от Error.",
    ]),
    markupSection('typescript', 'discriminator', "Какие сбои позволяют повторить запрос", "Модель ошибки нужна не только для текста. Для временного сетевого сбоя и перегрузки сервера можно предложить повтор. При 404 полезнее вернуть пользователя к списку. Некорректная форма успешного ответа может означать несовместимость версий и требует отдельного сообщения.", [
      "Кнопка повтора для временного сбоя", "type Failure = { kind: 'network' } | { kind: 'http'; code: number } | { kind: 'invalid' }\nfunction canRetry(failure: Failure): boolean {\n  if (failure.kind === 'network') return true\n  return failure.kind === 'http' && (failure.code === 429 || failure.code >= 500)\n}",
      "Только HTTP-ветка читает code.",
      "Статус 429 может требовать ожидания по Retry-After. Здесь функция определяет возможность повтора, автоматической попытки нет.",
    ]),
    markupSection('typescript', 'external', "Преобразование данных после разбора JSON", "Декодер может вернуть готовый объект вместо логического предиката. Так можно обработать внешние имена полей и выбрать минимальный набор для компонента. Ошибка формы возвращается значением и не смешивается с исключением парсинга.", [
      "Декодируем имя и идентификатор карточки", "type CardView = { id: number; title: string }\nfunction decodeCard(payload: unknown): CardView | null {\n  if (!payload || typeof payload !== 'object' || !('id' in payload) || !('display_name' in payload)) return null\n  if (typeof payload.id !== 'number' || typeof payload.display_name !== 'string') return null\n  return { id: payload.id, title: payload.display_name.trim() }\n}",
      "Вход остаётся unknown до подтверждения структуры.",
      "Декодер создаёт объект с именами полей интерфейса и очищенным текстом. Неподходящий объект даёт null.",
    ]),
    markupSection('typescript', 'async-boundary', 'Асинхронная граница HTTP', 'Fetch возвращает ответ с ok и status. Ответы 404 и 500 сами по себе не отклоняют промис, поэтому проверку статуса делайте до чтения тела. Сетевой сбой или отмена отклоняют промис. Метод json тоже возвращает промис и может не разобрать тело. После разбора ещё требуется проверка формы. Разные причины полезны для интерфейса: повторить запрос, показать сообщение о статусе или сообщить о несовместимом ответе.', [
      'Загрузка заголовка с отдельными исходами',
      "type LoadTitle = { kind: 'ready'; title: string }\n  | { kind: 'http'; code: number }\n  | { kind: 'invalid' }\n  | { kind: 'request-error'; message: string }\nasync function loadTitle(url: string): Promise<LoadTitle> {\n  let response: Response\n  try {\n    response = await fetch(url)\n  } catch (error) {\n    return { kind: 'request-error', message: error instanceof Error ? error.message : 'Запрос не выполнен' }\n  }\n  if (!response.ok) return { kind: 'http', code: response.status }\n  try {\n    const value: unknown = await response.json()\n    if (typeof value === 'object' && value !== null && 'title' in value && typeof value.title === 'string') {\n      return { kind: 'ready', title: value.title }\n    }\n  } catch {\n    return { kind: 'invalid' } // Успешный HTTP, но тело не удалось разобрать.\n  }\n  return { kind: 'invalid' }\n}",
      'Первый try отвечает за этап получения Response. HTTP-ошибка уже является полученным ответом.',
      'После успешного статуса разбираем тело, проверяем неизвестное значение и возвращаем полезный для UI исход.',
      'В приложении отмену можно моделировать отдельно, если запрос использует AbortSignal.',
    ]),
  ],
  mistakes: [{ title: 'Заменить проверку через as User', explanation: 'Приведение не проверяет значения. Неправильный ответ останется неправильным в браузере.' }, { title: 'Забыть null при typeof value === "object"', explanation: 'typeof null также возвращает object. Исключите null до обращения к полям.' }],
  cheatSheet: ['unknown требует проверки перед использованием.', 'Дискриминант выбирает ветку объединения.', 'Пользовательский type guard должен соответствовать реальным проверкам.', 'HTTP-статус и структура JSON проверяются отдельно.'],
  questions: [
    single('narrow', 'Что доступно после typeof input === "string"?', ['Строковые методы внутри ветки', 'Любые свойства без проверки', 'Только числовые методы'], 0, 'Проверка сужает тип к string.'),
    single('null', 'Зачем отдельно проверять value !== null после typeof value === "object"?', ['null тоже даёт object', 'null всегда строка', 'TypeScript стирает if'], 0, 'Исторически typeof null возвращает строку object.'),
    multiple('api', 'Что нужно проверить после внешнего запроса?', ['HTTP-результат', 'Структуру полученных данных', 'Цвет иконки'], [0, 1], 'Успешный статус не гарантирует правильность данных.'),
    single('discriminator', 'Какой вариант помогает сузить тип Result?', ['Сравнение result.status с известным литералом', 'Один только as Result', 'Изменение font-size'], 0, 'Проверка общего литерального поля исключает несовместимые ветки.'),
    single('truthy', 'Почему if (count) может быть неверной проверкой отсутствия?', ['count = 0 тоже ложен', 'Числа нельзя сравнивать', 'Только undefined истинно'], 0, 'Ноль может быть корректным полученным значением.'),
    single('http-response', 'Что обычно возвращает fetch при ответе 404?', ['Отклонённый промис', 'Response с ok равным false', 'undefined'], 1, 'HTTP-отказ передаётся как ответ. Сетевой сбой отклоняет промис.'),
    single('json-shape', 'JSON разобран без ошибки. Что известно о структуре результата?', ['Она совпадает с объявленным типом', 'В JSON обязательно был объект', 'Её ещё нужно проверить'], 2, 'JSON описывает синтаксис значений. Успешный разбор не подтверждает поля контракта приложения.'),
  ],
  interview: [
    { question: 'Что делает пользовательский type guard?', answer: 'Проверяет значение в рантайме и сообщает проверяющему типы, какую форму считать допустимой в истинной ветке.' },
    { question: 'В чём риск необоснованного as после response.json?', answer: 'Аннотация не меняет данные. Неожиданное поле может привести к исключению или неверному интерфейсу.' },
    { question: 'Как различить отказ HTTP, сетевой сбой и некорректный JSON при загрузке карточки?',
      answer: 'Сетевой сбой обрабатываю в catch вокруг fetch. HTTP-статус проверяю по response.ok до чтения тела. Разбор JSON и подтверждение его формы — отдельные шаги. Для UI возвращаю варианты по общему дискриминанту, чтобы выбирать понятное сообщение.' },
  ],
  sources: [{ label: 'TypeScript · Narrowing', url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html' }, { label: 'MDN · Fetch API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API' }],
  prerequisites: [{ moduleId: 'typescript', lessonId: 'type-guard-functions' }, { moduleId: 'typescript', lessonId: 'assertions-satisfies' }],
  related: [{ moduleId: 'javascript-advanced', lessonId: 'modules-json' }],
}
export const tasks = [
  { ...analysisExercise('ts-guard-label', 'Подпись для числа и строки', 'beginner', 'Примите number | string. Число преобразуйте в строку, строку очистите. Не используйте any и as.', ['Строковый метод работает только с узкой веткой.'], 'Проверка typeof управляет доступными операциями в каждой ветке.', { language: 'typescript', code: "function format(value: number | string): string {\n  return typeof value === 'number' ? String(value) : value.trim()\n}" }), hint: "Начните с проверки, для какого варианта доступен trim." },
  { ...analysisExercise('ts-guard-visibility', 'Статусы загрузки и отказа', 'basic', 'Опишите loading, ready с rows и error с message. Верните число строк только для ready, для остальных — null.', ['Поля веток не смешиваются.'], 'Ветка ready распознаётся по общему литеральному полю.', { language: 'typescript', code: "type Load = { status: 'loading' } | { status: 'ready'; rows: string[] } | { status: 'error'; message: string }\nfunction rowCount(load: Load): number | null {\n  return load.status === 'ready' ? load.rows.length : null\n}" }), hint: "Используйте общий признак, который различает все варианты состояния." },
  { ...analysisExercise('ts-guard-unknown-request', 'Проверка формы товара', 'challenge', 'Реализуйте проверку unknown. Верните true с сужением до Product, только если существует объект с числовым id и строковым title.', ['Исключены null и примитивы.', 'Оба свойства проверяются в рантайме.'], 'Предикат даёт компилятору основание использовать Product в истинной ветке.', { language: 'typescript', code: "type Product = { id: number; title: string }\nfunction isProduct(input: unknown): input is Product {\n  return typeof input === 'object' && input !== null &&\n    'id' in input && typeof input.id === 'number' &&\n    'title' in input && typeof input.title === 'string'\n}" }), hint: "Проверьте наличие объекта и оба поля отдельно, прежде чем сообщать суженный тип." },
  exercise('ts-api-decode-count', 'Счётчик из ответа API', 'challenge',
    "Реализуйте decodeCount(raw) для JSON-строки. Для объекта с целым неотрицательным count верните { kind: 'ready', count }. Некорректная форма даёт { kind: 'shape' }, а ошибка разбора — { kind: 'parse' }. Назовите тип результата CountResult.",
    ['Ошибки синтаксиса и формы различаются.', 'Ноль — корректное значение, строки и отрицательные числа отклоняются.'],
    'Изолируйте этап разбора и проверьте данные после того, как получили неизвестное значение.',
    "type CountResult = { kind: 'ready'; count: number } | { kind: 'shape' } | { kind: 'parse' }\nfunction decodeCount(raw: string): CountResult {\n  let value: unknown\n  try { value = JSON.parse(raw) } catch { return { kind: 'parse' } }\n  if (typeof value === 'object' && value !== null && 'count' in value\n      && typeof value.count === 'number' && Number.isInteger(value.count) && value.count >= 0) {\n    return { kind: 'ready', count: value.count }\n  }\n  return { kind: 'shape' }\n}",
    'JSON.parse отвечает за синтаксис. Проверки после него подтверждают объект, поле и допустимое значение. Дискриминант помогает UI выбрать корректное сообщение.'),
  exercise('ts-api-async-catalog', 'Безопасная асинхронная загрузка названия', 'challenge',
    "Функция loadCaption(read) принимает функцию без аргументов, возвращающую Promise<unknown>. Если она возвращает объект со строковым title, выдайте { kind: 'ready', title }. Неверная форма даёт { kind: 'shape' }. При отклонении промиса верните { kind: 'failed', message }, где message берётся из Error, а для остальных причин равен «Запрос не выполнен». Опишите тип CaptionResult.",
    ['Внешний результат имеет тип unknown до проверки.', 'Функция возвращает обещание дискриминированного результата.', 'Неправильная форма отличается от отклонения запроса.'],
    'Отделите ожидание источника от проверки формы. Значение в catch тоже надо проверить.',
    "type CaptionResult = { kind: 'ready'; title: string } | { kind: 'shape' } | { kind: 'failed'; message: string }\nasync function loadCaption(read: () => Promise<unknown>): Promise<CaptionResult> {\n  let value: unknown\n  try { value = await read() } catch (error) {\n    return { kind: 'failed', message: error instanceof Error ? error.message : 'Запрос не выполнен' }\n  }\n  if (typeof value === 'object' && value !== null && 'title' in value && typeof value.title === 'string') {\n    return { kind: 'ready', title: value.title }\n  }\n  return { kind: 'shape' }\n}",
    'Входной callback подменяет источник данных, поэтому один контракт подходит браузерному запросу и локальной проверке. После await проверяется структура, а catch нормализует причины сбоя.'),
]
