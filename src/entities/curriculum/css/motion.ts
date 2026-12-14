import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson = {
  id: 'motion', status: 'ready', title: 'Transform, transition и animation',
  description: 'Добавляйте движение для обратной связи и соблюдайте настройку уменьшения анимации.',
  durationMinutes: 23, difficulty: 'basic', keywords: ['transform', 'translate', 'scale', 'transition', 'animation', 'keyframes', 'prefers-reduced-motion', 'анимация'],
  prerequisites: [{ moduleId: "css", lessonId: "pseudo-selectors" }, { moduleId: "css", lessonId: "responsive-layout" }],
  objectives: ['Различать визуальное преобразование и изменение раскладки.', 'Использовать transition для перехода между состояниями.', 'Описывать отдельную последовательность через keyframes.'],
  sections: [
    markupSection('css', 'transform', 'Преобразования коробки', 'transform может сдвигать, масштабировать и поворачивать отрисованный элемент. Для самого элемента преобразование не пересчитывает обычное место в потоке. transform-origin задаёт опору вращения или масштаба. В списке преобразований порядок важен, потому что операции используют координаты, изменённые предыдущими преобразованиями.', [
      'Небольшой визуальный подъём', '.card:hover { transform: translateY(-2px); }',
      'Точка отрисовки карточки поднимается на два пикселя.', 'Следующие карточки не передвигаются вверх вслед за ней.',
    ]),
    markupSection('css', 'transition', 'Переключение между состояниями', 'Transition интерполирует пригодное для анимации значение при его изменении. Укажите свойства, длительность и при необходимости easing. Ограниченный список свойств проще контролировать, чем transition: all. Правило лучше разместить в базовом состоянии, чтобы плавность сохранялась в обоих направлениях.', [
      'Два состояния кнопки', '.button { background-color: navy; transition: background-color 160ms ease; }\n.button:hover, .button:focus-visible { background-color: #314ca0; }',
      'При изменении background-color браузер рассчитывает промежуточные цвета.', 'После ухода фокуса действует тот же базовый переход.',
    ]),
    markupSection('css', 'keyframes', 'Самостоятельная анимация и настройки пользователя', 'Keyframes описывает последовательность значений. Animation связывает элемент со сценарием, длительностью и числом повторений. В отличие от transition не требуется изменение другого правила для старта. Материал и действия должны оставаться понятными при уменьшении движения. Обработайте prefers-reduced-motion и сохраните конечное видимое состояние.', [
      'Короткое появление статуса', '@keyframes appear { from { opacity: 0; } to { opacity: 1; } }\n.status { animation: appear 180ms ease-out; }\n@media (prefers-reduced-motion: reduce) { .status { animation: none; } }',
      'Анимация использует два ключевых состояния.', 'При настройке уменьшения движения статус появляется сразу.',
    ]),
    { id: 'project-check', title: 'В проекте', blocks: [
      { kind: 'note', text: "У transition должен измениться вычисленный стиль, например transform при наведении. Animation начинает заданный цикл по имени keyframes. Для статуса сохранения оставьте базовое состояние видимым и сравните результат при обычном движении и системном reduce." },
    ] },
  ],
  mistakes: [{ title: 'Ожидать, что translate освободит место', explanation: 'Box остаётся на прежней позиции в потоке. Для изменения взаимного размещения нужны правила раскладки.' }, { title: 'Скрывать контент при выключенной анимации', explanation: 'Конечное содержимое должно быть видимым и без keyframes. Проверьте режим уменьшения движения.' }],
  cheatSheet: ['transform меняет визуальное представление.', 'transition реагирует на изменение свойства.', 'animation выполняет сценарий keyframes.', 'Уменьшение движения не должно скрывать действия или статус.'],
  questions: [
    single('translate', 'Сдвигает ли translateY соседние блоки в потоке?', ['Да', 'Нет', 'Только при чётном значении'], 1, 'Обычное место коробки в потоке не меняется.'),
    single('switch', 'Что подходит для плавной смены цвета при наведении?', ['transition', 'z-index', 'grid-template-columns'], 0, 'Transition интерполирует указанное свойство при изменении состояния.'),
    multiple('duration', 'Какие параметры важны для перехода?', ['Свойство перехода', 'Длительность', 'Имя HTML-страницы'], [0, 1], 'Переход должен знать, что изменять и за какое время.'),
    single('sequence', 'Где задаются промежуточные стадии CSS-анимации?', ['@keyframes', '@font-face', 'font-weight'], 0, '@keyframes описывает значения на этапах сценария.'),
    single('reduce', 'Как учесть настройку уменьшения движения?', ['@media (prefers-reduced-motion: reduce)', '@media (min-width: 0)', 'display: none'], 0, 'Media query отражает пользовательское предпочтение.'),
  ],
  interview: [{ question: 'Чем transition отличается от animation?', answer: 'Transition реагирует на изменение свойства между состояниями. Animation запускает заданный набор ключевых этапов.', criteria: ["Опишите два момента старта: смена правила у кнопки и появление статусного сообщения."], mistakeTitles: ["Ожидать, что translate освободит место"] }, { question: 'Как сделать анимацию доступнее?', answer: 'Учитывайте prefers-reduced-motion и проверяйте, что без анимации сохраняются содержание и обратная связь.', criteria: ["Назовите статичный индикатор, который остаётся после отключения движения."], mistakeTitles: ["Скрывать контент при выключенной анимации"] }],
  sources: [{ label: 'MDN · CSS animations', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_animations/Using_CSS_animations' }, { label: 'MDN · CSS transitions', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions/Using_CSS_transitions' }],
  related: [{ moduleId: 'css', lessonId: 'position-display' }, { moduleId: 'css', lessonId: 'type-and-states' }, { moduleId: "css", lessonId: "motion-preferences" }],
} satisfies Omit<ReadyLesson, 'order'>
export const tasks = [
  analysisExercise('css-motion-card-lift', 'Подъём карточки без сдвига списка', 'beginner', 'При наведении поднимите карточку на 2px, не меняя места соседних карточек. Переход должен быть коротким.', ['Исходная геометрия потока сохраняется.'], 'Translate меняет визуальное положение, а transition сглаживает изменение.', { language: 'css', code: '.card { transition: transform 150ms ease-out; }\n.card:hover { transform: translateY(-2px); }' }),
  analysisExercise('css-motion-status-appear', 'Появление сообщения', 'basic', 'Сделайте короткое появление статуса. Пользователь, включивший уменьшение движения, должен увидеть сообщение сразу.', ['Без анимации статус остаётся видимым.'], 'Обычное состояние видимо, keyframes применяются только при разрешённом сценарии.', { language: 'css', code: '@keyframes reveal { from { opacity: 0; } to { opacity: 1; } }\n.status { animation: reveal 180ms ease-out; }\n@media (prefers-reduced-motion: reduce) { .status { animation: none; } }' }),
  analysisExercise('css-motion-debug', 'Неожиданный сдвиг интерфейса', 'challenge', 'Автор анимирует margin-top кнопки. При наведении соседний экранный блок двигается. Объясните причину и предложите изменение для декоративного сдвига.', ['Различены раскладка и рисование.'], 'Margin влияет на расчёт потока, поэтому соседи могут перемещаться. Для декоративного движения используйте transform: translateY с переходом transform, а визуальное состояние оставьте различимым без движения.'),
]
