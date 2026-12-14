import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'effects-refs', status: 'ready', order: 4, title: 'Жизненный цикл, useEffect, cleanup и useRef',
  description: 'Синхронизируйте компонент с внешней средой и управляйте DOM после commit.',
  durationMinutes: 28, difficulty: 'basic', keywords: ['useEffect', 'cleanup', 'useRef', 'lifecycle', 'mount', 'unmount', 'dependencies', 'StrictMode', 'commit'],
  objectives: ['Разделять рендер, commit и внешнюю синхронизацию.', 'Задавать зависимости и симметричную очистку.', 'Использовать ref для DOM и значений без рендера.'],
  sections: [
    markupSection('tsx', 'phases', 'От расчёта интерфейса к DOM', 'Рендер вычисляет описание UI, commit применяет нужные изменения к DOM. Рендер должен оставаться чистым: React может снова вызвать его или отказаться от результата. Эффект предназначен для внешней синхронизации после commit. Если значение можно рассчитать из props и state, вычисляйте его в рендере. Если работа относится к конкретному клику, поместите её в обработчик.', [
      'Подпись без лишнего состояния', "function Price({ value }: { value: number }) {\n  const title = value + ' ₽'\n  return <output>{title}</output>\n}",
      'Подпись целиком определяется входом.', 'Не нужен эффект, который запоминал бы вторую копию значения.',
    ]),
    markupSection('tsx', 'effects', 'Подключение и отключение', 'useEffect вызывает setup и может получить функцию cleanup. При изменении зависимостей React очищает прежний эффект перед новой настройкой, а при размонтировании очищает последний. Указывайте реактивные значения, используемые внутри. В dev Strict Mode React может выполнить дополнительный цикл setup/cleanup для проверки симметрии. Это повод исправить очистку, а не обходить её.', [
      'Синхронизируем браузерное событие', "import { useEffect } from 'react'\nfunction Connection({ onOnline }: { onOnline: () => void }) {\n  useEffect(() => {\n    window.addEventListener('online', onOnline)\n    return () => window.removeEventListener('online', onOnline)\n  }, [onOnline])\n  return null\n}",
      'Подписываемся на внешнюю систему с текущим callback.', 'Очистка снимает именно тот слушатель, который был установлен.',
    ]),
    markupSection('tsx', 'refs', 'DOM-ссылка и значение между рендерами', 'useRef возвращает устойчивый объект с current. Изменение current не запрашивает рендер. DOM-ссылку React заполняет после commit. Обращайтесь к ней, например, в обработчике кнопки или эффекте. Если изменение значения должно отражаться в UI, используйте state.', [
      'Фокусируем поиск по кнопке', "import { useRef } from 'react'\nfunction Search() {\n  const input = useRef<HTMLInputElement>(null)\n  return <><input ref={input} aria-label=\"Поиск\" />\n    <button type=\"button\" onClick={() => input.current?.focus()}>Фокус</button></>\n}",
      'Ref сначала null, затем указывает на поле.', 'Обработчик вызывает DOM-метод после commit.',
    ]),
  ],
  mistakes: [{ title: 'Пропустить используемую зависимость', explanation: 'Эффект может продолжить работу со значением прежнего рендера. Сначала упростите эффект или укажите зависимость.' }, { title: 'Использовать ref для значения в интерфейсе', explanation: 'Изменение current само не обновляет UI. Для отображаемого состояния нужен state.' }],
  cheatSheet: ['Рендер вычисляет, commit применяет изменения.', 'Эффект связывает React с внешней средой.', 'Cleanup предшествует новой настройке и выполняется при размонтировании.', 'Ref меняется без повторного рендера.'],
  questions: [
    single('external', 'Для чего подходит useEffect?', ['Подписка на браузерное событие', 'Обычное сложение двух props', 'Дублирование значения другого state'], 0, 'Подписка — внешняя синхронизация.'),
    single('cleanup', 'Когда вызывается cleanup предыдущего эффекта при смене зависимостей?', ['До нового setup', 'Только после перезагрузки', 'До первого setup'], 0, 'Старый ресурс снимается перед новым.'),
    multiple('refs', 'Когда ref подходит?', ['Доступ к DOM', 'Хранение идентификатора таймера без UI', 'Каждое изменение должно сразу менять разметку'], [0, 1], 'Для интерфейса нужен рендер через state.'),
    single('commit', 'Какая фаза изменяет DOM?', ['Commit', 'Вычисление props при рендере', 'Импорт модуля'], 0, 'Commit применяет результат вычисления.'),
    single('deps', 'Чем опасно игнорировать зависимость?', ['Старым значением в замыкании', 'Всегда отсутствием JSX', 'Изменением порядка CSS'], 0, 'Эффект использует значения того рендера, где он создан.'),
  ],
  interview: [{ question: 'Когда выполняют побочные эффекты в React?', answer: 'В обработчиках по конкретному действию и в эффектах для внешней синхронизации. Не в чистом рендере.' }, { question: 'Чем useRef отличается от useState?', answer: 'Ref хранит изменяемую ссылку без запуска рендера, state запрашивает новый рендер при обновлении.' }],
  sources: [{ label: 'React · Render и commit', url: 'https://react.dev/learn/render-and-commit' }, { label: 'React · Жизненный цикл эффекта', url: 'https://react.dev/learn/lifecycle-of-reactive-effects' }, { label: 'React · useRef', url: 'https://react.dev/reference/react/useRef' }],
  related: [{ moduleId: 'react', lessonId: 'state-events' }, { moduleId: 'react', lessonId: 'context-hooks' }],
}
export const tasks = [
  analysisExercise('react-effect-title', 'Заголовок вкладки', 'beginner', 'Синхронизируйте document.title с заголовком урока. Назовите зависимость и объясните, почему работа выполняется вне рендера.', ['Есть зависимость от title.'], 'Заголовок документа — внешнее состояние браузера.', { language: 'tsx', code: "import { useEffect } from 'react'\nfunction Course({ title }: { title: string }) {\n  useEffect(() => { document.title = title }, [title])\n  return <h1>{title}</h1>\n}" }),
  analysisExercise('react-effect-unsubscribe', 'Подписка на изменение ширины', 'basic', 'Подключите resize и снимайте слушатель при размонтировании и замене обработчика.', ['При снятии используется та же ссылка.'], 'Возврат из эффекта закрывает каждую конкретную подписку.', { language: 'tsx', code: "import { useEffect } from 'react'\nfunction Track({ report }: { report: () => void }) {\n  useEffect(() => {\n    window.addEventListener('resize', report)\n    return () => window.removeEventListener('resize', report)\n  }, [report])\n  return null\n}" }),
  analysisExercise('react-effect-focus-reference', 'Фокус по явному действию', 'challenge', 'Добавьте поле «Поиск» и кнопку, которая переводит фокус в это поле. Вызывайте focus() при активации кнопки, сохраняя обычное поведение фокуса при рендере.', ['Поле имеет доступное имя.', 'Обработчик проверяет DOM-ссылку перед вызовом focus().'], 'Обработчик явно вызывает DOM-метод после commit.', { language: 'tsx', code: "import { useRef } from 'react'\nfunction Finder() {\n  const field = useRef<HTMLInputElement>(null)\n  return <><input ref={field} aria-label=\"Поиск\" /><button onClick={() => field.current?.focus()}>К поиску</button></>\n}" }),
]
