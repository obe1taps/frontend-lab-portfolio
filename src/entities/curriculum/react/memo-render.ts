import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'memo-render', status: 'ready', order: 6, title: 'Повторный рендеринг, reconciliation и мемоизация',
  description: 'Прослеживайте обновления React и оптимизируйте только измеримые проблемы.',
  durationMinutes: 27, difficulty: 'challenge', keywords: ['render', 'reconciliation', 're-render', 'memo', 'React.memo', 'useMemo', 'useCallback', 'Profiler', 'оптимизация'],
  objectives: ['Различать повторный рендер и обновление DOM.', 'Моделировать сохранение состояния по позиции, типу и key.', 'Выбирать memo, useMemo и useCallback только по необходимости.'],
  sections: [
    markupSection('tsx', 'identity', 'Сопоставление описаний интерфейса', 'Рендер повторно вычисляет элементы, commit меняет DOM только там, где требуется. При сопоставлении React учитывает тип и расположение элемента в родителе, а key явно задаёт его позиционную идентичность среди соседей. Если меняется тип или ключ, соответствующее локальное состояние сбрасывается. Правильный ключ позволяет явно сбрасывать форму при смене сущности.', [
      'Сброс черновика при смене темы', "import { useState } from 'react'\nfunction Form() {\n  const [value, setValue] = useState('')\n  return <input aria-label=\"Черновик\" value={value} onChange={e => setValue(e.currentTarget.value)} />\n}\nfunction Editor({ lessonId }: { lessonId: string }) { return <Form key={lessonId} /> }",
      'Пока lessonId прежний, Form сохраняет локальное состояние.', 'Смена ключа означает другую форму и новый пустой черновик.',
    ]),
    markupSection('tsx', 'values', 'Кэширование значения и функции', 'useMemo запоминает результат вычисления между рендерами при неизменных зависимостях. useCallback запоминает саму функцию, а не её результат. Это оптимизации, не способ исправить логику. Кэш может иметь накладные расходы и не является гарантией хранения навсегда. Сначала подтвердите проблему профилировщиком или измерением, особенно если расчёт дорогой.', [
      'Сортировка большого набора только при изменении данных', "import { useMemo } from 'react'\nfunction Rank({ values }: { values: number[] }) {\n  const sorted = useMemo(() => values.slice().sort((a, b) => a - b), [values])\n  return <output>{sorted.join(', ')}</output>\n}",
      'Сортировка повторяется, если изменится идентичность values.', 'Для короткого массива обычное вычисление часто проще и достаточно быстро.',
    ]),
    markupSection('tsx', 'memo', 'Пропуск рендера компонента', 'memo может пропустить рендер от родителя, если входные props не изменились при поверхностном сравнении. Собственное состояние или читаемый контекст всё равно могут вызвать рендер. Новый объект или функция на каждом рендере меняют ссылку. При подтверждённой пользе useCallback помогает передать стабильную функцию в memo-компонент. Сначала упрощайте форму props и локализуйте state.', [
      'Стабильная ссылка в измеренном сценарии', "import { memo, useCallback } from 'react'\nconst Save = memo(function Save({ run }: { run: () => void }) {\n  return <button onClick={run}>Сохранить</button>\n})\nfunction Editor({ id, onSave }: { id: string; onSave: (id: string) => void }) {\n  const save = useCallback(() => onSave(id), [id, onSave])\n  return <Save run={save} />\n}",
      'Callback сохраняет ссылку, пока неизменны id и onSave.', 'memo может пропустить работу при повторном рендере родителя с прежними props.',
    ]),
  ],
  mistakes: [{ title: 'Мемоизировать каждый компонент по умолчанию', explanation: 'Дополнительные ссылки и сравнения могут не дать пользы. Измерьте узкое место и начните с структуры состояния и props.' }, { title: 'Забыть зависимость ради стабильной ссылки', explanation: 'Callback может видеть устаревшие значения. Стабильность не должна ломать корректность.' }],
  cheatSheet: ['Рендер ≠ обновление каждого DOM-узла.', 'Тип, позиция и key определяют идентичность.', 'useMemo — значение, useCallback — функция, memo — компонент.', 'Оптимизируйте наблюдаемую проблему.'],
  questions: [
    single('cache', 'Что кэширует useCallback?', ['Ссылку на функцию', 'Результат каждого вызова функции', 'Готовый DOM-узел'], 0, 'Хук сохраняет идентичность функции между подходящими рендерами.'),
    single('change', 'Что происходит при смене key у той же формы?', ['React может пересоздать форму с начальным состоянием', 'React делает state глобальным', 'Ничего ни при каких условиях'], 0, 'Новый ключ обозначает новую идентичность.'),
    multiple('memo-render', 'Что может вызвать рендер даже у memo-компонента?', ['Изменение его состояния', 'Изменение читаемого контекста', 'Любой неизменившийся примитивный prop сам по себе'], [0, 1], 'memo не блокирует собственное состояние и контекст.'),
    single('when', 'С чего начать, если предполагается проблема производительности?', ['С наблюдения и измерения', 'С обёртки всех элементов в memo', 'С удаления зависимостей'], 0, 'Профиль показывает, где оптимизация может иметь эффект.'),
    single('dom', 'Означает ли повторный рендер обновление всего DOM?', ['Нет, React применяет только необходимые изменения', 'Да, всегда', 'Только при использовании TSX'], 0, 'Вычисление и применение — отдельные фазы.'),
  ],
  interview: [{ question: 'Чем useMemo отличается от useCallback?', answer: 'useMemo кэширует вычисленное значение, useCallback — функцию как значение.' }, { question: 'Когда React.memo не поможет?', answer: 'При постоянно новых props, дешёвом рендере, изменении собственного состояния или контекста. Нужно измерить эффект.' }],
  sources: [{ label: 'React · Сохранение и сброс состояния', url: 'https://react.dev/learn/preserving-and-resetting-state' }, { label: 'React · memo', url: 'https://react.dev/reference/react/memo' }, { label: 'React · useMemo', url: 'https://react.dev/reference/react/useMemo' }],
  related: [{ moduleId: 'react', lessonId: 'conditional-lists' }, { moduleId: 'react', lessonId: 'effects-refs' }],
}
export const tasks = [
  analysisExercise('react-memo-render-vs-dom', 'Повторный рендер счётчика', 'beginner', 'Родитель изменил счётчик. Объясните, почему вызов дочернего компонента не обязательно означает изменение всех его DOM-узлов.', ['Различены рендер и commit.'], 'Повторный вызов вычисляет описание UI. На commit React применяет только необходимые изменения.'),
  analysisExercise('react-memo-key-reset', 'Сброс формы другого проекта', 'basic', 'Форма контакта хранит имя локально. При смене projectId нужно начать с пустого значения. Покажите, где задать явную идентичность.', ['Ключ связан со смыслом проекта.', 'Объяснён сброс состояния.'], 'Новый ключ заставляет React считать форму другим экземпляром.', { language: 'tsx', code: "import { useState } from 'react'\nfunction Form() {\n  const [name, setName] = useState('')\n  return <input aria-label=\"Имя\" value={name} onChange={event => setName(event.currentTarget.value)} />\n}\nfunction Project({ projectId }: { projectId: string }) { return <Form key={projectId} /> }" }),
  analysisExercise('react-memo-unneeded', 'Оценка предложенной мемоизации', 'challenge', 'Коллега предлагает useMemo для строки fullName = first + last. Какие измерения или обстоятельства оправдают оптимизацию и что проверить сначала?', ['Нет требования мемоизировать каждое вычисление.'], 'Склейка короткой строки дешева, сравнение зависимостей тоже имеет цену. Измерьте заметную задержку и проверьте, можно ли уменьшить область обновления, прежде чем добавлять кэш.'),
]
