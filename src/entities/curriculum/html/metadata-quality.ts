import { markupSection, single, multiple } from '../material'
import { markupExercise } from '../markup-exercise'
import type { ReadyLesson } from '../model'

export const lesson = {
  id: "metadata-quality", status: 'ready', title: "Метаданные, SEO и аудит HTML",
  description: "Проверяйте исходную структуру, метаданные публичных страниц и ошибки браузерного разбора.",
  durationMinutes: 25, difficulty: "basic", keywords: ["SEO","title","meta","canonical","viewport","валидатор","DOM"],
  prerequisites: [{ moduleId: "html", lessonId: "document" }, { moduleId: "html", lessonId: "semantics" }, { moduleId: "html", lessonId: "accessible-names" }],
  related: [{ moduleId: "css", lessonId: "organization" }],
  objectives: ["Задавать язык, заголовок и описание страницы.","Объяснять назначение canonical и robots.","Сравнивать исходник с построенным DOM."],
  sections: [
    markupSection("xml", "head", "Минимум для публичной страницы", "lang относится к документу. charset UTF-8 рекомендуется объявить рано. title именует документ и виден во вкладке, h1 даёт видимый заголовок. viewport приводит мобильную область к ширине устройства. Избегайте запрета масштабирования.", [
      "Шапка учебного каталога", "<!doctype html>\n<html lang=\"ru\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><title>Каталог курсов — Маяк</title><meta name=\"description\" content=\"Найдите практические курсы по вёрстке.\"></head><body><main><h1>Каталог курсов</h1></main></body></html>",
      "Метаданные принадлежат head.", "Описание помогает представить страницу; текст в выдаче выбирает поисковая система.",
    ]),
    markupSection("xml", "index", "Основной адрес и индексация", "rel=canonical сообщает предпочтительный URL среди похожих страниц. robots noindex просит робот исключить страницу. Приватность обеспечивает авторизация. Для карточки ссылки полезно иметь метаданные в исходном HTTP-ответе.", [
      "Канонический URL каталога", "<head><title>Каталог курсов</title><link rel=\"canonical\" href=\"https://example.com/catalog\"><meta name=\"description\" content=\"Теория и практика вёрстки.\"><meta property=\"og:title\" content=\"Каталог курсов\"></head>",
      "Укажите абсолютный адрес предпочтительной версии.", "og:title читают сервисы предпросмотра ссылок.",
    ]),
    markupSection("xml", "quality", "Проверяем DOM и исходный ответ", "Парсер восстанавливает некорректную вложенность. Блок div внутри p может автоматически закрыть абзац. Сравните оригинальный ответ и вкладку Elements. Проверьте уникальность id, подписи полей, целевые фрагменты и иерархию заголовков.", [
      "Статус заказа с корректной вложенностью", "<section aria-labelledby=\"order-title\"><h2 id=\"order-title\">Заказ № 17</h2><p>Статус подтверждён.</p><div>Доставка завтра.</div></section>",
      "p содержит текст, отдельный блок — соседний.", "Явный порядок остаётся стабильным после парсинга.",
    ]),
  ],
  mistakes: [
    { title: "Считать noindex ограничением доступа", explanation: "Робот может соблюдать инструкцию, а человек с адресом всё равно может получить ответ." },
    { title: "Судить о DOM только по исходнику", explanation: "Проверьте Elements и валидатор. Исправление парсером способно поменять структуру." },
  ],
  cheatSheet: ["У title, h1 и description разные потребители.","canonical связывает версии страницы.","Проверьте исходник, построенный DOM и клавиатуру."],
  questions: [
    single("title", "Что обычно именует документ во вкладке браузера?", ["title","Первый div","rel=canonical"], 0, "Вкладка использует заголовок документа."),
    single("canonical", "Как указать основной публичный адрес у нескольких URL каталога?", ["rel=canonical","Одинаковые tabindex","Совпадающий id"], 0, "Canonical — сигнал о предпочтительной версии."),
    single("noindex", "Что действительно ограничивает доступ к личному кабинету?", ["Проверка авторизации","Только noindex","Только отсутствие в меню"], 0, "Метаданные и навигация не защищают содержимое."),
    multiple("parser", "Какие действия помогут найти неверную вложенность?", ["Сравнить исходник с Elements","Проверить HTML валидатором","Проверить только скриншот"], [0,1], "Построенный DOM и диагностика раскрывают структурные отличия."),
    single("scale", "Какой viewport оставляет обычное масштабирование?", ["width=device-width, initial-scale=1","user-scalable=no","maximum-scale=1"], 0, "Ширина устройства и начальный масштаб не запрещают увеличение."),
  ],
  interview: [
    { question: "Чем canonical отличается от noindex и авторизации?",
      answer: "Canonical предлагает предпочтительный URL, noindex касается индексации, а авторизация контролирует доступ.",
      criteria: ["Выберите отдельное решение для дублей каталога и истории заказов и обоснуйте."], mistakeTitles: ["Считать noindex ограничением доступа"] },
    { question: "Почему вкладка Elements может показывать другую вложенность, чем исходный HTML?",
      answer: "Парсер восстанавливает дерево по правилам HTML, включая автоматическое закрытие некоторых элементов.",
      criteria: ["Назовите проблемное вложение и как его исправить."], mistakeTitles: ["Судить о DOM только по исходнику"] },
  ],
  sources: [
    { label: "WHATWG · Document metadata", url: "https://html.spec.whatwg.org/multipage/semantics.html#document-metadata" },
    { label: "WHATWG · Parsing HTML", url: "https://html.spec.whatwg.org/multipage/parsing.html" },
    { label: "Google Search Central · Canonical URLs", url: "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls" },
  ],
} satisfies Omit<ReadyLesson, 'order'>

