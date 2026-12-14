import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'storage', status: 'ready', order: 4, title: 'Cookies, LocalStorage и SessionStorage',
  description: 'Выбирайте место для несекретных настроек и понимайте границы браузерной сессии.',
  durationMinutes: 24, difficulty: 'basic', keywords: ['cookies', 'cookie', 'Set-Cookie', 'HttpOnly', 'Secure', 'SameSite', 'localStorage', 'sessionStorage', 'web storage'],
  objectives: ['Отличать автоматическую отправку cookies от Web Storage.', 'Учитывать срок хранения и область разделения.', 'Хранить несекретные настройки с проверкой формата.'],
  sections: [
    markupSection('http', 'cookies', 'Cookies участвуют в HTTP', 'Сервер устанавливает cookie ответом Set-Cookie. Браузер включает подходящие cookies в запросы согласно области, сроку жизни и политике. Secure ограничивает отправку защищённым транспортом, HttpOnly не позволяет прочитать значение через document.cookie, SameSite ограничивает некоторые межсайтовые отправки. JavaScript всё равно может инициировать запросы, к которым браузер приложит cookie.', [
      'Настройки сессионного cookie', 'HTTP/1.1 204 No Content\nSet-Cookie: session=SESSION_ID; Path=/; Secure; HttpOnly; SameSite=Lax',
      'Браузер сохраняет cookie согласно политике.', 'HttpOnly ограничивает чтение значения скриптом, но не исключает его из подходящих запросов.',
    ]),
    markupSection('typescript', 'web-storage', 'Web Storage хранит строки для клиента', 'localStorage хранит данные для origin между посещениями, пока браузер их не удалит или пользователь не очистит. sessionStorage дополнительно изолирован по сеансу вкладки и обычно переживает её перезагрузку. Оба хранят строки и не включаются автоматически в HTTP-запрос. Запись может выбросить исключение при ограничениях браузера или превышении квоты.', [
      'Читаем настройку темы', "function getTheme(): 'dark' | 'light' {\n  try {\n    return localStorage.getItem('theme') === 'light' ? 'light' : 'dark'\n  } catch {\n    return 'dark'\n  }\n}",
      'Настройка не является секретом.', 'Неизвестное значение или недоступное хранилище приводят к предсказуемому дефолту.',
    ]),
    markupSection('typescript', 'drafts', 'Данные вкладки и формат', 'Черновик одной вкладки может храниться в sessionStorage. Для объектов применяют JSON.stringify и JSON.parse, при чтении проверяют актуальную форму. Оба хранилища доступны выполняющемуся на этом origin JavaScript, поэтому не используйте их как сейф для секретов. Не храните там большие данные без осмысленного контракта.', [
      'Сохраняем временный фильтр', "function saveFilter(value: string): boolean {\n  try {\n    sessionStorage.setItem('draft-filter', JSON.stringify({ value }))\n    return true\n  } catch {\n    return false\n  }\n}",
      'В хранилище записывается сериализованная строка.', 'Вызывающий код может корректно отреагировать, если запись была недоступна.',
    ]),
  ],
  mistakes: [{ title: 'Ждать отправки localStorage вместе с запросом', explanation: 'Данные Web Storage остаются на клиенте, пока код явно не отправит их.' }, { title: 'Считать HttpOnly полной защитой сессии', explanation: 'Атрибут защищает от чтения cookie из JavaScript. Серверная защита, корректное SameSite и безопасность DOM также важны.' }],
  cheatSheet: ['Cookie может передаваться в HTTP автоматически.', 'localStorage — настройки между сеансами, sessionStorage — контекст вкладки.', 'Web Storage хранит строки.', 'Хранилище браузера не даёт защиты от скрипта того же origin.'],
  questions: [
    single('auto', 'Что браузер может добавить в подходящий HTTP-запрос автоматически?', ['Cookie', 'Все ключи localStorage', 'JSX компонента'], 0, 'Cookies участвуют в протоколе запросов.'),
    single('scope', 'Что обычно используют для черновика одной вкладки?', ['sessionStorage', 'CSS class', 'Публичный cookie без ограничений'], 0, 'sessionStorage изолирован по контексту вкладки.'),
    multiple('flags', 'Какие атрибуты cookie уменьшают риски сессии?', ['Secure', 'HttpOnly', 'SameSite'], [0, 1, 2], 'Атрибуты регулируют транспорт, доступ из скрипта и отправку в межсайтовом контексте.'),
    single('string', 'Какой тип значения хранит localStorage?', ['Строку', 'Произвольный объект без преобразования', 'Промис'], 0, 'Объект можно записать как сериализованную строку.'),
    single('http-only', 'Останавливает ли HttpOnly автоматическую отправку cookie?', ['Да', 'Нет, он ограничивает чтение через JavaScript', 'Только при нажатии кнопки'], 1, 'Cookie остаётся доступен браузеру для подходящих запросов.'),
  ],
  interview: [{ question: 'Чем localStorage отличается от sessionStorage?', answer: 'Состояние localStorage живёт в области origin между посещениями, а sessionStorage привязано ещё и к контексту вкладки.' }, { question: 'Почему не стоит считать Web Storage безопасным местом для секретов?', answer: 'JavaScript данного origin может читать его. Перечень допустимых данных зависит от схемы безопасности, а не от удобства API.' }],
  sources: [{ label: 'MDN · Cookies', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies' }, { label: 'MDN · Web Storage API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API' }],
  related: [{ moduleId: 'web-tools', lessonId: 'http-messages' }, { moduleId: 'web-tools', lessonId: 'access-security' }],
}
export const tasks = [
  analysisExercise('storage-theme', 'Локальный выбор темы', 'beginner', 'Выберите хранилище для несекретной темы, которая должна сохраняться при новом открытии приложения.', ['Учтён отдельный origin.'], 'localStorage позволяет сохранять несекретную тему между посещениями. Нужна обработка отсутствия и недоступности записи.'),
  analysisExercise('storage-draft-tab', 'Разные черновики в двух вкладках', 'basic', 'Один и тот же сайт открыт в двух вкладках с отдельными черновиками фильтра. Хранить их нужно при перезагрузке вкладки, но не при новом сеансе.', ['Обоснован выбор sessionStorage.'], 'sessionStorage разделён между контекстами вкладок и обычно остаётся при их перезагрузке.'),
  analysisExercise('storage-cookie-protection', 'Проверка настроек сессии', 'challenge', 'Объясните, какие границы задают Secure, HttpOnly, SameSite и что остаётся обязанностью сервера.', ['Избегает утверждения, что cookie-флаги заменяют контроль доступа.'], 'Secure ограничивает транспорт, HttpOnly ограничивает чтение, SameSite — контекст отправки. Сервер проверяет права, срок сессии и защиту изменений.'),
]
