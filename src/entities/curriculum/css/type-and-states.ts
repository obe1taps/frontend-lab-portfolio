import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson = {
  id: 'type-and-states', status: 'ready', title: 'Типографика, состояния и CSS-переменные',
  description: 'Оформляйте длинный текст и состояния элементов через переиспользуемые значения.',
  durationMinutes: 24, difficulty: 'basic', keywords: ['типографика', 'font-family', 'line-height', 'псевдокласс', 'pseudo-class', 'псевдоэлемент', 'focus-visible', '::before', 'CSS variables', 'custom properties'],
  prerequisites: [{ moduleId: "css", lessonId: "inheritance" }, { moduleId: "css", lessonId: "responsive-layout" }],
  objectives: ['Выбирать размер шрифта, длину строки и интерлиньяж.', 'Отличать псевдоклассы от псевдоэлементов.', 'Применять var и запасные значения.'],
  sections: [
    markupSection('css', 'reading', 'Настройки текста для чтения', 'font-family задаёт список шрифтов по приоритету с общим запасным семейством в конце. Безразмерный line-height масштабируется с вычисленным размером шрифта каждого элемента. Ограничение ширины в ch часто помогает длинному тексту. ch приблизительно соответствует ширине символа 0 текущего шрифта, а не точному количеству букв.', [
      'Колонка теории', '.article { font-family: system-ui, sans-serif; font-size: 1rem; line-height: 1.6; max-width: 68ch; }',
      'Безразмерный line-height поддерживает масштабирование.', 'Ограничение ширины уменьшает слишком длинные строки.',
    ]),
    markupSection('css', 'states', 'Состояния и виртуальные части', 'Псевдокласс выбирает элемент по состоянию или положению: :hover, :focus-visible, :first-child. Псевдоэлемент описывает часть представления, например ::before и ::after. Для генерируемой декорации обычно нужно content. Существенная информация должна быть в DOM. Стили наведения не заменяют доступного состояния фокуса.', [
      'Фокус ссылки и декоративная точка', '.nav-link:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }\n.note::before { content: ""; display: inline-block; inline-size: 0.4rem; block-size: 0.4rem; border-radius: 50%; background: currentColor; }',
      ':focus-visible выбирает состояние существующей ссылки.', '::before добавляет визуальную точку без дублирования текста.',
    ]),
    markupSection('css', 'tokens', 'Настраиваемые свойства и темы', 'Кастомные свойства начинаются с -- и обычно наследуются. Их можно объявлять на :root и переопределять внутри темы или отдельного блока. var(--accent, запаснойЦвет) использует запасное значение, если переменная недоступна или имеет гарантированно недопустимое значение. Если переменная существует, но не подходит к конкретному свойству, fallback не спасает объявление автоматически.', [
      'Переопределяем цвет в одной области', ':root { --accent: #204a9b; }\n.high-contrast { --accent: #102d6a; }\na { color: var(--accent, navy); }',
      'Ссылки получают цвет от своего окружения.', 'В области high-contrast ближайшее переопределение меняет результат.',
    ]),
    { id: 'project-check', title: 'В проекте', blocks: [
      { kind: 'note', text: "Измеряйте длину строки в рабочем содержимом, потому что ch приблизителен и зависит от шрифта. Безразмерный line-height масштабируется с размером каждого текста. Проверьте длинные строки, увеличение масштаба, яркость ссылки и фокус в обеих темах." },
    ] },
  ],
  mistakes: [{ title: 'Отменять outline без нового индикатора', explanation: 'Фокус должен оставаться видимым при клавиатурной навигации.' }, { title: 'Класть важный текст только в ::before', explanation: 'Видимое генерируемое содержимое ненадёжно как источник основной информации. Используйте настоящий текст.' }],
  cheatSheet: ['Безразмерный line-height наследуется как коэффициент.', ':hover и :focus-visible — состояния.', '::before и ::after создают части представления.', 'Кастомные свойства работают в каскаде и наследуются.'],
  questions: [
    single('focus', 'Как выделить фокус, когда браузер считает индикатор нужным?', [':hover', ':focus-visible', '::before'], 1, ':focus-visible учитывает режим взаимодействия.'),
    single('part', 'Что является псевдоэлементом?', [':first-child', '::before', ':hover'], 1, '::before описывает генерируемую часть представления.'),
    multiple('legibility', 'Что помогает длинному тексту?', ['Умеренная длина строки', 'Подходящий line-height', 'Удаление всех заголовков'], [0, 1], 'Ширина и интерлиньяж влияют на читаемость, а заголовки помогают ориентироваться.'),
    single('var', 'Как обратиться к --accent?', ['var(--accent)', 'use(--accent)', 'accent(--accent)'], 0, 'var подставляет значение кастомного свойства.'),
    single('override', 'Где удобно менять --accent для отдельной панели?', ['На контейнере панели', 'Только в HTML doctype', 'Только в атрибуте alt'], 0, 'Переменная наследуется потомками локального контейнера.'),
  ],
  interview: [{ question: 'Чем псевдокласс отличается от псевдоэлемента?', answer: 'Псевдокласс отбирает существующий элемент по состоянию или позиции, псевдоэлемент относится к части его представления.', criteria: ["Разберите две разные реакции у :focus-visible и ::marker."], mistakeTitles: ["Класть важный текст только в ::before"] }, { question: 'Зачем делать цвет кастомным свойством?', answer: 'Можно использовать одно значение в нескольких правилах и переопределять его в конкретной области или теме.', criteria: ["Объясните, где задать общую переменную и где переопределить её для одного акцента."], mistakeTitles: ["Отменять outline без нового индикатора"] }],
  sources: [{ label: 'MDN · Основы CSS', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics' }, { label: 'MDN · Кастомные свойства CSS', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascading_variables/Using_CSS_custom_properties' }],
  related: [{ moduleId: 'css', lessonId: 'selectors-cascade' }, { moduleId: 'html', lessonId: 'semantics' }, { moduleId: "css", lessonId: "pseudo-selectors" }, { moduleId: "css", lessonId: "variables-fluid" }],
} satisfies Omit<ReadyLesson, 'order'>
export const tasks = [
  analysisExercise('css-type-article', 'Колонка для теории', 'beginner', 'Задайте читабельную колонку с системным шрифтом, безразмерным межстрочным интервалом и ограничением длины строки.', ['Текст масштабируется вместе со шрифтом.'], 'Ширина в ch приближённо ограничивает длину строки, line-height поддерживает масштабирование.', { language: 'css', code: '.lesson { font-family: system-ui, sans-serif; line-height: 1.6; max-width: 68ch; }' }),
  analysisExercise('css-type-visible-focus', 'Заметный фокус кнопки', 'basic', 'Создайте явный визуальный индикатор фокуса для кнопок .action. Состояние мыши не должно быть способом увидеть фокус.', ['Применяется состояние фокуса.', 'Есть видимая обводка.'], 'Фокус показывает элемент, которому адресовано клавиатурное действие.', { language: 'css', code: '.action:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }' }),
  analysisExercise('css-type-accent-override', 'Локальный акцент в карточке', 'challenge', 'Определите один цвет ссылок для приложения и переопределите его внутри .promo. Сами ссылки должны пользоваться общим правилом.', ['Переопределение ограничено областью .promo.'], 'Ссылка наследует значение переменной от соответствующего контейнера.', { language: 'css', code: ':root { --link: navy; }\n.promo { --link: darkgreen; }\na { color: var(--link); }' }),
]
