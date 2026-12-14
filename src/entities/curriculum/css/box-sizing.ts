import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

const model = markupSection('css', 'model', 'Четыре области коробки', 'Содержимое занимает content. Внутренний отступ padding отделяет его от border. margin — внешний отступ за границей. При content-box width относится к содержимому. При border-box ширина включает padding и border. margin ни в одном случае не входит в width.', [
  'Карточка шириной 200 пикселей по границе', '.card {\n  box-sizing: border-box;\n  width: 200px;\n  padding: 16px;\n  border: 2px solid;\n  margin: 12px;\n}',
  'Внутренняя ширина содержимого составляет 200 − 32 − 4 = 164px.', 'Внешний отступ остаётся за коробкой и не входит в её 200px.',
])

export const lesson = {
  id: 'box-sizing', status: 'ready', title: 'Блочная модель, размеры и переполнение',
  description: 'Рассчитывайте габариты, выбирайте единицы измерения и ограничивайте переполнение.',
  durationMinutes: 27, difficulty: 'beginner', keywords: ['box model', 'box-sizing', 'padding', 'margin', 'border', 'content-box', 'border-box', 'overflow', 'размеры', 'px', 'em', 'rem', '%', 'vw', 'vh'],
  prerequisites: [{ moduleId: "css", lessonId: "selectors-cascade" }],
  objectives: ['Различать внутренние и внешние области.', 'Понимать, от чего зависят относительные единицы.', 'Локализовать переполнение без потери содержимого.'],
  sections: [
    { ...model, blocks: [...model.blocks, { kind: 'diagram', diagram: 'box-model', caption: 'Порядок областей снаружи внутрь: margin, border, padding, content. При border-box ширина заканчивается на внешнем крае border.' }] },
    markupSection('css', 'units', 'Относительные единицы', 'px — CSS-пиксель, а не обязательно один физический пиксель экрана. rem привязан к размеру шрифта корневого элемента. em для font-size относится к размеру шрифта родителя, а для многих других свойств — к вычисленному шрифту текущего элемента. Проценты зависят от свойства и его контекста. vw и vh выражают доли viewport. Для мобильной высоты полезно различать обычную vh и динамическую dvh.', [
      'Область чтения с пределом ширины', '.article { width: 100%; max-width: 46rem; padding-inline: 1em; box-sizing: border-box; }',
      '100% позволяет занять доступную ширину.', 'max-width ограничивает длинные строки, а padding меняется вместе со шрифтом элемента.',
    ]),
    markupSection('css', 'overflow', 'Локальная прокрутка и гибкие размеры', 'Содержимое может быть шире коробки. overflow auto создаёт прокрутку по необходимости, hidden обрезает видимую область, а visible по умолчанию может показать содержимое за границей. Для кода удобно разрешить горизонтальный скролл внутри блока, не растягивая всю страницу. В Grid и Flexbox длинное содержимое иногда требует min-width: 0 у сжимающегося элемента.', [
      'Прокрутка только внутри примера кода', '.reader { min-width: 0; }\n.reader pre { max-width: 100%; overflow-x: auto; }',
      'Область чтения может сжаться до доступного места.', 'Длинная строка кода остаётся доступной внутри pre.',
    ]),
    { id: 'project-check', title: 'В проекте', blocks: [
      { kind: 'note', text: "В DevTools откройте схему коробки и сравните фактический размер с объявленным. Если карточка шириной 220px с padding 18px и рамкой 2px использует content-box, внешняя ширина составит 260px. При border-box внешняя ширина 220px, а содержимое занимает 180px." },
      { kind: 'preview', title: "Сравнить внешние габариты двух карточек", html: "<div class=\"card a\">content-box</div><div class=\"card b\">border-box</div>",
        css: "body{font:16px system-ui;color:#17233a;background:#edf3ff;padding:1rem}.card{width:220px;max-width:100%;margin-bottom:12px;padding:18px;border:2px solid #284578;background:#c9dcff}.b{box-sizing:border-box}" },
    ] },
  ],
  mistakes: [{ title: 'Складывать width и padding при border-box', explanation: 'При этой модели ширина уже включает внутренние отступы и рамку.' }, { title: 'Маскировать переполнение всего сайта', explanation: 'overflow-x: hidden на странице может скрыть доступные данные. Найдите элемент, который не сжимается, или разрешите локальную прокрутку.' }],
  cheatSheet: ['content → padding → border → margin.', 'border-box включает padding и border.', 'rem зависит от шрифта корня, em — от шрифта в текущем контексте.', 'Прокрутку для кода лучше размещать в самом pre.'],
  questions: [
    single('box-width', 'width 200px, padding по 20px, border по 2px. Какая внешняя ширина без margin при content-box?', ['200px', '240px', '244px'], 2, 'К ширине содержимого добавляются 40 пикселей отступов и 4 пикселя рамки.'),
    single('border-width', 'Что включено в width при border-box?', ['Padding и border', 'Только content', 'Margin и padding, но не border'], 0, 'Предел ширины заканчивается на внешней границе рамки.'),
    multiple('units', 'Что верно об единицах?', ['rem опирается на размер шрифта корня', 'vw связан с шириной viewport', 'px всегда равен физическому пикселю'], [0, 1], 'CSS-пиксель может соответствовать нескольким физическим.'),
    single('flow', 'Что подходит для прокрутки заранее не умещающейся строки кода?', ['overflow-x: auto у блока кода', 'Отключение прокрутки body', 'Постоянная ширина больше экрана'], 0, 'Прокрутка остаётся внутри соответствующего содержимого.'),
    single('margin', 'Входит ли margin в width при border-box?', ['Да', 'Нет', 'Только горизонтальный'], 1, 'Margin всегда находится снаружи рамки.'),
  ],
  interview: [{ question: 'Как рассчитать ширину content-box?', answer: 'К заданной ширине содержимого прибавьте левый и правый padding и border. Margin относится к внешнему пространству.', criteria: ["Посчитайте внешний размер карточки с асимметричными отступами и объясните роль margin."], mistakeTitles: ["Складывать width и padding при border-box"] }, { question: 'Почему дочерний блок Grid иногда не сжимается?', answer: 'По умолчанию его минимальный размер может учитывать длинное содержимое. Проверяйте ограничения трека и требуемое min-width: 0.', criteria: ["Укажите, какие измерения покажут источник переполнения, а не только факт его наличия."], mistakeTitles: ["Маскировать переполнение всего сайта"] }],
  sources: [{ label: 'MDN · Box model', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model' }, { label: 'MDN · CSS layout', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout' }],
  related: [{ moduleId: 'css', lessonId: 'selectors-cascade' }, { moduleId: 'css', lessonId: 'flexbox' }, { moduleId: "css", lessonId: "sizing-units" }, { moduleId: "css", lessonId: "overflow-debug" }],
} satisfies Omit<ReadyLesson, 'order'>
export const tasks = [
  analysisExercise('css-box-card-width', 'Карточка фиксированного габарита', 'beginner', 'У карточки внешняя ширина по рамке 240px, внутренний отступ 12px с каждой стороны, рамка 1px. Запишите стили и рассчитайте ширину содержимого.', ['Итоговая ширина по рамке 240px.', 'Ширина содержимого 214px.'], '240 − 24 − 2 = 214. Выбранный box-sizing включает отступы и рамку.', { language: 'css', code: '.card { box-sizing: border-box; width: 240px; padding: 12px; border: 1px solid; }' }),
  analysisExercise('css-box-local-overflow', 'Длинная строка кода', 'basic', 'Область чтения сжимается рядом с меню. Длинная строка кода должна прокручиваться внутри примера. Предложите правила для области и pre.', ['Остальная страница не приобретает горизонтальный скролл.'], 'Минимальная ширина не мешает сжатию, а pre отвечает за свой скролл.', { language: 'css', code: '.reader { min-width: 0; }\n.reader pre { max-width: 100%; overflow-x: auto; }' }),
  analysisExercise('css-box-responsive-text', 'Ширина колонки в rem', 'challenge', 'Объясните, как width: 100% и max-width: 44rem совместно работают на телефоне и при увеличении корневого размера шрифта.', ['На узком экране блок не требует 44rem.', 'Предел зависит от корневого шрифта.'], 'Ширина стремится занять доступное место и останавливается на max-width. При увеличении корневого размера шрифта предел в CSS-пикселях увеличивается.'),
]
