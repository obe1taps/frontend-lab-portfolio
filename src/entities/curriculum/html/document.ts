import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson = {
  id: 'document', status: 'ready', title: 'Структура HTML-документа и метаданные',
  description: 'Соберите документ от doctype до содержимого и задайте метаданные для браузера и поиска.',
  durationMinutes: 23, difficulty: 'beginner', keywords: ['HTML', 'doctype', 'head', 'body', 'lang', 'meta', 'SEO', 'viewport', 'title', 'атрибуты'],
  objectives: ['Объяснять роли doctype, head и body.', 'Читать теги, атрибуты и вложенность.', 'Подбирать название и описание страницы.'],
  sections: [
    markupSection('xml', 'shell', 'Каркас и режим браузера', 'HTML задаёт структуру документа. Doctype включает стандартный режим. html содержит head со сведениями о документе и body с его видимым содержимым. lang указывает основной язык и помогает браузерам и программам чтения выбрать произношение. meta charset объявляет кодировку. Во многих современных проектах эти настройки лежат в index.html или в шаблоне фреймворка.', [
      'Каркас русскоязычной страницы', '<!doctype html>\n<html lang="ru">\n<head>\n  <meta charset="utf-8">\n  <title>Расписание занятий</title>\n</head>\n<body>\n  <h1>Расписание</h1>\n</body>\n</html>',
      'Браузер выбирает стандартный режим и кодировку.', 'Название для вкладки берётся из title, заголовок страницы — из h1.',
    ]),
    markupSection('xml', 'elements', 'Элементы и атрибуты', 'В `<p class="notice">...</p>` тег p обозначает абзац, class — список CSS-классов, а текст между тегами — содержимое. Элементы нужно закрывать в порядке вложенности. У пустых элементов вроде img, input и meta закрывающего тега нет. Смысловые атрибуты выбирайте по назначению. id идентифицирует один элемент, class можно повторять.', [
      'Группируем состояние и описание', '<section id="status">\n  <h2>Доступность</h2>\n  <p class="notice">Открыто до 18:00.</p>\n</section>',
      'У раздела есть адресуемый id и заголовок.', 'Абзац получает класс оформления. Тег p завершается внутри section.',
    ]),
    markupSection('xml', 'metadata', 'Метаданные, мобильный экран и сниппет', 'Viewport с width=device-width согласует CSS-ширину с экраном устройства. У каждого маршрута сайта полезны собственные title и краткое meta description. Поисковая система может использовать описание для сниппета или выбрать текст страницы. Корректная разметка и понятное содержание важнее повторов ключевых слов. Некоторые служебные адреса исключают из индекса отдельно, когда есть такая задача.', [
      'Метаданные карточки курса', '<!doctype html>\n<html lang="ru">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>JavaScript — основы | Frontend Lab</title>\n  <meta name="description" content="Уроки по переменным, условиям, функциям и массивам.">\n</head>\n<body><main><h1>JavaScript — основы</h1></main></body>\n</html>',
      'Viewport задаёт основу для адаптивной вёрстки.', 'Уникальные title и description описывают конкретную страницу.',
    ]),
    { id: 'project-check', title: 'В проекте', blocks: [
      { kind: 'note', text: "Для первого урока достаточно уметь открыть файл в браузере. В проекте начните с валидного каркаса и сравните исходный текст с Elements: браузер может достроить пропущенные части дерева. Подключайте стили и метаданные из head, чтобы их назначение было заметно при ревью." },
    ] },
  ],
  mistakes: [{ title: 'Разместить h1 в head', explanation: 'Заголовки содержимого находятся в body. В head помещают title и другие метаданные.' }, { title: 'Повторять id на карточках', explanation: 'id должен быть уникальным в документе. Для общего оформления используйте class.' }],
  cheatSheet: ['doctype — стандартный режим.', 'head — метаданные, body — содержимое.', 'lang указывает язык.', 'title и description описывают страницу, viewport адаптирует ширину.'],
  questions: [
    single('doctype', 'Зачем современному HTML doctype?', ['Для стандартного режима', 'Для загрузки CSS', 'Для преобразования HTML в JavaScript'], 0, 'Декларация предотвращает переход в режим совместимости.'),
    single('title', 'Что обычно задаёт название вкладки?', ['h1', 'title', 'meta charset'], 1, 'title задаёт название документа.'),
    multiple('head', 'Что располагают в head?', ['meta charset', 'title', 'Главный h1 статьи'], [0, 1], 'h1 относится к видимому содержимому в body.'),
    single('lang', 'Зачем указывать lang="ru"?', ['Для выбора языка документа', 'Для перевода текста автоматически', 'Для подключения шрифта'], 0, 'Атрибут помогает в том числе технологиям чтения экрана.'),
    single('description', 'Что гарантирует meta description?', ['Индексацию', 'Вывод именно этого сниппета', 'Наличие описания, доступного браузеру и поисковику'], 2, 'Выбор итогового сниппета зависит от поисковой системы и запроса.'),
  ],
  interview: [{ question: 'Чем title отличается от h1?', answer: 'title — метаданные документа. h1 — смысловой заголовок видимой страницы.', criteria: ["Назовите разные тексты для вкладки и заголовка страницы вакансий."], mistakeTitles: ["Разместить h1 в head"] }, { question: 'Зачем разделяют head и body?', answer: 'head описывает документ и подключённые ресурсы, body содержит структуру для пользователя.', criteria: ["Разнесите четыре примера по head и body: кодировка, заголовок, ссылка на стили и основной текст."], mistakeTitles: ["Разместить h1 в head"] }],
  sources: [{ label: 'WHATWG · HTML Living Standard', url: 'https://html.spec.whatwg.org/multipage/' }, { label: 'MDN · Структура HTML', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content' }],
  related: [{ moduleId: 'html', lessonId: 'semantics' }, { moduleId: "html", lessonId: "metadata-quality" }],
} satisfies Omit<ReadyLesson, 'order'>
export const tasks = [
  analysisExercise('html-doc-head', 'Каркас страницы вакансий', 'beginner', 'Сверстайте минимальную русскоязычную страницу вакансий с кодировкой UTF-8. Название вкладки должно отличаться от видимого заголовка.', ['Есть doctype, язык и кодировка.', 'Заголовок находится внутри body.'], 'Метаданные и заголовок выполняют разные роли.', { language: 'xml', code: '<!doctype html>\n<html lang="ru">\n<head><meta charset="utf-8"><title>Вакансии | Маяк</title></head>\n<body><h1>Открытые вакансии</h1></body>\n</html>' }),
  analysisExercise('html-doc-unique-id', 'Две карточки курса', 'basic', 'Две карточки должны иметь одинаковое оформление и доступны по разным адресным фрагментам. Разметьте их заголовки и атрибуты.', ['Общий класс переиспользуется.', 'Идентификаторы различаются.'], 'Класс объединяет визуальное оформление. Идентификаторы позволяют отдельно сослаться на карточки.', { language: 'xml', code: '<article id="html" class="course"><h2>HTML</h2></article>\n<article id="css" class="course"><h2>CSS</h2></article>' }),
  analysisExercise('html-doc-search-preview', 'Описание страницы каталога', 'challenge', 'Подготовьте метаданные страницы каталога для телефона и поисковой системы. Объясните, как отличить корректную настройку от гарантии появления в выдаче.', ['Есть содержательные title и description.', 'Viewport использует ширину устройства.'], 'Мобильную основу задаёт viewport. Поисковик сам решает, какой текст показать в сниппете.', { language: 'xml', code: '<title>Каталог курсов | Frontend Lab</title>\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="description" content="Каталог уроков HTML, CSS и JavaScript.">' }),
]
