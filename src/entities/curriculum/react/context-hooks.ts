import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'context-hooks', status: 'ready', order: 5, title: 'Context API и кастомные хуки',
  description: 'Передавайте данные через поддерево и выносите повторяемую реактивную логику.',
  durationMinutes: 24, difficulty: 'basic', keywords: ['Context', 'Context API', 'useContext', 'custom hooks', 'кастомные хуки', 'rules of hooks', 'provider'],
  objectives: ['Определять, когда прямых props достаточно.', 'Читать контекст ближайшего провайдера.', 'Выделять хук и соблюдать порядок вызовов.'],
  sections: [
    markupSection('tsx', 'context', 'Контекст для поддерева', 'Контекст передаёт значения потомкам без промежуточной прокладки props. createContext создают вне компонента, Provider передаёт value, useContext читает ближайший Provider выше по дереву. При отсутствии провайдера используется указанный default. Необязательно выносить локальные данные в контекст. Если связь прямая, props делают зависимости более очевидными.', [
      'Тема страницы', "import { createContext, useContext } from 'react'\nconst Theme = createContext('light')\nfunction Label() {\n  const theme = useContext(Theme)\n  return <p>Тема: {theme}</p>\n}\nfunction Page() { return <Theme.Provider value=\"dark\"><Label /></Theme.Provider> }",
      'Provider ограничивает значение своим поддеревом.', 'Label читает dark без отдельного prop.',
    ]),
    markupSection('tsx', 'custom', 'Повторяемая логика, отдельные экземпляры', 'Кастомный хук — функция с именем use..., вызывающая другие хуки. Он переиспользует логику, а не делит состояние автоматически. Два компонента, вызвавшие useToggle, получат два независимых состояния. Деление значений выполняется через Context, общий родительский state или отдельное хранилище, когда это нужно.', [
      'Переиспользуем переключение', "import { useState } from 'react'\nfunction useToggle(initial = false) {\n  const [value, setValue] = useState(initial)\n  return { value, toggle: () => setValue(old => !old) }\n}\nfunction DetailsButton() {\n  const { value, toggle } = useToggle()\n  return <button onClick={toggle}>{value ? 'Скрыть' : 'Показать'}</button>\n}",
      'Хук хранит логику перехода между значениями.', 'Кнопка использует её вместе со своей разметкой.',
    ]),
    markupSection('tsx', 'rules', 'Порядок вызовов хуков', 'Обычные хуки вызываются на верхнем уровне React-компонента или кастомного хука. Условие, цикл или ранний возврат до некоторых хуков меняют порядок вызовов. React опирается на постоянство этого порядка для привязки состояния. Если действие условно, сохраните сам вызов хука и проверяйте условие внутри callback либо выделите отдельный компонент.', [
      'Условие внутри эффекта', "import { useEffect } from 'react'\nfunction Report({ enabled }: { enabled: boolean }) {\n  useEffect(() => {\n    if (enabled) console.info('Отчёт активен')\n  }, [enabled])\n  return null\n}",
      'useEffect вызывается на каждом рендере в одинаковом порядке.', 'Реальная работа зависит от указанного enabled.',
    ]),
  ],
  mistakes: [{ title: 'Вызвать useState внутри обработчика', explanation: 'Обычные хуки работают во время рендера компонента или кастомного хука. В обработчике используйте уже полученный setter.' }, { title: 'Ожидать общее состояние от двух вызовов хука', explanation: 'Одинаковая функция переиспользует логику. Каждый вызов может хранить независимые данные.' }],
  cheatSheet: ['useContext читает ближайший Provider.', 'Кастомный хук переиспользует логику.', 'Обычные хуки вызываются сверху, без условий.', 'Поднимайте состояние до ближайшего общего владельца.'],
  questions: [
    single('provider', 'Какой Provider читает useContext?', ['Ближайший выше по дереву', 'Последний из импортов', 'Произвольный соседний'], 0, 'Значение берётся из ближайшего провайдера соответствующего контекста.'),
    single('share', 'Делят ли два независимых вызова useToggle state автоматически?', ['Да', 'Нет', 'Только при одном имени'], 1, 'Вызовы хука относятся к разным компонентам.'),
    multiple('hooks', 'Где допустим вызов обычного useState?', ['В верхней части компонента', 'В верхней части кастомного хука', 'Внутри условной ветки клика'], [0, 1], 'React требует стабильный порядок вызовов.'),
    single('straight', 'Когда можно оставить обычный prop?', ['Когда данные передаются напрямую от владельца одному дочернему компоненту', 'Только при отсутствии State', 'Никогда'], 0, 'Прямые props делают зависимость явной.'),
    single('early', 'Зачем избегать условного раннего возврата перед частью хуков?', ['Он меняет набор и порядок вызовов', 'Он всегда меняет CSS', 'Он удаляет JSX из пакета'], 0, 'Некоторые рендеры тогда пропустят хуки.'),
  ],
  interview: [{ question: 'Что даёт кастомный хук?', answer: 'Переиспользуемое описание реактивной логики. Состояние отдельных вызовов не обязано быть общим.' }, { question: 'Когда Context полезнее цепочки props?', answer: 'Когда значение нужно нескольким удалённым потомкам, а промежуточные компоненты сами его не используют.' }],
  sources: [{ label: 'React · Контекст', url: 'https://react.dev/learn/passing-data-deeply-with-context' }, { label: 'React · Кастомные хуки', url: 'https://react.dev/learn/reusing-logic-with-custom-hooks' }, { label: 'React · Правила хуков', url: 'https://react.dev/reference/rules/rules-of-hooks' }],
  related: [{ moduleId: 'react', lessonId: 'effects-refs' }, { moduleId: 'react', lessonId: 'state-events' }],
}
export const tasks = [
  analysisExercise('react-context-language', 'Язык в поддереве', 'beginner', 'Создайте контекст языка и компонент, показывающий язык ближайшего провайдера.', ['Провайдер ограничивает область значения.'], 'useContext читает значение по отношению к дереву компонента.', { language: 'tsx', code: "import { createContext, useContext } from 'react'\nconst Language = createContext('ru')\nfunction Label() { return <p>{useContext(Language)}</p> }\nfunction Page() { return <Language.Provider value=\"en\"><Label /></Language.Provider> }" }),
  analysisExercise('react-hook-counter', 'Логика счётчика в хуке', 'basic', 'Вынесите счётчик и приращение в useCounter. Компонент должен самостоятельно показывать число.', ['Хук использует updater.', 'Хук не привязан к разметке.'], 'Компонент получает состояние и действие, а хук отвечает за их логику.', { language: 'tsx', code: "import { useState } from 'react'\nfunction useCounter() {\n  const [count, setCount] = useState(0)\n  return { count, add: () => setCount(value => value + 1) }\n}\nfunction Button() { const state = useCounter(); return <button onClick={state.add}>{state.count}</button> }" }),
  analysisExercise('react-hook-conditional', 'Исправление условного эффекта', 'challenge', 'Компонент вызывает useEffect только когда enabled истинно. Объясните, почему это неправильно, и сохраните условное выполнение действия.', ['Хук вызывается всегда.', 'Условие влияет на действие, а не на порядок хуков.'], 'Оставьте useEffect на верхнем уровне, а условие проверьте внутри callback и передайте зависимость.', { language: 'tsx', code: "import { useEffect } from 'react'\nfunction Report({ enabled }: { enabled: boolean }) {\n  useEffect(() => { if (enabled) console.info('Активно') }, [enabled])\n  return null\n}" }),
]
