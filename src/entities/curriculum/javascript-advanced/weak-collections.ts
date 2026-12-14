import { advancedRef, basicRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { exercise, multiple, output, section, single } from '../material'

export const weakCollections: JavaScriptTopic = {
  lesson: {
    id: 'weak-collections', status: 'ready', title: 'WeakMap, WeakSet и время жизни объектов',
    description: 'Храните метаданные по ссылке на объект и не привязывайте логику к сборке мусора.',
    difficulty: 'challenge', durationMinutes: 27, keywords: ['WeakMap', 'WeakSet', 'ключ', 'слабая ссылка', 'память'],
    prerequisites: [advancedRef('set-map'), advancedRef('copy-and-access')], related: [basicRef('array-inclusion'), advancedRef('listener-lifecycle')],
    objectives: ['Привязать метаданные к существующему объекту.', 'Различать слабый и перечисляемый реестры.', 'Объяснить, почему нельзя наблюдать момент очистки.'],
    sections: [
      section('metadata', 'Данные рядом с объектом', 'WeakMap удобен, когда сторонний код владеет объектом, а вам нужен внутренний статус. Он использует идентичность ключа и не удерживает объект одним лишь наличием записи. Основной сценарий — объекты. Современная спецификация допускает и незарегистрированные символы, но не строки, числовые id или Symbol.for.',
        ['Привязываем номер версии к карточке', 'const card = { id: 8 }\nconst revisions = new WeakMap()\nrevisions.set(card, 2)\nconsole.log(revisions.get(card)) // 2\nconsole.log(revisions.has({ id: 8 })) // false', 'Сами поля card не меняются.', 'Новый литерал имеет другой адрес идентичности.']),
      section('membership', 'Храним отдельный признак', 'WeakSet хранит принадлежность объекта набору без дополнительного значения. Пригодится, чтобы пометить уже обработанный узел. Map и Set нужны, если требуется список, size или ключ по строковому идентификатору. У слабых коллекций нет перечисления и size: список живых ключей делал бы сборку мусора наблюдаемой.',
        ['Регистрируем обработанный объект', 'const tile = {}\nconst processed = new WeakSet()\nprocessed.add(tile)\nconsole.log(processed.has(tile)) // true\nconsole.log(processed.has({})) // false', 'Запись привязана к tile.', 'Пустой литерал не является ссылкой на tile.']),
      section('lifetime', 'Управляем снятием метки явно', 'Момент сборки недоступного ключа не определён для приложения. WeakMap не заменяет снятие слушателя или отмену таймера. Если статус больше не актуален для ещё живого объекта, вызовите delete. Для метаданных, которые должны пережить пересоздание объекта или перезагрузку, используйте обычный ключ и явную политику хранения.',
        ['Удаляем отметку при пересмотре', 'const card = {}\nconst errors = new WeakMap([[card, false]])\nconsole.log(errors.has(card)) // true\nerrors.delete(card)\nconsole.log(errors.has(card)) // false', 'Значение false всё ещё было сохранено, поэтому проверяли has.', 'delete меняет состояние немедленно проконтролированным способом.']),
    ],
    mistakes: [{ title: 'Считать объекты с одинаковым id одним ключом', explanation: 'Если нужен поиск после пересоздания объекта, используйте стабильный id и Map.' }, { title: 'Ожидать от WeakMap перечисления и очистки по расписанию', explanation: 'Ни размер, ни момент сборки не являются контрактом. Явно удаляйте устаревшие состояния.' }],
    cheatSheet: ['WeakMap хранит вычисляемое значение по идентичности ключа.', 'WeakSet хранит только факт принадлежности.', 'Перечисление и автоматическое наблюдение сборки недоступны.'],
    questions: [
      output('distinct-object', 'Найдётся ли заново созданный объект?', 'const key = { id: 1 }\nconst cache = new WeakMap([[key, 7]])\nconsole.log(cache.has({ id: 1 }))', ['true', 'false', 'undefined', '7'], 1, 'Новый объект создаёт другую ссылку.'),
      output('edge-value', 'Что вернёт проверка присутствия сохранённого false?', 'const key = {}\nconst flags = new WeakMap([[key, false]])\nconsole.log(flags.has(key))', ['false', 'undefined', 'true', 'null'], 2, 'has проверяет наличие ключа, а не истинность значения.'),
      multiple('weak-limits', 'Какие операции подходят WeakMap?', ['Читать данные по известному объекту', 'Перечислить все ключи', 'Удалить запись о живом объекте явно', 'Получить size'], [0, 2], 'Доступ возможен по переданному ключу.'),
      single('stable-id', 'Какой реестр взять для поиска по строковому SKU и получения списка ключей?', ['WeakSet', 'WeakMap', 'Map', 'Глобальный таймер'], 2, 'Map принимает строковые ключи и поддерживает обход.'),
      single('cleanup-contract', 'Следует ли ждать сборки мусора вместо снятия слушателя на глобальном объекте?', ['Да, при любой слабой коллекции', 'Нет, обработчик следует отписать явно', 'Да, после setTimeout(0)', 'Да, если ключ называется element'], 1, 'Подписка сама удерживает обработчик, WeakMap это не меняет.'),
    ],
    interview: [
      open('Как привязать к DOM-узлу внутренний статус, не записывая его в публичные атрибуты?', 'Можно использовать WeakMap с узлом в качестве ключа. Если узел пересоздаётся, он получает новый ключ по идентичности.', ['Назовите случай, когда нужен Map с id, и способ очистки крупного обычного реестра.'], 'Считать объекты с одинаковым id одним ключом'),
      open('Почему из WeakMap нельзя получить список ключей и почему это важно для интерфейса?', 'Иначе логика наблюдала бы момент сборки недостижимых объектов. В интерфейсе, где список требуется, используют перечисляемую структуру с явным удалением.', ['Разберите отличие исчезновения ссылки от явного delete у всё ещё доступного объекта.'], 'Ожидать от WeakMap перечисления и очистки по расписанию'),
    ],
    sources: [{ label: 'MDN · WeakMap', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap' }, { label: 'MDN · WeakSet', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet' }],
  },
  tasks: [
    exercise('weak-cache-identity', 'Две карточки с одинаковым номером', 'beginner', 'Создайте два разных объекта с полем id, равным id. Первый свяжите с version и верните в result массив: версия первого объекта и факт наличия записи второго.',
      ['Проверяется идентичность объекта.', 'Версию 0 возвращайте полностью.'],
      [fixture({ id: 7, version: 3 }, [3, false]), fixture({ id: 0, version: 0 }, [0, false]), fixture({ id: 12, version: 11 }, [11, false])],
      'const first = { id }\nconst second = { id }\nconst metadata = new WeakMap([[first, version]])\nconst result = [metadata.get(first), metadata.has(second)]', 'Объекты с одинаковыми полями остаются отдельными ключами.'),
    exercise('weak-touched-rows', 'Первое обращение к строке', 'basic', 'Для каждой строки из keys создайте отдельный объект. Обходите индексы order и для каждого возвращайте true при первом обращении к этой строке и false при повторном. Индексы допустимы. Результат — массив флагов в result.',
      ['Одинаковое содержимое двух строк не объединяет их.', 'Порядок обращений сохраняется.'],
      [fixture({ keys: ['a', 'a', 'b'], order: [0, 1, 0, 2] }, [true, true, false, true]), fixture({ keys: ['a'], order: [0, 0] }, [true, false]), fixture({ keys: [], order: [] }, [])],
      'const rows = keys.map(label => ({ label }))\nconst seen = new WeakSet()\nconst result = order.map(index => {\n  const row = rows[index]\n  if (seen.has(row)) return false\n  seen.add(row)\n  return true\n})', 'Реестр отмечает объект конкретной строки, а не текст её подписи.', { preserveInputs: true }),
    exercise('weak-delete-hidden-state', 'Сброс метаданных активной панели', 'challenge', 'Есть две разные панели left и right, их флаги заданы в initial как две логические величины. При reset = "left" или "right" удалите соответствующую запись. При "none" сохраните обе. В result верните два флага наличия и два значения в порядке [hasLeft, hasRight, valueLeft, valueRight]. Отсутствующее значение представьте null.',
      ['Сохранённый false не означает отсутствие.', 'Удаление затрагивает ровно один ключ.'],
      [fixture({ initial: [false, true], reset: 'left' }, [false, true, null, true]), fixture({ initial: [false, false], reset: 'none' }, [true, true, false, false]), fixture({ initial: [true, false], reset: 'right' }, [true, false, true, null])],
      "const left = {}, right = {}\nconst flags = new WeakMap([[left, initial[0]], [right, initial[1]]])\nif (reset === 'left') flags.delete(left)\nif (reset === 'right') flags.delete(right)\nconst result = [flags.has(left), flags.has(right), flags.get(left) ?? null, flags.get(right) ?? null]", 'Наличие и значение читаются разными запросами.'),
  ],
}
