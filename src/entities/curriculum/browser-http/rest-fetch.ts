import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'rest-fetch', status: 'ready', order: 3, title: 'REST API, Fetch и JSON',
  description: 'Работайте с адресуемыми ресурсами, проверяйте HTTP и разбирайте тело ответа.',
  durationMinutes: 27, difficulty: 'basic', keywords: ['REST', 'API', 'fetch', 'JSON', 'resource', 'AbortController', 'response.ok', 'json'],
  objectives: ['Связывать действия с ресурсами и HTTP-методами.', 'Обрабатывать сетевой отказ и HTTP-ошибку отдельно.', 'Кодировать тело и проверять формат ответа.'],
  sections: [
    markupSection('http', 'resources', 'Ресурсы и контракт API', 'REST — архитектурный стиль. В практическом HTTP API ресурс получает адрес, а методы и статусы показывают действие и результат. GET /lessons/42 читает одну запись, GET /lessons?topic=css — отфильтрованную коллекцию. JSON часто используется как представление, однако REST не требует именно JSON и не сводится к соглашению о путях.', [
      'Запрос коллекции', 'GET /lessons?topic=css&page=2 HTTP/1.1\nHost: example.com\nAccept: application/json',
      'Адрес описывает коллекцию и набор параметров.', 'Accept сообщает предпочитаемый вид данных.',
    ]),
    markupSection('typescript', 'fetch', 'Статус ответа и чтение тела', 'fetch возвращает Promise<Response>. Сетевой отказ или отмена могут отклонить промис. Получение 404 само по себе обычно не отклоняет его. Проверяйте ok, затем один раз прочитайте тело выбранным методом. response.json асинхронно разбирает JSON и может отклониться при неподходящем содержимом. Даже корректный JSON проверяйте по нужной форме.', [
      'Загрузка с поддержкой отмены', "async function load(path: string, signal: AbortSignal): Promise<unknown> {\n  const response = await fetch(path, { signal })\n  if (!response.ok) throw new Error('HTTP ' + response.status)\n  const data: unknown = await response.json()\n  return data\n}",
      'Сначала получаем Response и проверяем код.', 'Затем читаем тело и не утверждаем его форму без дополнительной проверки.',
    ]),
    markupSection('typescript', 'send', 'Отправка JSON и обработка пустого ответа', 'Чтобы отправить JSON, преобразуйте объект в текст и задайте Content-Type. Для ответа 204 решите, как представить отсутствие результата в вызывающем коде. При отправке новых данных обработайте отказ отдельно от ожидания. Не повторяйте автоматически любые операции создания: их эффект при повторе зависит от серверного контракта.', [
      'Сохраняем подпись урока', "async function rename(url: string, title: string): Promise<void> {\n  const response = await fetch(url, {\n    method: 'PATCH', headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify({ title }),\n  })\n  if (!response.ok) throw new Error('Сохранение отклонено')\n}",
      'Сервер получает текст JSON с нужным заголовком.', 'Успех этой операции не требует чтения тела. Функция возвращает void в Promise.',
    ]),
  ],
  mistakes: [{ title: 'Передать объект напрямую как body', explanation: 'Для JSON передайте результат JSON.stringify и укажите Content-Type.' }, { title: 'Считать response.json подтверждением контракта', explanation: 'Метод разбирает синтаксис. Проверьте необходимые поля отдельно.' }],
  cheatSheet: ['Ресурс адресуется URL, операция выражается методом.', 'fetch может успешно вернуть Response с 4xx.', 'Проверяйте ok, затем формат.', 'Для JSON нужно сериализовать тело запроса.'],
  questions: [
    single('promise', 'Какой тип значения получает успешный await fetch(url)?', ['Response', 'Разобранный JSON всегда', 'Только status number'], 0, 'Response содержит статус, заголовки и поток тела.'),
    single('not-found', 'Какая проверка отличает HTTP 404 от других ошибочных статусов?', ['response.status === 404', '!response.ok', 'response.body === null'], 0, 'Статус точно определяет причину отказа. Значение response.ok равно false для любого статуса вне диапазона 200–299, а наличие тела зависит от ответа.'),
    multiple('post-json', 'Что нужно для отправки JSON в PATCH?', ['Текст JSON', 'Соответствующий Content-Type', 'Вызов response.json до отправки'], [0, 1], 'Тело — сериализованный текст, заголовок объясняет формат.'),
    single('missing', 'Что делать, если сервер вернул 204?', ['Не ожидать тела', 'Всегда вызвать json()', 'Считать отказом'], 0, '204 сообщает об успешной операции без содержимого.'),
    single('style', 'Требует ли REST использовать только JSON?', ['Нет', 'Да', 'Только при GET'], 0, 'Представление ресурса может иметь другой формат.'),
  ],
  interview: [{ question: 'Почему catch не ловит HTTP 404 автоматически?', answer: 'Успешный обмен даёт объект Response, даже если сервер вернул ошибочный статус. Проверка ok выполняется в обработчике.' }, { question: 'Чем response.json отличается от fetch?', answer: 'fetch получает Response, response.json читает его тело и разбирает как JSON.' }],
  sources: [{ label: 'MDN · Using Fetch', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch' }, { label: 'MDN · Обзор HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview' }],
  related: [{ moduleId: 'web-tools', lessonId: 'http-messages' }, { moduleId: 'typescript', lessonId: 'narrowing-api' }],
}
export const tasks = [
  analysisExercise('rest-build-list-url', 'Адрес списка с фильтром', 'beginner', 'Постройте адрес https://example.com/lessons с параметрами topic=js и page=2. Добавьте параметры через URLSearchParams.', ['Путь остаётся /lessons.', 'Строка запроса содержит topic=js и page=2.'], 'Параметры формируют представление списка, не меняя его основного адреса.', { language: 'typescript', code: "const url = new URL('/lessons', 'https://example.com')\nurl.searchParams.set('topic', 'js')\nurl.searchParams.set('page', '2')" }),
  analysisExercise('rest-handle-404', 'Отличаем отсутствие ресурса', 'basic', 'Реализуйте загрузку текста. Отсутствующий ресурс должен дать null, прочие HTTP-ошибки — исключение, успех — тело.', ['Код 404 обработан отдельно.'], 'Проверка статуса предшествует чтению тела.', { language: 'typescript', code: "async function read(url: string): Promise<string | null> {\n  const reply = await fetch(url)\n  if (reply.status === 404) return null\n  if (!reply.ok) throw new Error('HTTP ' + reply.status)\n  return reply.text()\n}" }),
  analysisExercise('rest-save-contract', 'Повтор отправки формы', 'challenge', 'Пользователь не получил ответ на POST создания записи. Объясните, почему автоматически отправлять то же тело повторно можно не всегда.', ['Различены получение ответа и фактическое изменение данных.'], 'Запись могла создаться до разрыва соединения. Для безопасных повторов нужны проверка результата или согласованный с сервером idempotency key.'),
]
