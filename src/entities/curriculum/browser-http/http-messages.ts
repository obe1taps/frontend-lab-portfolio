import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'http-messages', status: 'ready', order: 2, title: 'HTTP-методы, статусы и заголовки',
  description: 'Читайте контракт запросов и различайте результат операции, формат данных и кэширование.',
  durationMinutes: 24, difficulty: 'basic', keywords: ['HTTP methods', 'HTTP status', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'headers', 'Accept', 'Content-Type', 'idempotency'],
  objectives: ['Выбирать метод по намерению операции.', 'Интерпретировать типичные коды ответа.', 'Отличать заголовок предпочтения от фактического формата.'],
  sections: [
    markupSection('http', 'methods', 'Методы и их намерение', 'GET получает ресурс. POST передаёт данные для обработки и часто создаёт запись. PUT обычно задаёт полное состояние по известному адресу, PATCH частично меняет его, DELETE удаляет ресурс. Идемпотентность относится к эффекту повторов, а не обязательному совпадению статусов. GET, PUT и DELETE определены как идемпотентные, для PATCH это зависит от контракта.', [
      'Передаём новое название', 'PATCH /lessons/42 HTTP/1.1\nHost: example.com\nContent-Type: application/json\n\n{"title":"Новый урок"}',
      'Изменение относится к конкретному уроку.', 'Content-Type сообщает, как разобрать тело.',
    ]),
    markupSection('http', 'status', 'Статусы определяют исход', '2xx — успех. 200 часто содержит данные, 201 обозначает создание, 204 не имеет тела. 3xx включает перенаправления и 304 Not Modified для условного запроса. 4xx описывает проблему с запросом или доступом, 5xx — сбой на стороне сервера или посредника. 401 сообщает об отсутствии подходящей аутентификации, 403 — об отказе в выполнении.', [
      'Ресурс успешно создан', 'HTTP/1.1 201 Created\nLocation: /lessons/42\nContent-Type: application/json\n\n{"id":42}',
      'Статус отличается от 200 по смыслу создания.', 'Location указывает адрес результата.',
    ]),
    markupSection('http', 'headers', 'Предпочтение, представление и кэш', 'Accept в запросе сообщает, какие форматы предпочитает клиент. Content-Type описывает фактический тип тела. Cache-Control управляет условиями кэширования. ETag позволяет валидировать сохранённое представление через If-None-Match. При совпадении сервер может вернуть 304 без нового тела.', [
      'Проверяем закэшированную версию', 'GET /lessons/42 HTTP/1.1\nHost: example.com\nAccept: application/json\nIf-None-Match: "lesson-42-v3"',
      'Клиент запрашивает JSON.', 'Условный заголовок сообщает идентификатор имеющейся версии.',
    ]),
  ],
  mistakes: [{ title: 'Читать JSON-тело у 204', explanation: 'У 204 тела нет. Обработайте этот статус до вызова response.json().' }, { title: 'Путать Accept и Content-Type', explanation: 'Один описывает приемлемый ответ, другой — фактическое тело сообщения.' }],
  cheatSheet: ['GET читает, POST обрабатывает, PUT задаёт, PATCH меняет частично, DELETE удаляет.', '201 — создание, 204 — без тела.', '401 — аутентификация, 403 — отказ.', 'Accept и Content-Type отвечают на разные вопросы.'],
  questions: [
    single('create', 'Какой статус обычно означает создание ресурса?', ['201', '204', '403'], 0, '201 Created указывает, что ресурс создан.'),
    single('empty', 'У какого статуса тело отсутствует?', ['204', '200', '201'], 0, '204 No Content не имеет тела.'),
    multiple('idempotent', 'Какие методы определены как идемпотентные?', ['GET', 'PUT', 'DELETE', 'POST по умолчанию'], [0, 1, 2], 'Эффект повторного одинакового запроса потенциально остаётся тем же.'),
    single('body', 'Какой заголовок описывает формат тела?', ['Content-Type', 'Accept', 'Location'], 0, 'Content-Type относится к фактическому представлению.'),
    single('authorization', 'Какой статус чаще сообщает об отказе в доступе при недостаточных правах?', ['201', '403', '304'], 1, '403 означает, что сервер понял запрос и отказывается его выполнять.'),
  ],
  interview: [{ question: 'Чем PUT отличается от PATCH?', answer: 'PUT обычно задаёт целевое представление по адресу, PATCH описывает частичное изменение.' }, { question: 'Что означает идемпотентность?', answer: 'Повторение одного и того же запроса оказывает тот же предполагаемый эффект, что и один запрос. Ответы могут различаться.' }],
  sources: [{ label: 'MDN · HTTP-методы', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods' }, { label: 'MDN · Коды состояния', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status' }],
  related: [{ moduleId: 'web-tools', lessonId: 'network' }, { moduleId: 'web-tools', lessonId: 'rest-fetch' }],
}
export const tasks = [
  analysisExercise('http-choose-patch', 'Изменение одного поля', 'beginner', 'Какой метод подойдёт для смены только названия урока? Укажите путь и формат тела.', ['Операция частичная.', 'Формат тела указан.'], 'PATCH описывает изменение части записи.', { language: 'http', code: 'PATCH /lessons/42 HTTP/1.1\nHost: example.com\nContent-Type: application/json\n\n{"title":"Практика"}' }),
  analysisExercise('http-handle-empty', 'Пустой результат удаления', 'basic', 'DELETE завершился статусом 204. Что делать в интерфейсе и почему не нужно читать JSON?', ['204 рассматривается как успех.', 'Чтение отсутствующего тела не вызывается.'], 'Обновите состояние списка, проверив успешный статус. 204 не содержит тела, поэтому парсинг JSON приведёт к ошибке.'),
  analysisExercise('http-conditional-cache', 'Проверка закэшированной карточки', 'challenge', 'У клиента есть версия карточки с ETag "v7". Покажите условный GET и объясните, что делать при 304.', ['Передаётся If-None-Match.', 'Клиент не ожидает новое тело при 304.'], 'Ответ 304 подтверждает, что можно переиспользовать сохранённое представление.', { language: 'http', code: 'GET /cards/2 HTTP/1.1\nHost: example.com\nIf-None-Match: "v7"' }),
]
