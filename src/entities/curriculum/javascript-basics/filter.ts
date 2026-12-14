import type { ReadyLesson } from '../model'
import { exercise, section } from '../material'
import { exercises, jsBasicsId, multiple, output, single } from './helpers'

export const lesson: ReadyLesson = {
  id: 'filter', order: 14, status: 'ready', title: 'Метод filter',
  description: 'Отбирайте элементы по правилу и сохраняйте правильные граничные значения.',
  durationMinutes: 21, difficulty: 'basic', keywords: ['массив', 'array', 'filter', 'фильтрация', 'предикат', 'predicate'],
  objectives: ['Составлять проверку для отбора.', 'Различать отбор и преобразование.', 'Понимать, почему filter(Boolean) иногда теряет нужные значения.'],
  sections: [
    section('selection', 'Предикат и выходной набор', '`items.filter(predicate)` создаёт новый массив из тех исходных элементов, для которых callback вернул истинное значение. Предикат отвечает, оставлять ли элемент, поэтому его результат не подставляется вместо самого элемента. Сохраняется порядок оставшихся элементов. Если ни один не подходит, возвращается пустой массив.', [
      'Показываем доступные остатки', "const stocks = [0, 4, 2, 0]\nconst positive = stocks.filter(stock => stock > 0)\nconsole.log(positive.join(',')) // 4,2",
      'Значения 0 не проходят проверку.', 'В новый список попадают 4 и 2 в исходном порядке.',
    ]),
    section('bounds', 'Явные правила для диапазона и отсутствия', 'Границы лучше писать по смыслу: `price >= min && price <= max` включает обе. Не используйте истинность как проверку на присутствие, если разрешены 0, false или пустой текст. Для правил интерфейса полезны отдельные проверки отсутствия и допустимости.', [
      'Сохраняем подтверждённый ноль', "const values = [0, null, 5, undefined]\nconst measured = values.filter(value => value !== null && value !== undefined)\nconsole.log(measured.join(',')) // 0,5",
      'Проверка удаляет только null и undefined.', 'Ноль остаётся измеренным значением.',
    ]),
    section('pipeline', 'Отбор перед подготовкой данных для экрана', 'filter удобно соединять с map. Сначала оставьте значения, которые нужно показать. Затем сформируйте подписи только для них. Такое разделение делает правила поиска и отображения независимыми. `filter(Boolean)` подходит лишь тогда, когда из набора намеренно удаляются все ложные значения.', [
      'Собираем подписи для коротких поисковых результатов', "const names = ['Чай', 'Кофе', 'Чайник']\nconst labels = names.filter(name => name.startsWith('Чай')).map(name => '★ ' + name)\nconsole.log(labels.join(' / ')) // ★ Чай / ★ Чайник",
      'filter пропускает две строки, начинающиеся с нужного текста.', 'map добавляет знак к каждому оставшемуся имени.',
    ]),
  ],
  mistakes: [{ title: 'Возвращать преобразованный элемент', explanation: 'filter использует возвращённое значение как условие. Для новых значений примените map.' }, { title: 'Забывать return в блоке', explanation: 'Обычное завершение даёт undefined. Предикат сочтётся ложным и элемент будет отброшен.' }],
  cheatSheet: ['filter возвращает подмножество исходных значений.', 'Порядок сохраняется, длина может уменьшиться до нуля.', 'Предикат лучше возвращает явный boolean.', 'Проверьте граничные значения и пустой ввод.'],
  questions: [
    output('positives', 'Какие значения останутся?', "console.log([-1, 0, 2].filter(number => number >= 0).join(','))", ['2', '0,2', '-1,0,2'], 1, 'Равенство нулю включено.'),
    output('bool', 'Что останется после фильтрации?', "console.log([0, false, 2].filter(Boolean).join(','))", ['0,2', '2', 'false,2'], 1, '0 и false ложны, а 2 истинно.'),
    multiple('properties', 'Что верно для filter?', ['Создаёт внешний массив', 'Сохраняет порядок прошедших', 'Подменяет элементы результатом callback'], [0, 1], 'Результат предиката определяет, оставлять ли исходное значение.'),
    single('empty', 'Что возвращается, когда предикат ложен для всех?', ['undefined', 'null', 'Пустой массив'], 2, 'Отбор может не найти ни одного элемента, тип результата остаётся массивом.'),
    single('truthy', 'Что гарантирует сохранение нуля при отборе известных показаний?', ['filter(Boolean)', 'Явное исключение null и undefined', 'Условие value > 0'], 1, 'Ноль отличается от обоих отсутствующих значений.'),
  ],
  interview: [{ question: 'Чем filter отличается от map?', answer: 'filter оставляет исходные элементы по условию. map заменяет каждое посещённое значение результатом callback.' }, { question: 'Почему filter(Boolean) подходит не всегда?', answer: 'Он удаляет все ложные значения, в том числе 0, false и пустую строку, которые могут быть значимыми.' }],
  sources: [{ label: 'MDN · Array.filter', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter' }],
  related: [{ moduleId: jsBasicsId, lessonId: 'map' }, { moduleId: jsBasicsId, lessonId: 'some-every' }],
}

export const tasks = exercises(lesson.id, [
  exercise('filter-budget', 'Цены в заданном бюджете', 'beginner', 'Оставьте цены из prices от min до max включительно. Порядок менять не нужно.', ['Границы включены.', 'Неподходящие значения исключаются.'], [
    { inputs: { prices: [50, 100, 0, 75], min: 50, max: 75 }, expected: [50, 75] }, { inputs: { prices: [], min: 0, max: 5 }, expected: [] },
  ], 'const result = prices.filter(price => price >= min && price <= max)', 'Оба ограничения должны выполняться для одной цены.'),
  exercise('filter-substring', 'Поиск по списку городов', 'basic', 'Оставьте названия cities, содержащие fragment без учёта регистра. Пустой фрагмент означает отсутствие фильтра.', ['Возвращаются исходные названия.', 'Порядок сохраняется.'], [
    { inputs: { cities: ['Тула', 'Тюмень', 'Туапсе'], fragment: 'ТУ' }, expected: ['Тула', 'Туапсе'] }, { inputs: { cities: ['Омск'], fragment: '' }, expected: ['Омск'] },
  ], 'const query = fragment.toLowerCase()\nconst result = cities.filter(city => city.toLowerCase().includes(query))', 'Нормализация используется для поиска, но отбор сохраняет исходные строки.'),
  exercise('filter-known-survey', 'Заполненные ответы анкеты', 'challenge', 'Из answers исключите только null и undefined. Значения false, 0 и пустая строка являются ответами.', ['Все известные значения сохраняют тип.'], [
    { inputs: { answers: [null, false, 0, '', undefined] }, expected: [false, 0, ''] }, { inputs: { answers: [null, undefined] }, expected: [] },
    { inputs: { answers: [NaN, -1, null, '', undefined] }, expected: [NaN, -1, ''] },
  ], 'const result = answers.filter(answer => answer !== null && answer !== undefined)', 'Явные сравнения отсекают отсутствие и сохраняют ложные пользовательские ответы.'),
])
