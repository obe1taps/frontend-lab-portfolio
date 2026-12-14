import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'state-events', status: 'ready', order: 3, title: 'События, useState и иммутабельные обновления',
  description: 'Обновляйте интерфейс по действиям пользователя и понимайте снимок состояния.',
  durationMinutes: 25, difficulty: 'basic', keywords: ['useState', 'state', 'состояние', 'events', 'snapshots', 'immutability', 'иммутабельность', 'setState', 'updater'],
  objectives: ['Передавать обработчик вместо вызова.', 'Выбирать функцию обновления при зависимости от прежнего состояния.', 'Обновлять массивы и объекты без мутации.'],
  sections: [
    markupSection('tsx', 'events', 'Обработчик сообщает о действии', 'В JSX onClick получает функцию. Передав `onClick={save}`, вы просите вызвать её позднее по действию. Вызов save() прямо в JSX исполняется во время рендера. useState возвращает пару текущего значения и функции обновления. Вызов обновления запрашивает следующий рендер, а текущий обработчик по-прежнему видит снимок своего рендера.', [
      'Кнопка со счётчиком', 'import { useState } from "react"\nfunction Counter() {\n  const [count, setCount] = useState(0)\n  return <button type="button" onClick={() => setCount(count + 1)}>Нажатий: {count}</button>\n}',
      'Стрелка создаёт отложенный обработчик.', 'При клике запрашивается новое состояние, и React рисует новое число.',
    ]),
    markupSection('tsx', 'queue', 'Обновление от предыдущего значения', 'React может группировать обновления. Если несколько раз поставить count + 1 из одного обработчика, все выражения читают один и тот же снимок count. Функция `setCount(previous => previous + 1)` получает актуальный результат очереди. Обновляющая функция должна быть чистой и не выполнять запросы или записи.', [
      'Два независимых увеличения', 'import { useState } from "react"\nfunction AddTwo() {\n  const [count, setCount] = useState(0)\n  function add() {\n    setCount(value => value + 1)\n    setCount(value => value + 1)\n  }\n  return <button type="button" onClick={add}>{count}</button>\n}',
      'Первое обновление получает прежнее число.', 'Второе получает результат первого в той же очереди, итог увеличивается на два.',
    ]),
    markupSection('tsx', 'immutable', 'Обновляем объекты и списки', 'Не меняйте объекты и массивы состояния на месте, иначе React может получить то же значение, а старые снимки окажутся изменены. Для списка подходят spread, map и filter, для вложенных объектов копируйте изменяемые уровни. Это также облегчает сравнение значений и передачу свойств дочерним компонентам.', [
      'Изменяем отмеченный пункт списка', "import { useState } from 'react'\ntype Item = { id: string; done: boolean }\nfunction Checklist() {\n  const [items, setItems] = useState<Item[]>([{ id: 'a', done: false }])\n  function toggle(id: string) {\n    setItems(old => old.map(item => item.id === id ? { ...item, done: !item.done } : item))\n  }\n  return <button type=\"button\" onClick={() => toggle('a')}>{items[0].done ? 'Готово' : 'Открыто'}</button>\n}",
      'map создаёт новый список. У нужной записи также создаётся новый объект.', 'Остальные записи можно вернуть неизменёнными.',
    ]),
  ],
  mistakes: [{ title: 'Вызвать обработчик при рендере', explanation: 'onClick={save()} исполняет функцию сразу. Передайте функцию или стрелку с аргументом.' }, { title: 'Мутировать объект состояния', explanation: 'Создайте новое значение вместо изменения экземпляра, использованного предыдущим рендером.' }],
  cheatSheet: ['Состояние — снимок конкретного рендера.', 'Обработчик передаётся функцией.', 'Функциональное обновление читает очередь.', 'Копируйте только меняющиеся части состояния.'],
  questions: [
    single('handler', 'Как отложить вызов save(id) до клика?', ['onClick={save(id)}', 'onClick={() => save(id)}', 'onClick={id}'], 1, 'Стрелка передаётся как функция и вызывает save позднее.'),
    single('queue', 'Как дважды прибавить к последнему состоянию в одном обработчике?', ['Два раза setCount(n => n + 1)', 'Изменить count напрямую', 'Два раза setCount(count + 1)'], 0, 'Два updater применяются последовательно к очереди.'),
    multiple('state', 'Какие операции подходят для обновления списка без мутации?', ['filter', 'map с копированием изменённого объекта', 'push в исходный массив'], [0, 1], 'filter и map создают новый массив.'),
    single('snapshot', 'Меняет ли setCount переменную count в уже выполняющемся обработчике?', ['Да сразу', 'Нет, обработчик видит старый снимок', 'Только в production'], 1, 'Будущий рендер создаст новый снимок.'),
    single('purity', 'Что не стоит делать внутри функции updater?', ['Запускать сетевой запрос', 'Возвращать новый массив', 'Увеличивать число в выражении'], 0, 'Updater должен чисто вычислять следующее значение.'),
  ],
  interview: [{ question: 'Почему несколько setCount(count + 1) не дают столько же приращений?', answer: 'Все выражения читают один снимок count. Для цепочки используют updater от предыдущего значения.' }, { question: 'Зачем копировать изменённый объект состояния?', answer: 'Так сохраняются предыдущие снимки, а React получает изменённую идентичность значения.' }],
  sources: [{ label: 'React · Состояние как снимок', url: 'https://react.dev/learn/state-as-a-snapshot' }, { label: 'React · Очередь обновлений', url: 'https://react.dev/learn/queueing-a-series-of-state-updates' }],
  related: [{ moduleId: 'react', lessonId: 'components' }, { moduleId: 'react', lessonId: 'controlled-forms' }],
}
export const tasks = [
  analysisExercise('react-state-toggle', 'Кнопка режима', 'beginner', 'Покажите кнопку, которая переключает начальный false на true и обратно. Подпись отражает режим.', ['Обновление от прежнего значения.', 'Обработчик не выполняется при рендере.'], 'Функциональное обновление читает текущую очередь состояний.', { language: 'tsx', code: "import { useState } from 'react'\nfunction Toggle() {\n  const [on, setOn] = useState(false)\n  return <button onClick={() => setOn(value => !value)}>{on ? 'Да' : 'Нет'}</button>\n}" }),
  analysisExercise('react-state-queue-three', 'Прибавить три', 'basic', 'Один клик должен трижды добавить единицу к счётчику, независимо от группировки рендеров. Покажите обработчик внутри компонента.', ['Каждый шаг читает результат предыдущего.'], 'Updater работает по очереди, а не по замкнутому снимку count.', { language: 'tsx', code: "import { useState } from 'react'\nfunction Counter() {\n  const [count, setCount] = useState(0)\n  function addThree() { for (let i = 0; i < 3; i++) setCount(value => value + 1) }\n  return <button onClick={addThree}>{count}</button>\n}" }),
  analysisExercise('react-state-remove-row', 'Удаление по идентификатору', 'challenge', 'Получите обработчик для удаления строки по id из состояния массива rows. Объясните, почему splice у прежнего массива опасен.', ['Исходный список не меняется.', 'Удаление зависит от актуального состояния.'], 'filter создаёт новый список, а updater получает последнюю версию.', { language: 'tsx', code: "import { useState } from 'react'\nfunction Rows() {\n  const [rows, setRows] = useState([{ id: 1 }, { id: 2 }])\n  const remove = (id: number) => setRows(old => old.filter(row => row.id !== id))\n  return <>{rows.map(row => <button key={row.id} onClick={() => remove(row.id)}>{row.id}</button>)}</>\n}" }),
]
