import { basicRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { exercise, multiple, output, section, single } from '../material'

export const arrayInclusion: JavaScriptTopic = {
  lesson: {
    id: 'array-inclusion', status: 'ready', title: 'Включение в массив и строгий поиск',
    description: 'Выбирайте между точным включением, поиском по правилу и поиском позиции.',
    difficulty: 'basic', durationMinutes: 21, keywords: ['includes', 'indexOf', 'поиск', 'samevaluezero', 'идентификатор'],
    prerequisites: [basicRef('array-methods'), basicRef('find'), basicRef('some-every')], related: [basicRef('strings')],
    objectives: ['Проверять вхождение готового идентификатора.', 'Искать объект по полю.', 'Согласовывать правила нормализации текста.'],
    sections: [
      section('exact', 'Точное значение или правило', 'includes возвращает boolean. Он подходит, когда уже известен элемент массива. Сравнение SameValueZero различает число и строку, считает 0 и -0 равными и находит NaN. Если нужны поля записи или составное условие, передайте предикат в some. Для самого объекта пригодится find.',
        ['Проверяем список разрешённых статусов', "const statuses = ['ready', 'sent']\nconst status = 'sent'\nconsole.log(statuses.includes(status)) // true", 'Нужен факт присутствия, поэтому не вычисляем индекс.', 'Новый статус и список здесь одного типа, сравнение не требует преобразования.']),
      section('identity', 'Объекты сравниваются по ссылке', 'Два объекта с одинаковыми полями остаются отдельными объектами. includes найдёт именно ту ссылку, которую положили в массив. Например, для проверки закладки надёжнее использовать стабильный id и искать через some, чем повторно создавать объект.',
        ['Проверяем закладку по идентификатору', 'const saved = [{ id: 8 }]\nconst article = { id: 8 }\nconsole.log(saved.some(entry => entry.id === article.id)) // true', 'Сравниваем значения id каждой записи.', 'includes(article) дал бы false, потому что article создан отдельно.']),
      section('normalize', 'Нормализация зависит от контракта', 'Для поиска по введённым меткам обычно убирают крайние пробелы и сравнивают в одном регистре. Для технических ключей такая смена регистра может быть ошибкой. includes у строки ищет подстроку, а у массива — отдельный элемент. indexOf возвращает индекс или -1, поэтому его нельзя трактовать как boolean.',
        ['Ищем введённую метку в списке', "const tags = ['api', 'css']\nconst query = ' CSS '\nconst key = query.trim().toLowerCase()\nconsole.log(tags.includes(key)) // true", 'Нормализуем ввод под формат хранящихся меток.', 'Передаём целую метку. Частичное совпадение в массиве не учитывается.']),
    ],
    mistakes: [{ title: 'Искать новый объект через includes', explanation: 'Передавайте исходную ссылку либо сравнивайте стабильный идентификатор.' }, { title: 'Проверять indexOf как boolean', explanation: 'Нулевой индекс ложный, а -1 истинный. Сравнивайте индекс с -1 или применяйте includes.' }],
    cheatSheet: ['includes даёт факт точного вхождения.', 'some проверяет условие, find возвращает найденное значение.', 'indexOf сравнивайте с -1.'],
    questions: [
      output('strict-tag', 'Найдётся ли строковый идентификатор в числовом списке?', "console.log([1, 2].includes('2'))", ['true', 'false', '2', 'undefined'], 1, 'Строка не преобразуется в число.'),
      single('by-field', 'Как проверить наличие новой карточки по её id?', ['options.includes(card)', 'options.some(item => item.id === card.id)', 'Boolean(options.indexOf(card))', 'options.length > 0'], 1, 'Предикат проверяет нужное поле независимо от ссылки.'),
      multiple('when-inclusion', 'Где includes решает задачу без дополнительного поиска?', ['Разрешён ли известный статус', 'Найти запись по цене и имени', 'Входит ли число 3 в список чисел', 'Получить индекс последнего совпадения'], [0, 2], 'В этих случаях требуется только факт наличия готового элемента.'),
      output('nan-inclusion', 'Каков результат проверки NaN?', 'console.log([NaN].includes(NaN))', ['false', 'undefined', 'true', 'NaN'], 2, 'SameValueZero считает NaN совпадающим с NaN.'),
      single('negative-index', 'Как отличить отсутствие элемента от совпадения в начале, используя indexOf?', ['Проверить index > 0', 'Проверить index !== -1', 'Привести index к Boolean', 'Проверить index < 1'], 1, 'Совпадение может иметь индекс 0, отсутствие обозначается -1.'),
    ],
    interview: [
      open('Почему includes не находит заново созданную запись с тем же id и чем заменить поиск?', 'Сравнение объектов проверяет идентичность ссылки. Если правило совпадения задаётся id, передайте проверку поля в some или find.', ['Уточните, нужен ли boolean или сама запись.'], 'Искать новый объект через includes'),
      open('Какой крайний случай пропускает условие if (items.indexOf(value))?', 'Совпадение на позиции 0 будет ложным. Отсутствие с результатом -1 при таком приведении, наоборот, истинно.', ['Предложите исправление, сохраняющее нужный тип результата.'], 'Проверять indexOf как boolean'),
    ],
    sources: [{ label: 'MDN · Array.prototype.includes()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes' }],
  },
  tasks: [
    exercise('inclusion-published-status', 'Фильтр доступного статуса', 'beginner', 'Верните в result, входит ли status в allowed. Идентификаторы сравниваются без преобразования типов и регистра.',
      ['Флаг — boolean.', 'Пустой список ничего не разрешает.'],
      [fixture({ allowed: ['sent', 'ready'], status: 'sent' }, true), fixture({ allowed: [], status: 'sent' }, false), fixture({ allowed: [2], status: '2' }, false), fixture({ allowed: ['ready'], status: 'Ready' }, false)],
      'const result = allowed.includes(status)', 'Точное вхождение даёт готовый флаг без подсчёта индекса.'),
    exercise('inclusion-editable-label', 'Проверка пользовательской метки', 'basic', 'Нормализуйте строку typed по краям и по регистру. Верните в result, есть ли вся нормализованная строка в keys. keys уже нормализован. Пустая строка всегда отклоняется.',
      ['Пробелы внутри метки сохраняются.', 'Подстрока не считается совпадением.'],
      [fixture({ typed: ' CSS ', keys: ['css', 'js'] }, true), fixture({ typed: 'cs', keys: ['css'] }, false), fixture({ typed: ' ', keys: [''] }, false), fixture({ typed: 'Web API', keys: ['web api'] }, true)],
      "const label = typed.trim().toLowerCase()\nconst result = label !== '' && keys.includes(label)", 'Проверка пустоты выполняется отдельно, после чего сравниваются целые метки.'),
    exercise('inclusion-unselected-products', 'Товары вне списка выбора', 'challenge', 'Получите новый массив идентификаторов строк из products, которых нет в selected. products — массив записей с полем id, selected — массив значений id. Сохраните порядок и повторы оставшихся товаров. Сохраните входы и запишите массив в result.',
      ['Метод сравнения id не приводит типы.', 'Даже пустой результат — отдельный массив.'],
      [fixture({ products: [{ id: 1 }, { id: 2 }, { id: 1 }], selected: [2] }, [1, 1]), fixture({ products: [{ id: '1' }], selected: [1] }, ['1']), fixture({ products: [], selected: [1] }, []), fixture({ products: [{ id: 0 }], selected: [0] }, [])],
      'const result = []\nfor (const product of products) {\n  if (!selected.includes(product.id)) result.push(product.id)\n}', 'Обход сохраняет порядок. Отбор использует только id и не изменяет товар.', { preserveInputs: true, freshResult: 'shallow' }),
  ],
}
