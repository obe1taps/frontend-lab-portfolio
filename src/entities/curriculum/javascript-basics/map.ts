import type { ReadyLesson } from '../model'
import { exercise, section } from '../material'
import { exercises, jsBasicsId, multiple, output, single } from './helpers'

export const lesson: ReadyLesson = {
  id: 'map', order: 13, status: 'ready', title: 'Метод map',
  description: 'Преобразуйте элементы один к одному и используйте flatMap, когда выходов несколько.',
  durationMinutes: 23, difficulty: 'basic', keywords: ['массив', 'array', 'map', 'flat', 'flatMap', 'преобразование', 'карточки'],
  objectives: ['Получать новый список из исходных элементов.', 'Использовать аргументы callback по назначению.', 'Различать map, flat и flatMap.'],
  sections: [
    section('transform', 'Один выход на один элемент', '`items.map(callback)` возвращает новый массив. Для каждой существующей позиции callback возвращает значение, которое попадёт на ту же позицию в результате. Для плотных массивов длина сохраняется. Такой переход полезен, чтобы отобразить список цен или извлечь имена из карточек.', [
      'Переводим минуты в секунды', 'const durations = [1, 3, 10]\nconst seconds = durations.map(minutes => minutes * 60)\nconsole.log(seconds.join(",")) // 60,180,600',
      'Функция получает 1, 3 и 10 по очереди.', 'Результаты занимают исходные позиции. durations остаётся прежним.',
    ]),
    section('arguments', 'Элемент, индекс, исходный массив', 'map передаёт `(value, index, array)`. Индекс начинается с нуля. Если передаёте готовую функцию, проверьте, как она трактует дополнительные параметры. У parseInt второй аргумент — основание системы счисления, а индекс массива для этого не подходит. Обёртка `text => Number(text)` явно передаёт только нужное значение.', [
      'Добавляем номера к подписям', "const tabs = ['Каталог', 'Корзина']\nconst labels = tabs.map((name, index) => (index + 1) + '. ' + name)\nconsole.log(labels.join(' / ')) // 1. Каталог / 2. Корзина",
      'Индекс первого элемента равен 0, поэтому отображаем index + 1.', 'join превращает результат в строку для демонстрации.',
    ]),
    section('flatten', 'Когда одному входу соответствует несколько выходов', '`flat()` распрямляет вложенность массива на один уровень по умолчанию. `flatMap(callback)` преобразует элементы, затем раскрывает массивы-результаты на один уровень. Если callback вернул пустой массив, элементов для этой позиции не будет. Если вернул [a, b], в результате появятся оба.', [
      'Собираем теги из нескольких строк', "const lines = ['html,css', 'react']\nconst tags = lines.flatMap(line => line.split(','))\nconsole.log(tags.join(' / ')) // html / css / react",
      'split создаёт список для каждой строки.', 'flatMap снимает один уровень вложенности и объединяет метки.',
    ]),
  ],
  mistakes: [{ title: 'Забыть return в блочной стрелке', explanation: 'У map появятся явные значения undefined там, где callback завершился без return.' }, { title: 'Пытаться убрать элементы через map', explanation: 'Возврат null или undefined оставляет позицию. Для отбора используется filter либо flatMap с пустым массивом.' }],
  cheatSheet: ['map создаёт новый список той же длины.', 'Возвращённое callback значение формирует элемент результата.', 'flat раскрывает уровень вложенности.', 'flatMap выполняет преобразование и затем flat(1).'],
  questions: [
    output('values', 'Что даст преобразование?', "console.log([2, 4].map(value => value + 1).join(','))", ['2,4', '3,5', '4,6'], 1, 'К каждому значению прибавляется 1.'),
    single('length', 'Какая длина будет у [1, 2, 3].map(() => null)?', ['0', '1', '3'], 2, 'null является значением на каждой позиции.'),
    multiple('signature', 'Что передаётся callback map?', ['Значение', 'Индекс', 'Исходный массив', 'Новый массив'], [0, 1, 2], 'Callback получает исходные данные и информацию о текущей позиции.'),
    output('flat-depth', 'Что напечатает код?', "console.log([[1], [2, 3]].flat().join('-'))", ['1-2,3', '1-2-3', '1,2,3'], 1, 'Плоский массив из трёх чисел объединяется через дефис.'),
    single('missing-return', 'Что положит map на существующую позицию, если callback ничего не вернул?', ['undefined', 'Исходный элемент', 'Никакой позиции'], 0, 'Обычная функция без возвращённого значения даёт undefined.'),
  ],
  interview: [{ question: 'Изменяет ли map исходный массив?', answer: 'Сам метод строит новый массив. Callback может явно мутировать элементы или исходный массив, если ему это позволить.' }, { question: 'Зачем оборачивать parseInt в callback при map?', answer: 'map передаёт индекс вторым аргументом, а parseInt использует его как основание. Обёртка задаёт нужные аргументы явно.' }],
  sources: [{ label: 'MDN · Array.map', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map' }, { label: 'MDN · Array.flatMap', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flatMap' }],
  related: [{ moduleId: jsBasicsId, lessonId: 'callbacks' }, { moduleId: jsBasicsId, lessonId: 'filter' }],
}

export const tasks = exercises(lesson.id, [
  exercise('map-seconds', 'Длительность в секундах', 'beginner', 'Для каждой длительности из minutes получите количество секунд. Исходный список не меняйте.', ['Один результат на один вход.'], [
    { inputs: { minutes: [0, 1.5, 2] }, expected: [0, 90, 120] }, { inputs: { minutes: [] }, expected: [] },
  ], 'const result = minutes.map(value => value * 60)', 'Каждый элемент независимо переводится из минут в секунды.', { preserveInputs: true }),
  exercise('map-row-labels', 'Нумерация списка', 'basic', 'Создайте массив подписей «1. ...», «2. ...» из names. Пустые имена тоже получают номер.', ['Каждая позиция сохраняется.'], [
    { inputs: { names: ['Суп', ''] }, expected: ['1. Суп', '2. '] }, { inputs: { names: [] }, expected: [] },
  ], "const result = names.map((name, index) => (index + 1) + '. ' + name)", 'Индекс преобразуется в привычный номер с единицы.'),
  exercise('flatmap-time-slots', 'Общий список времён', 'challenge', 'Каждый элемент days — массив доступных времён для дня. Верните один плоский список времён в исходном порядке, добавив к каждому значение « UTC».', ['Пустые дни не дают лишних строк.', 'Времена не сортируются.'], [
    { inputs: { days: [['09:00'], [], ['11:00', '10:00']] }, expected: ['09:00 UTC', '11:00 UTC', '10:00 UTC'] }, { inputs: { days: [] }, expected: [] },
  ], "const result = days.flatMap(day => day.map(time => time + ' UTC'))", 'Внутренний map строит подписи дня. flatMap объединяет полученные списки.'),
])
