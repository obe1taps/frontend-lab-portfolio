import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

const anchor = markupSection('css', 'position', 'Поток и опорный блок', 'static — обычная позиция в потоке. relative сохраняет место и позволяет сместить коробку. absolute убирает элемент из потока и рассчитывает смещения от содержащего блока. Для частого сценария карточки его создаёт ближайший предок с position: relative. fixed обычно привязан к viewport, хотя отдельные свойства предков, например transform, могут создать для него содержащий блок.', [
  'Бейдж в углу карточки', '.card { position: relative; }\n.badge { position: absolute; inset-block-start: 8px; inset-inline-end: 8px; }',
  'Карточка остаётся в обычном потоке.', 'Бейдж измеряет отступы относительно карточки и не занимает место в потоке.',
])

export const lesson = {
  id: 'position-display', status: 'ready', title: 'Display, позиционирование и z-index',
  description: 'Определяйте участие элемента в потоке, опорную область и порядок наложения.',
  durationMinutes: 25, difficulty: 'basic', keywords: ['display', 'block', 'inline', 'inline-block', 'position', 'relative', 'absolute', 'fixed', 'sticky', 'z-index', 'stacking context'],
  prerequisites: [{ moduleId: "css", lessonId: "box-sizing" }, { moduleId: "css", lessonId: "sizing-units" }],
  objectives: ['Отличать обычный поток от абсолютного позиционирования.', 'Понимать, где действует sticky.', 'Объяснять локальные контексты наложения.'],
  sections: [
    markupSection('css', 'display', 'Формы участия в потоке', 'Блочный элемент в обычном потоке занимает доступную ширину и обычно начинает новую строку. Inline участвует в строке текста и для обычного нереплейсного элемента не принимает ширину как блок. Inline-block остаётся в строке, но управляет собственной коробкой. display:none исключает элемент из раскладки и обычно из дерева доступности.', [
      'Метка, которая остаётся в строке', '.tag { display: inline-block; padding: 2px 8px; }\n.panel-hidden { display: none; }',
      'Метка ведёт себя как коробка внутри строки.', 'Скрытая панель не оставляет место в раскладке.',
    ]),
    { ...anchor, blocks: [...anchor.blocks, { kind: 'diagram', diagram: 'position', caption: 'Бейдж absolute размещается в углу содержащего блока. Карточка relative сохраняет своё место и задаёт опору.' }] },
    markupSection('css', 'stack', 'Прилипание и локальное наложение', 'sticky остаётся в потоке и при заданном inset прилипает в пределах своего контейнера прокрутки и содержащего блока. Если родитель перехватил прокрутку через overflow, sticky может ориентироваться на него. z-index сравнивается внутри контекста наложения. Свойства вроде transform и opacity меньше 1 могут создать новый контекст: большой z-index ребёнка не перебивает внешний соседский контекст.', [
      'Липкая строка навигации', '.toolbar { position: sticky; top: 0; z-index: 2; background: white; }\n.card { position: relative; z-index: 1; }',
      'top: 0 задаёт границу прилипания.', 'Если элементы находятся в одном сравнимом контексте, панель накрывает карточку.',
    ]),
    { id: 'project-check', title: 'В проекте', blocks: [
      { kind: 'note', text: "В обычном потоке блочные элементы располагаются последовательно, строчные участвуют в текстовых строках. Relative оставляет исходное место и смещает видимое представление. Absolute надстройкой использует содержащий блок. Fixed обычно привязан к viewport, но преобразованный предок может стать его содержащим блоком. Sticky зависит от подходящей прокручиваемой области и порога." },
      { kind: 'preview', title: "Сравнить поток с relative, absolute и fixed", html: "<div class=\"panel\"><p>1. Обычный блок</p><p class=\"shift\">2. Relative: место осталось</p><p>3. Блок ниже</p><span class=\"stamp\">Absolute</span></div><b class=\"fixed\">Fixed</b>",
        css: "body{font:16px system-ui;color:#17233a;background:#edf3ff;padding:1rem;min-height:110vh}.panel{position:relative;max-width:460px;background:#c9dcff;padding:10px}.panel p{margin:8px 0;padding:8px;background:#f8fbff}.shift{position:relative;left:8px}.stamp{position:absolute;right:4px;top:-7px;background:#ffdd9b;padding:4px}.fixed{position:fixed;right:10px;bottom:10px;background:#294b82;color:white;padding:8px}" },
    ] },
  ],
  mistakes: [{ title: 'Увеличивать z-index дочернего элемента бесконечно', explanation: 'Сначала найдите ближайший внешний контекст. Дочернее значение работает только внутри него.' }, { title: 'Ожидать sticky без inset', explanation: 'Задайте хотя бы top или подходящий логический отступ для нужной оси.' }],
  cheatSheet: ['inline — участие в строке, inline-block — коробка в строке.', 'relative сохраняет место, absolute исключает из потока.', 'sticky требует опорный inset.', 'z-index сравнивается внутри контекста наложения.'],
  questions: [
    single('flow', 'Какое позиционирование убирает элемент из обычного потока?', ['relative', 'absolute', 'sticky'], 1, 'Для absolute соседние элементы не резервируют место.'),
    single('anchor', 'Что удобно задать карточке как опору для absolute-бейджа?', ['position: relative', 'display: none', 'color: red'], 0, 'Позиционированная карточка создаёт содержащий блок.'),
    multiple('stacking', 'Что может создать контекст наложения?', ['transform отличный от none', 'opacity меньше 1', 'Обычное изменение текста'], [0, 1], 'Оба свойства композитинга могут изолировать наложение.'),
    single('sticky', 'Что дополнительно нужно для прилипания сверху?', ['top: 0', 'position: absolute', 'display: inline'], 0, 'top задаёт границу, при достижении которой действует sticky.'),
    single('inline', 'Что позволяет задать коробку и оставить элемент в строке?', ['inline-block', 'display: none', 'position: fixed'], 0, 'inline-block располагается внутри строки с собственными размерами.'),
  ],
  interview: [{ question: 'Чем relative отличается от absolute?', answer: 'relative сохраняет место в потоке, а absolute располагается независимо от потока относительно содержащего блока.', criteria: ["Покажите на соседнем блоке, как меняется его положение при двух вариантах."], mistakeTitles: ["Ожидать sticky без inset"] }, { question: 'Почему z-index у всплывающей подсказки может не сработать?', answer: 'Подсказка может находиться в отдельном контексте предка, который целиком ниже соседнего контекста.', criteria: ["Проверьте контексты родителей и назовите, какой элемент сравнивается с соседней панелью."], mistakeTitles: ["Увеличивать z-index дочернего элемента бесконечно"] }],
  sources: [{ label: 'MDN · CSS display', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/display' }, { label: 'MDN · CSS position', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/position' }],
  related: [{ moduleId: 'css', lessonId: 'box-sizing' }, { moduleId: 'css', lessonId: 'grid-responsive' }, { moduleId: "css", lessonId: "stacking-contexts" }],
} satisfies Omit<ReadyLesson, 'order'>
export const tasks = [
  analysisExercise('css-position-badge', 'Бейдж новинки в карточке', 'beginner', 'Разместите .badge в правом верхнем углу каждой .card без резервирования места в обычном потоке.', ['У карточки есть опорный блок.', 'Заданы два отступа от края.'], 'Карточка образует опору, а бейдж размещается абсолютным позиционированием.', { language: 'css', code: '.card { position: relative; }\n.badge { position: absolute; inset-block-start: 6px; inset-inline-end: 6px; }' }),
  analysisExercise('css-position-sticky', 'Прилипание заголовка списка', 'basic', 'Закрепите .heading вверху прокручиваемой .list, не вынув заголовок из потока. Сделайте фон непрозрачным.', ['Высота предка ограничена и он прокручивается.', 'заголовок остаётся у верхней границы области при прокрутке.'], 'Sticky ориентируется на прокручиваемый список и не убирает первоначальное место заголовка.', { language: 'css', code: '.list { max-height: 24rem; overflow: auto; }\n.heading { position: sticky; top: 0; background: white; }' }),
  analysisExercise('css-position-z-boundary', 'Подсказка под соседней панелью', 'challenge', 'Подсказка имеет z-index: 999, но остаётся под соседней панелью. Её карточка создаёт собственный контекст наложения. Опишите, что проверите и как измените размещение.', ['Объяснена граница контекста.', 'Решение не сводится к увеличению z-index подсказки.'], 'Сравните контексты карточки и панели. Переупорядочите подходящие внешние контексты или отрисуйте подсказку в общем верхнем контейнере.'),
]
