import { markupSection, single, multiple } from '../material'
import { markupExercise } from '../markup-exercise'
import type { ReadyLesson } from '../model'

export const lesson = {
  id: "responsive-images", status: 'ready', title: "Адаптивные изображения",
  description: "Разделяйте выбор разрешения, художественное кадрирование и форматы файлов.",
  durationMinutes: 25, difficulty: "basic", keywords: ["picture","source","srcset","sizes","DPR","изображения"],
  prerequisites: [{ moduleId: "html", lessonId: "media" }],
  related: [{ moduleId: "css", lessonId: "responsive-layout" }],
  objectives: ["Описывать ширину кандидата и размер слота.","Применять picture для изменения кадра.","Сохранять fallback, alt и пропорции."],
  sections: [
    markupSection("xml", "density", "Одинаковый слот при разной плотности", "Если логотип всегда занимает 120 CSS-пикселей, набор с x-дескрипторами даёт браузеру варианты плотности. 2x указывает изображение для повышенной плотности, геометрия интерфейса остаётся одинаковой.", [
      "Две плотности логотипа", "<img src=\"logo-120.png\" srcset=\"logo-120.png 1x, logo-240.png 2x\" width=\"120\" height=\"40\" alt=\"Маяк\">",
      "Ширина и высота задают пропорции до загрузки.", "Итоговый выбор делает браузер.",
    ]),
    markupSection("xml", "slot", "Разрешение зависит от ширины слота", "При w-дескрипторах кандидат указывает собственную ширину файла. sizes описывает ожидаемое место на странице по условиям. Он помогает выбрать ресурс до полной раскладки и сам не задаёт CSS-ширину элемента.", [
      "Фото в узкой и широкой сетке", "<img src=\"mug-800.jpg\" srcset=\"mug-400.jpg 400w, mug-800.jpg 800w\" sizes=\"(max-width: 600px) 100vw, 50vw\" width=\"800\" height=\"600\" alt=\"Белая кружка на полке\">",
      "Браузер сопоставляет слот, плотность и набор кандидатов.", "CSS должен реально давать примерно такую ширину слота.",
    ]),
    markupSection("xml", "picture", "Порядок source и смысл alt", "В picture браузер проверяет source сверху вниз по media и type. Последний img обязателен как fallback и носитель alt. Используйте разные кадры, если на телефоне важная деталь пропадает из общего плана.", [
      "Крупный план на телефоне", "<picture>\n  <source media=\"(max-width: 599px)\" srcset=\"hero-close.jpg\">\n  <source type=\"image/avif\" srcset=\"hero-wide.avif\">\n  <img src=\"hero-wide.jpg\" width=\"1200\" height=\"600\" alt=\"Рюкзак на горной тропе\">\n</picture>",
      "На узком экране сначала рассматривается крупный кадр.", "У поддерживающих AVIF широких экранов есть подходящий формат, остальные используют JPEG.",
    ]),
  ],
  mistakes: [
    { title: "Принимать дескриптор w за ширину вёрстки", explanation: "Укажите действительную ширину файла у кандидата. Размер слота описывается отдельно." },
    { title: "Переносить alt на source", explanation: "Текстовая замена принадлежит img. Без img корректного fallback нет." },
  ],
  cheatSheet: ["x — плотность для фиксированного слота, w + sizes — выбор разрешения для разных слотов.","picture меняет кадр или формат.","В проверочном iframe файлы не загружаются, проверяется разметка."],
  questions: [
    single("width", "Что означает 800w в srcset?", ["Ширина файла — 800 пикселей","Итоговый width элемента 800px","Экран должен быть 800px"], 0, "w описывает файл."),
    single("size", "Что задаёт sizes?", ["Обязательную высоту img","Ожидаемую ширину слота","Список доступных форматов"], 1, "Браузер использует ширину слота при выборе ресурса."),
    multiple("fallback", "Что остаётся на img внутри picture?", ["alt","fallback src","media для каждого source","Роль контейнера nav"], [0,1], "На img остаются fallback и текстовая замена."),
    single("crop", "Как реализовать крупный план вместо общего на мобильном?", ["Разными кадрами через picture","Только разными значениям DPR","Любым loading=\"lazy\""], 0, "Выбор другого кадра — задача picture с условием media."),
    single("audit", "Как проверить фактический выбор после изменения ширины и плотности?", ["Проверить currentSrc и запрос изображения","Проверить только наличие alt","Посмотреть только на CSS-класс"], 0, "currentSrc и Network показывают реально выбранный файл."),
  ],
  interview: [
    { question: "Чем sizes отличается от CSS-ширины?",
      answer: "sizes описывает ожидаемую ширину слота для алгоритма выбора ресурса. Раскладку задаёт CSS.",
      criteria: ["Объясните, что случится с загрузкой, если объявить слот вдвое шире фактического."], mistakeTitles: ["Принимать дескриптор w за ширину вёрстки"] },
    { question: "Когда переход от srcset к picture оправдан?",
      answer: "picture нужен, когда надо изменить кадр или выбрать формат по условиям; набор кандидатов img подходит для одного сюжета в разных размерах.",
      criteria: ["Разберите мобильный кадр с товаром и назовите роль fallback."], mistakeTitles: ["Переносить alt на source"] },
  ],
  sources: [
    { label: "WHATWG · Embedded content", url: "https://html.spec.whatwg.org/multipage/embedded-content.html#responsive-images" },
    { label: "MDN · Picture", url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/picture" },
  ],
} satisfies Omit<ReadyLesson, 'order'>

export const tasks = [
  markupExercise("html-responsive-product", "Кандидаты фото товара", "beginner", "Добавьте фото «Керамическая чашка» с fallback cup-800.jpg, кандидатами cup-400.jpg и cup-800.jpg с фактическими ширинами 400 и 800. Слот занимает всю ширину до 600px включительно и половину ширины дальше.",
    ["Два кандидата и ширины 400w, 800w указаны корректно.","Есть fallback, alt и описание обоих слотов."], "Размеры файлов живут в srcset, а условия слота — в sizes.",
    { language: "xml", code: "<img src=\"cup-800.jpg\" alt=\"Керамическая чашка\" srcset=\"cup-400.jpg 400w, cup-800.jpg 800w\" sizes=\"(max-width: 600px) 100vw, 50vw\">" },
    "w-дескрипторы описывают кандидатов, размеры слота передаются в sizes отдельно."),
  markupExercise("html-responsive-hero", "Кадры для витрины", "basic", "На ширине до 599px покажите кадр hero-close.jpg, в остальных случаях оставьте hero-wide.jpg. Опишите сюжет текстом «Рюкзак на тропе».",
    ["Выбор мобильного кадра задан условием, а широкий fallback остаётся в img.","alt расположен у img."], "Добавьте source перед img в picture.",
    { language: "xml", code: "<picture><source media=\"(max-width: 599px)\" srcset=\"hero-close.jpg\"><img src=\"hero-wide.jpg\" alt=\"Рюкзак на тропе\"></picture>" },
    "Порядок source позволяет выбрать мобильный кадр до fallback."),
  markupExercise("html-responsive-inspect", "Проверка загрузки изображения", "challenge", "Возьмите локальные версии фото 400 и 800 пикселей. В обычном браузере сравните currentSrc при разной ширине и DPR, запишите размеры слота и выбранный файл. Предпросмотр платформы файлы не загружает.",
    ["Зафиксированы ширина слота, плотность и currentSrc как минимум в двух отдельных загрузках.","Объяснено, почему кеш и политика браузера могут влиять на наблюдение."], "Используйте DevTools с отключённым кешем при перезагрузке каждой конфигурации.",
    { language: "xml", code: "<img src=\"cup-800.jpg\" srcset=\"cup-400.jpg 400w, cup-800.jpg 800w\" sizes=\"(max-width: 600px) 100vw, 50vw\" alt=\"Керамическая чашка\">" },
    "Например, при слоте 375 CSS-пикселей без масштабирования 1x соответствует цели около 375 ресурсных пикселей, а 2x — около 750. Запишите фактический выбор браузера."),
]