export const tasks = [
  markupExercise("html-meta-catalog-head", "Метаданные публичного каталога", "beginner", "Соберите полный документ с русским языком, UTF-8, мобильной шириной, title, description и предпочтительным адресом https://example.com/catalog. Проверьте исходный ответ или файл целиком.",
    ["Язык, кодировка и viewport проверены в документе.","title, description и canonical находятся в head."], "Проверяйте полный документ вне предпросмотра фрагментов.",
    { language: "xml", code: "<!doctype html>\n<html lang=\"ru\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><title>Каталог курсов</title><meta name=\"description\" content=\"Практические курсы по вёрстке.\"><link rel=\"canonical\" href=\"https://example.com/catalog\"></head><body><main><h1>Каталог курсов</h1></main></body></html>" },
    "Внешний документ сохраняет head, который в изолированном предпросмотре заменён служебным."),
  markupExercise("html-meta-repair-dom", "Разметка страницы заказа", "basic", "В основном блоке разместите заголовок «Заказ № 17», текст «Статус подтверждён», затем отдельный блок «Доставка завтра». Дайте области id order. На него ссылается ссылка «К заказу».",
    ["У main есть заголовок, самостоятельный абзац и отдельный соседний блок.","Ссылка ведёт к единственному элементу с указанным id."], "Сравните структуру исходного фрагмента с деревом в браузере.",
    { language: "xml", code: "<a href=\"#order\">К заказу</a><main id=\"order\"><h1>Заказ № 17</h1><p>Статус подтверждён</p><div>Доставка завтра</div></main>" },
    "Явно закрытый абзац сохраняет предсказуемую структуру."),
  markupExercise("html-meta-private-audit", "Публичный каталог и личные заказы", "challenge", "Составьте план проверки двух URL. Каталог должен индексироваться с предпочтительным адресом, личные заказы доступны только владельцу. Объясните, что проверять в фактическом HTTP-ответе.",
    ["Проверяются ответ без JS и метаданные каталога.","Доступ к личному адресу проверяется без сессии, индексация рассматривается отдельно."], "Публичность и индексация решаются разными механизмами.",
    { language: "plaintext", code: "Каталог: HTTP 200, canonical на основной URL, title и description в HTML.\nЗаказы: проверка доступа без сессии и с чужим аккаунтом, отдельно настройка noindex при необходимости." },
    "Проверяется фактическая выдача и ограничение доступа в учебном окружении."),
]
