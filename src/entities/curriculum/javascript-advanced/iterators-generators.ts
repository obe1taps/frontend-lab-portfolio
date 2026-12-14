import { advancedRef, basicRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { exercise, multiple, output, section, single } from '../material'

export const iteratorsGenerators: JavaScriptTopic = {
  lesson: {
    id: 'iterators-generators', status: 'ready', title: 'Итераторы, генераторы и порционное чтение',
    description: 'Различайте последовательность и её курсор, получайте значения по запросу и завершайте обход.',
    difficulty: 'challenge', durationMinutes: 33, keywords: ['итератор', 'генератор', 'yield', 'Symbol.iterator', 'порции'],
    prerequisites: [basicRef('loops'), basicRef('arrays'), advancedRef('set-map')], related: [advancedRef('closures-in-state')],
    objectives: ['Прочитать контракт next().', 'Создать ленивый генератор.', 'Объяснить, когда нужен новый обход.'],
    sections: [
      section('protocol', 'Последовательность и курсор', 'Итерируемый объект предоставляет метод Symbol.iterator. Этот метод даёт итератор с next(), возвращающим объект с value и флагом done. На массиве каждый вызов Symbol.iterator создаёт курсор с собственной позицией. for...of использует этот протокол, поэтому работает и с Set, и с генераторами.',
        ['Читаем две позиции вручную', "const titles = ['Вводная', 'Практика']\nconst cursor = titles[Symbol.iterator]()\nconsole.log(cursor.next().value) // Вводная\nconsole.log(cursor.next().value) // Практика\nconsole.log(cursor.next().done) // true", 'Каждый вызов продвигает курсор.', 'После исчерпания последовательности done принимает true.']),
      section('generator', 'Генератор выполняется до следующего yield', 'Вызов функции function* возвращает генератор и ещё не выполняет её тело. next запускает или возобновляет выполнение. yield передаёт очередное значение и приостанавливает функцию. Можно обработать первые записи большого каталога, не создавая массив всех результатов.',
        ['Выдаём номера страниц по одному', 'function* pages(total) {\n  for (let page = 1; page <= total; page++) yield page\n}\nconst cursor = pages(3)\nconsole.log(cursor.next().value) // 1\nconsole.log(cursor.next().value) // 2', 'До первого next не начат цикл.', 'Положение цикла живёт в генераторе, а не во внешнем массиве.']),
      section('consumption', 'Повторный обход и ранний выход', 'Генератор одновременно итератор и итерируемое значение. Он возвращает себя из Symbol.iterator, поэтому следующий обход продолжает исходный курсор. Для независимого второго обхода вызовите функцию-генератор снова. Ранний выход из for...of вызывает return итератора, если тот его предоставляет. У генератора таким способом можно выполнить finally.',
        ['Останавливаем чтение после первой строки', 'let released = false\nfunction* rows() {\n  try { yield 1; yield 2 } finally { released = true }\n}\nfor (const row of rows()) {\n  if (row === 1) break\n}\nconsole.log(released) // true', 'break завершает проход.', 'Закрытие генератора выполняет finally. При ручных next закрытие нужно инициировать отдельно, если ресурс требует этого.']),
    ],
    mistakes: [{ title: 'Повторно обходить исчерпанный генератор', explanation: 'Создайте новый курсор вызовом функции-генератора.' }, { title: 'Материализовать всё при требовании ленивости', explanation: 'Spread и Array.from обходят все доступные элементы. Остановите обход на нужной границе.' }],
    cheatSheet: ['Symbol.iterator возвращает курсор.', 'next отдаёт пару value и done.', 'yield сохраняет позицию и позволяет остановиться раньше.'],
    questions: [
      output('next-page', 'Какую страницу отдаст второй next?', 'function* pages() { yield 1; yield 4 }\nconst list = pages()\nlist.next()\nconsole.log(list.next().value)', ['1', '4', 'undefined', '2'], 1, 'Первый next потребил 1, второй продолжил до следующего yield.'),
      output('done-cursor', 'Исчерпан ли курсор после одного значения и ещё одного вызова?', 'const cursor = [8][Symbol.iterator]()\ncursor.next()\nconsole.log(cursor.next().done)', ['false', 'undefined', 'true', '8'], 2, 'Курсор завершает обход после единственной позиции.'),
      multiple('iteration-consumers', 'Какие операции используют итерируемый протокол?', ['for...of', 'Spread в массиве', 'Чтение Object.keys', 'Проверка typeof'], [0, 1], 'Обе операции получают курсор от Symbol.iterator.'),
      single('take-first', 'Как взять первые три элемента, не обходя всю последовательность?', ['Сначала собрать все через spread', 'Остановить цикл после нужного количества', 'Прочитать size у любого генератора', 'Вызвать Object.keys'], 1, 'Ранний выход оставляет остальные элементы невычисленными.'),
      single('repeat-stream', 'Как начать независимый обход генератора с начала?', ['Вызвать ту же функцию-генератор снова', 'Вызвать next дважды после done', 'Поменять done на false', 'Повторно вызвать Symbol.iterator у старого генератора'], 0, 'Нужен новый экземпляр с новой позицией.'),
    ],
    interview: [
      open('Почему два вызова for...of с одним генератором могут вернуть разные данные?', 'Генератор — курсор с внутренней позицией. Проход может исчерпать либо закрыть его, новый курсор создаётся при вызове функции-генератора.', ['Сравните с двумя обходами одного массива.'], 'Повторно обходить исчерпанный генератор'),
      open('Как получить несколько первых строк из дорогого вычисления и не создавать весь массив?', 'Выдавайте по одному значению через итератор. Остановите потребителя при нужном количестве и убедитесь, что ресурс очищается, если обход завершён досрочно.', ['Назовите, какая операция преждевременно потребит всю последовательность.'], 'Материализовать всё при требовании ленивости'),
    ],
    sources: [{ label: 'MDN · Iterators and generators', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators' }],
  },
  tasks: [
    exercise('iterator-catalog-preview', 'Первые позиции предпросмотра', 'beginner', 'Верните в result первые limit элементов rows в исходном порядке. limit — неотрицательное целое; если записей меньше, верните все. Во время обхода остановитесь на лимите.',
      ['При limit = 0 результат пуст.', 'Результат — новый массив.'],
      [fixture({ rows: ['A', 'B', 'C'], limit: 2 }, ['A', 'B']), fixture({ rows: [0], limit: 0 }, []), fixture({ rows: [], limit: 3 }, []), fixture({ rows: [false, 0], limit: 5 }, [false, 0])],
      'const result = []\nconst cursor = rows[Symbol.iterator]()\nwhile (result.length < limit) {\n  const next = cursor.next()\n  if (next.done) break\n  result.push(next.value)\n}', 'Проверяются и лимит, и конец курсора.', { preserveInputs: true, freshResult: 'shallow' }),
    exercise('iterator-page-offsets', 'Смещения для порций каталога', 'basic', 'Для count товаров и положительного целого size верните в result список начальных смещений порций, от 0 до первого смещения, которое не меньше count. Граница count не включается.',
      ['При пустом каталоге список пуст.', 'Последняя неполная порция учитывается.'],
      [fixture({ count: 21, size: 10 }, [0, 10, 20]), fixture({ count: 20, size: 10 }, [0, 10]), fixture({ count: 0, size: 20 }, []), fixture({ count: 2, size: 5 }, [0])],
      'function* offsets() {\n  for (let position = 0; position < count; position += size) yield position\n}\nconst result = [...offsets()]', 'Генератор выдаёт ровно по одному смещению для существующей порции.'),
    exercise('iterator-paired-streams', 'Параллельное чтение двух колонок', 'challenge', 'Объедините массивы left и right в массив пар [левое, правое] по позициям. Остановитесь, когда закончится одна колонка. Запишите массив в result и не меняйте входы.',
      ['Не дополняйте неполные пары.', 'Нулевые и ложные элементы не считаются концом.'],
      [fixture({ left: ['A', 'B'], right: [3] }, [['A', 3]]), fixture({ left: [], right: [2] }, []), fixture({ left: [false, 0], right: [0, false, 1] }, [[false, 0], [0, false]]), fixture({ left: ['a'], right: [] }, [])],
      'function* zip() {\n  const a = left[Symbol.iterator](), b = right[Symbol.iterator]()\n  while (true) {\n    const one = a.next(), two = b.next()\n    if (one.done || two.done) return\n    yield [one.value, two.value]\n  }\n}\nconst result = [...zip()]', 'Граница определяется флагом done, а не значением элемента.', { preserveInputs: true }),
  ],
}
