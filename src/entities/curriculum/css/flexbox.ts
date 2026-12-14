import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

const axes = markupSection('css', 'axes', 'Главная и поперечная оси', 'Flexbox размещает прямых детей по главной оси. При flex-direction: row она идёт по строчному направлению, при column — по блочному. justify-content распределяет свободное место вдоль главной оси, align-items выравнивает элементы поперёк. Свойство gap задаёт промежутки без внешних отступов на крайних элементах.', [
  'Кнопки на краях панели', '.toolbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 0.75rem;\n}',
  'Кнопки распределяются по горизонтали при обычном горизонтальном письме.', 'Поперечное выравнивание по центру предотвращает смещение кнопок разной высоты.',
])
export const lesson = {
  id: 'flexbox', status: 'ready', title: 'Flexbox',
  description: 'Выравнивайте элементы по одной оси, распределяйте место и переносите строки.',
  durationMinutes: 24, difficulty: 'basic', keywords: ['flexbox', 'flex', 'main axis', 'cross axis', 'align-items', 'justify-content', 'gap', 'grow', 'shrink', 'basis', 'wrap'],
  prerequisites: [{ moduleId: "css", lessonId: "position-display" }, { moduleId: "css", lessonId: "sizing-units" }],
  objectives: ['Определять оси по flex-direction.', 'Читать flex-basis, grow и shrink.', 'Применять Flexbox к рядам и колонкам.'],
  sections: [
    { ...axes, blocks: [...axes.blocks, { kind: 'diagram', diagram: 'flex', caption: 'Один ряд Flexbox. A, B и C лежат на главной оси, свободное место распределено между ними. Поперечное выравнивание управляет второй осью.' }] },
    markupSection('css', 'space', 'Как делится свободное место', 'flex-basis задаёт начальный размер по главной оси. flex-grow распределяет положительное свободное место, flex-shrink участвует при нехватке места. Запись flex: 1 1 14rem означает, что элемент может расти и сжиматься от базового размера. Длинное содержимое может ограничивать сжатие. Для гибкой колонки с локальным переполнением проверьте min-width.', [
      'Заголовок занимает остаток места', '.title { flex: 1 1 auto; min-width: 0; }\n.actions { flex: 0 0 auto; }',
      'Блок действий сохраняет свой размер.', 'Заголовок может занять остаток или сжаться, если места мало.',
    ]),
    markupSection('css', 'wrapping', 'Перенос и границы использования', 'Без flex-wrap: wrap элементы остаются в одной линии, даже если требуется сжатие. С переносом каждая линия рассчитывается независимо. Это подходит для тегов и кнопок. Если нужно, чтобы несколько строк строго делили одинаковые колонки, проще использовать Grid. Не меняйте визуальный порядок только через order, если смысловой порядок должен совпадать с порядком фокуса.', [
      'Теги переносятся при узком экране', '.tags { display: flex; flex-wrap: wrap; gap: 0.5rem; }\n.tags > a { flex: 0 0 auto; }',
      'Пункты помещаются на новой линии, когда прежняя заполнена.', 'Каждая строка получает собственное распределение свободного места.',
    ]),
    { id: 'project-check', title: 'В проекте', blocks: [
      { kind: 'note', text: "Чтобы понять выравнивание, сначала определите направление основной оси, затем проверьте, осталось ли свободное место после размеров элементов. Если гибкие элементы уже разделили весь остаток, justify-content может не дать видимого эффекта. Для отдельного элемента поперечное выравнивание можно переопределить через align-self." },
    ] },
  ],
  mistakes: [{ title: 'Считать justify-content всегда горизонтальным', explanation: 'При flex-direction: column он действует вдоль колонки. Сначала определите направление главной оси.' }, { title: 'Раскладывать строгую сетку из независимых строк', explanation: 'Flexbox распределяет линии отдельно. Для общего выравнивания столбцов выберите Grid.' }],
  cheatSheet: ['justify-content — главная ось, align-items — поперечная.', 'flex: grow shrink basis.', 'wrap включает перенос.', 'Оси меняются при flex-direction.'],
  questions: [
    single('axis', 'Какое свойство распределяет свободное место вдоль главной оси?', ['align-items', 'justify-content', 'border'], 1, 'justify-content работает вдоль главной оси.'),
    single('column', 'Куда в обычном горизонтальном письме направлена главная ось при column?', ['По вертикали', 'Всегда справа налево', 'По диагонали'], 0, 'column выбирает блочное направление.'),
    multiple('parts', 'Какие части есть в flex: 1 1 12rem?', ['grow', 'shrink', 'basis', 'z-index'], [0, 1, 2], 'Сокращение описывает рост, сжатие и базовый размер.'),
    single('wrap', 'Что добавит перенос пунктов при нехватке ширины?', ['flex-wrap: wrap', 'align-items: center', 'flex-direction: row'], 0, 'wrap разрешает несколько линий.'),
    single('spacing', 'Что делает gap?', ['Задаёт промежутки между элементами', 'Добавляет внешнюю рамку', 'Меняет порядок DOM'], 0, 'Gap отделяет элементы, не создавая внешние отступы по краям контейнера.'),
  ],
  interview: [{ question: 'Чем justify-content отличается от align-items?', answer: 'Первое управляет распределением вдоль главной оси, второе выравнивает элементы вдоль поперечной.', criteria: ["Разберите одинаковый пример для row и column и укажите две соответствующие оси."], mistakeTitles: ["Считать justify-content всегда горизонтальным"] }, { question: 'Flexbox или Grid для таблицы карточек с равными колонками?', answer: 'Grid, если колонки должны делиться между всеми рядами. Flexbox удобен для независимой одномерной группы.', criteria: ["Проверьте, совпадает ли ширина столбцов в первом и неполном втором рядах."], mistakeTitles: ["Раскладывать строгую сетку из независимых строк"] }],
  sources: [{ label: 'MDN · CSS Flexbox', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Flexbox' }],
  related: [{ moduleId: 'css', lessonId: 'box-sizing' }, { moduleId: 'css', lessonId: 'grid-responsive' }, { moduleId: "css", lessonId: "flex-sizing" }],
} satisfies Omit<ReadyLesson, 'order'>
export const tasks = [
  analysisExercise('css-flex-toolbar', 'Панель действий', 'beginner', 'Разместите две группы .toolbar в одной строке у противоположных границ панели. Вертикальные центры групп совпадают.', ['Промежутки и выравнивание идут по правильным осям.'], 'Главная ось распределяет группы, поперечная ось выравнивает их.', { language: 'css', code: '.toolbar { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; }' }),
  analysisExercise('css-flex-tags', 'Перенос строк тегов', 'basic', 'На тесной ширине теги .tags переходят на следующие строки. Между тегами и между рядами сохраняется зазор 8px.', ['На узком экране создаётся несколько линий.'], 'wrap создаёт дополнительные линии, gap работает между элементами и линиями.', { language: 'css', code: '.tags { display: flex; flex-wrap: wrap; gap: 8px; }' }),
  analysisExercise('css-flex-reader-title', 'Гибкая строка заголовка', 'challenge', 'В строке из названия и кнопок длинное название занимает доступное место, а кнопки сохраняют размер и видимость. Объясните, что ограничивает сжатие названия.', ['Действия не сжимаются.', 'Длинное название не выталкивает группу за контейнер.'], 'Базовое минимальное значение может учитывать длинную строку. min-width: 0 разрешает сжатие, а перенос защищает от переполнения.', { language: 'css', code: '.bar { display: flex; gap: 0.5rem; }\n.title { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }\n.actions { flex: 0 0 auto; }' }),
]
