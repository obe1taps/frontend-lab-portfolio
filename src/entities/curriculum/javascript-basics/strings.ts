import type { ReadyLesson } from '../model'
import { exercise, section } from '../material'
import { exercises, jsBasicsId, multiple, output, single } from './helpers'

export const lesson: ReadyLesson = {
  id: 'strings', order: 9, status: 'ready', title: 'Строки и строковые методы',
  description: 'Чистите текст формы, ищите фрагменты и извлекайте части строки.',
  durationMinutes: 24, difficulty: 'beginner', keywords: ['строка', 'строки', 'string', 'trim', 'includes', 'indexOf', 'slice', 'split', 'replace', 'length', 'concat', 'startsWith'],
  objectives: ['Читать индексы строки.', 'Различать поиск, извлечение и преобразование текста.', 'Сохранять результаты строковых методов.'],
  sections: [
    section('positions', 'Длина, индексы и извлечение', 'Первый индекс равен 0. `string[index]` отдаёт фрагмент на позиции, а за границей возвращает undefined. `slice(start, end)` берёт диапазон до end, не включая его. Отрицательное начало отсчитывается от конца, а пропущенный end означает «до конца». Индексы и length основаны на кодовых единицах UTF-16, поэтому один видимый эмодзи может занимать больше одной позиции.', [
      'Извлекаем расширение известной длины', "const filename = 'report.pdf'\nconsole.log(filename.slice(-3)) // pdf\nconsole.log(filename[0]) // r",
      'Отрицательное начало отсчитывается на три позиции от конца.', 'Индекс 0 читает первый элемент представления строки.',
    ]),
    section('match', 'Поиск и нормализация запроса', '`includes(fragment)` возвращает boolean. `indexOf(fragment)` возвращает первый индекс или -1. Сравнение учитывает регистр. Для простого пользовательского поиска приведите и запрос, и название к одному регистру. `trim()` удаляет пробельные символы по краям. Все эти операции оставляют исходную строку неизменной.', [
      'Поиск по названию товара', "const title = 'Чай с мятой'\nconst raw = '  ЧАЙ '\nconst query = raw.trim().toLowerCase()\nconsole.log(title.toLowerCase().includes(query)) // true\nconsole.log(title.indexOf('чай')) // -1",
      'Пробелы по краям запроса удаляются, после чего обе стороны сравниваются в нижнем регистре.', 'Поиск строчной подстроки в исходном заголовке не находит начало с прописной буквой.',
    ]),
    section('edit', 'Разделение и замена', '`split(separator)` разбивает текст по разделителю и возвращает список частей. В примере квадратные скобки читают часть списка по индексу. `replace("было", "стало")` со строкой в первом аргументе заменяет первое совпадение, `replaceAll` — все. `concat` объединяет строки, хотя для короткой подписи обычно достаточно +.', [
      'Выделяем значение поля и исправляем разделитель', "const entry = 'role:editor'\nconst parts = entry.split(':')\nconsole.log(parts[1]) // editor\nconsole.log('a-b-c'.replaceAll('-', '/')) // a/b/c",
      'Двоеточие отделяет название поля от значения. Значение находится на позиции 1.', 'Вторая строка меняет оба дефиса и возвращает новую строку.',
    ]),
  ],
  mistakes: [{ title: 'Проверять indexOf как boolean', explanation: 'Индекс 0 ложный, а -1 истинный. Сравните с -1 либо используйте includes.' }, { title: 'Вызвать trim и забыть результат', explanation: '`raw.trim()` не меняет raw. Сохраните результат в отдельной переменной.' }],
  cheatSheet: ['slice не включает правую границу.', 'includes отвечает «есть ли», indexOf — «где впервые».', 'trim убирает пробелы по краям.', 'split возвращает массив, replaceAll возвращает строку.'],
  questions: [
    output('slice', 'Какой фрагмент вернётся?', "console.log('abcde'.slice(1, 3))", ['bc', 'bcd', 'abc'], 0, 'В диапазон входят позиции 1 и 2.'),
    output('position', 'Что выведет поиск?', "console.log('Frontend'.indexOf('Front'))", ['true', '0', '-1'], 1, 'Совпадение начинается с нулевой позиции.'),
    multiple('types', 'Какие методы возвращают строку?', ['trim()', 'split(":")', 'replaceAll("-", "/")', 'includes("a")'], [0, 2], 'split формирует массив, includes — логическое значение.'),
    single('match', 'Что изменит поиск без учёта регистра?', ['Приведение обеих строк к одному регистру', 'trim только у запроса', 'Проверка length'], 0, 'Несовпадение регистров нужно устранить с обеих сторон.'),
    single('unicode', 'Что измеряет length?', ['Байты в UTF-8', 'Кодовые единицы UTF-16', 'Всегда видимые символы'], 1, 'Составные знаки и пары суррогатов могут занимать несколько единиц.'),
  ],
  interview: [{ question: 'Чем отличаются includes и indexOf?', answer: 'includes возвращает boolean. indexOf сообщает позицию первого совпадения или -1.' }, { question: 'Что значит неизменяемость строки?', answer: 'Методы возвращают новое значение. Старый текст не меняется, даже если переменную можно переназначить через let.' }],
  sources: [{ label: 'MDN · String', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String' }],
  related: [{ moduleId: jsBasicsId, lessonId: 'arrays' }],
}

export const tasks = exercises(lesson.id, [
  exercise('string-trim-search', 'Чистый поисковый запрос', 'beginner', 'Получите из raw запрос без пробелов по краям и в нижнем регистре.', ['Внутренние пробелы остаются.'], [
    { inputs: { raw: '  ЧАЙ С МЯТОЙ ' }, expected: 'чай с мятой' }, { inputs: { raw: '   ' }, expected: '' },
  ], 'const result = raw.trim().toLowerCase()', 'Сначала убираем внешние пробелы. Затем изменяем регистр оставшегося текста.'),
  exercise('string-ticket-tail', 'Короткий номер заказа', 'basic', 'Из строки ticket получите последние четыре символа. Вход состоит из латинских букв и цифр. Короткие номера возвращайте целиком.', ['Первые символы длинного номера опускаются.'], [
    { inputs: { ticket: 'ORD12345' }, expected: '2345' }, { inputs: { ticket: 'A9' }, expected: 'A9' }, { inputs: { ticket: '' }, expected: '' },
  ], 'const result = ticket.slice(-4)', 'Отрицательное начало отсчитывается от конца и ограничивается началом строки.'),
  exercise('string-path-label', 'Название категории из пути', 'challenge', 'В path хранится строка вида /shop/tea без нескольких слешей подряд. Верните последнее имя. Одиночный завершающий слеш игнорируйте. Для пустой строки и / верните пустую строку.', ['Вложенные пути поддерживаются.', 'Последний / не создаёт пустую подпись.'], [
    { inputs: { path: '/shop/tea/' }, expected: 'tea' }, { inputs: { path: 'home' }, expected: 'home' }, { inputs: { path: '/' }, expected: '' }, { inputs: { path: '' }, expected: '' },
  ], "let clean = path\nif (clean.endsWith('/')) clean = clean.slice(0, -1)\nconst parts = clean.split('/')\nconst result = parts[parts.length - 1]", 'Сначала устраняем особый случай с завершающим разделителем, затем читаем последний сегмент.'),
])
