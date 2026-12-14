import { advancedRef, basicRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { exercise, multiple, output, section, single } from '../material'

export const errorHandling: JavaScriptTopic = {
  lesson: {
    id: 'error-handling', status: 'ready', title: 'Ошибки, валидация и try/catch',
    description: 'Отличайте ожидаемый неверный ввод от исключения и восстанавливайтесь в месте, где известен контекст.',
    difficulty: 'basic', durationMinutes: 27, keywords: ['try', 'catch', 'finally', 'throw', 'Error', 'ошибка', 'валидация'],
    prerequisites: [basicRef('functions'), basicRef('numbers-math'), basicRef('objects')],
    related: [advancedRef('async-recovery'), advancedRef('event-loop-errors')],
    objectives: ['Различать результат проверки и исключение.', 'Обрабатывать исключение в узкой границе.', 'Очищать ресурсы при любом исходе.'],
    sections: [
      section('invalid', 'Неверное поле обычно ожидаемо', 'Незаполненное поле формы встречается при обычном использовании. Верните результат валидации, чтобы интерфейс мог подсветить конкретное поле. Исключение уместно, если операция нарушает контракт, например модуль получает неожиданную конфигурацию и не может продолжить. Объект Error сообщает причину и помогает увидеть стек.',
        ['Получаем результат проверки формы', "function validate(title) {\n  if (title.trim() === '') return { ok: false, field: 'title' }\n  return { ok: true }\n}\nconsole.log(validate(' ').ok) // false", 'Вызов вернул данные для подсветки поля. Вышестоящий код может продолжить работу.', 'Возврат и исключение — разные контракты. Вызывающая сторона должна знать, какой используется.']),
      section('boundary', 'Перехватываем операцию, которую умеем восстановить', 'Когда в try кто-то выполняет throw, остаток блока пропускается, управление переходит в подходящий catch. Операция JSON.parse преобразует строку в значение JavaScript и бросает SyntaxError при повреждённой записи. Успешный разбор не проверяет структуру: строка "null" разбирается в null. Обработайте синтаксис отдельно от проверки формы.',
        ['Открываем повреждённый локальный черновик', "const raw = 'черновик'\nlet data\ntry {\n  data = JSON.parse(raw)\n} catch {\n  data = { title: '' }\n}\nconsole.log(data.title === '') // true", 'try охватывает только разбор строки.', 'Здесь оправдан безопасный путь: открыть пустой черновик и сообщить об ошибке в интерфейсе.']),
      section('cleanup', 'Отделяем очистку от результата', 'finally выполняется после try или catch, в том числе перед выходом из функции. Сюда кладут уборку ресурса или снятие индикатора. return или throw внутри finally может заменить прежний результат или причину ошибки, поэтому их обычно оставляют в try/catch либо за пределами конструкции.',
        ['Завершаем попытку обработки', "const trace = []\ntry {\n  trace.push('start')\n  throw new Error('недоступно')\n} catch {\n  trace.push('fallback')\n} finally {\n  trace.push('cleanup')\n}\nconsole.log(trace.join(' → ')) // start → fallback → cleanup", 'После throw успех не записывается.', 'Очистка выполняется и после восстановления, и если ошибка уйдёт выше.']),
    ],
    mistakes: [{ title: 'Считать корректный JSON корректной формой данных', explanation: 'Успешный синтаксический разбор не гарантирует, что результат содержит нужные поля.' }, { title: 'Возвращать значение из finally', explanation: 'Такой return отменяет ожидаемый возврат или исключение. Оставляйте finally для очистки.' }],
    cheatSheet: ['Ожидаемая ошибка формы может быть обычным результатом.', 'Перехватывайте исключение там, где можете восстановиться или показать причину.', 'В finally очищают ресурсы.'],
    questions: [
      output('caught-count', 'Дойдёт ли код до инструкции сразу после throw?', 'let steps = 0\ntry {\n  throw new Error()\n  steps += 10\n} catch {\n  steps++\n}\nconsole.log(steps)', ['11', '10', '1', '0'], 2, 'После throw управление переходит в catch без выполнения оставшихся строк try.'),
      output('finally-return', 'Что вернёт функция?', 'function read() {\n  try { return 1 } finally { return 2 }\n}\nconsole.log(read())', ['1', '2', 'undefined', '0'], 1, 'Return в finally заменяет первоначальный результат.'),
      single('json-shape', 'JSON.parse("null") завершился успешно. Можно ли сразу читать поле name?', ['Да, после успешного разбора всегда объект', 'Да, отсутствующее поле равно пустой строке', 'Нет, результат нужно проверить', 'Нет, JSON.parse всегда возвращает строку'], 2, 'Синтаксически допустимыми значениями JSON являются и null, и другие примитивы.'),
      multiple('cleanup-paths', 'Когда выполнится finally в обычном синхронном вызове?', ['try завершился успешно', 'catch обработал исключение', 'try возвращает значение из функции', 'Функция с try вообще не вызвана'], [0, 1, 2], 'finally выполняется при выходе из начатого блока, независимо от его результата.'),
      single('form-outcome', 'Форма получает пустое обязательное поле при обычном вводе. Какой результат удобен слою UI?', ['Общий Error без поля', 'Статус с именем ошибочного поля', 'Успех с незаполненным полем', 'Молчаливое прерывание'], 1, 'Структурированный результат позволяет найти поле и объяснить проблему.'),
    ],
    interview: [
      open('Кеш содержит текст JSON. Почему одного catch вокруг JSON.parse недостаточно для безопасного показа профиля?', 'Исключение сообщает о синтаксическом сбое. Допустимый JSON может быть null, массивом или объектом другой формы. После разбора нужна проверка контракта.', ['Приведите пример входа, который проходит разбор и не подходит интерфейсу.'], 'Считать корректный JSON корректной формой данных'),
      open('Почему разработчики обычно не возвращают результат из finally?', 'Выход из finally может подменить предыдущий возврат либо скрыть исходное исключение. Очистка обычно не должна влиять на смысл результата.', ['Разберите случай, когда try бросил исключение, но вызывающий код увидел успех.'], 'Возвращать значение из finally'),
    ],
    sources: [{ label: 'MDN · Control flow and error handling', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling' }],
  },
  tasks: [
    exercise('errors-title-status', 'Проверка названия формы', 'beginner', 'Верните в result объект { ok: true, title } с названием без крайних пробелов либо { ok: false, field: "title" } при пустом вводе raw.',
      ['Результат различает два состояния.', 'Внутренние пробелы сохраняются.'],
      [fixture({ raw: '  Каталог товаров ' }, { ok: true, title: 'Каталог товаров' }), fixture({ raw: '' }, { ok: false, field: 'title' }), fixture({ raw: '   ' }, { ok: false, field: 'title' }), fixture({ raw: '0' }, { ok: true, title: '0' })],
      "const title = raw.trim()\nconst result = title === '' ? { ok: false, field: 'title' } : { ok: true, title }", 'Обе ветки возвращают данные, подходящие для обновления интерфейса.'),
    exercise('errors-parse-draft-count', 'Количество в сохранённом черновике', 'basic', 'Разберите строку raw. Верните целое неотрицательное поле count в result. Если строка повреждена, запись отсутствует или поле другого типа, верните null.',
      ['JSON null не приводит к исключению чтения.', 'Не преобразуйте значение поля из строки.'],
      [fixture({ raw: '{"count":0}' }, 0), fixture({ raw: '{"count":4}' }, 4), fixture({ raw: '{' }, null), fixture({ raw: 'null' }, null), fixture({ raw: '{"count":"4"}' }, null), fixture({ raw: '{"count":-1}' }, null)],
      'let result = null\ntry {\n  const data = JSON.parse(raw)\n  const count = data?.count\n  if (Number.isInteger(count) && count >= 0) result = count\n} catch {}',
      'Узкая граница перехвата защищает разбор, затем отдельно проверяется тип и диапазон поля.'),
    exercise('errors-import-trace', 'Протокол попытки импорта', 'challenge', 'Разберите JSON из raw. В result верните массив строк. Он начинается с "start". Если разобрана запись с непустой строкой name без учёта крайних пробелов, добавьте "ready". Если JSON синтаксически корректен, но поля подходящего типа нет, добавьте "invalid". При повреждённом JSON добавьте "broken". Завершите массив строкой "cleanup".',
      ['Синтаксическая ошибка отличается от неверной записи.', 'Очистка должна быть последним этапом.'],
      [fixture({ raw: '{"name":" Анна "}' }, ['start', 'ready', 'cleanup']), fixture({ raw: '{"name":false}' }, ['start', 'invalid', 'cleanup']), fixture({ raw: '{"name":" "}' }, ['start', 'invalid', 'cleanup']), fixture({ raw: 'no' }, ['start', 'broken', 'cleanup']), fixture({ raw: 'null' }, ['start', 'invalid', 'cleanup'])],
      "const result = ['start']\ntry {\n  const data = JSON.parse(raw)\n  const valid = typeof data?.name === 'string' && data.name.trim() !== ''\n  result.push(valid ? 'ready' : 'invalid')\n} catch {\n  result.push('broken')\n} finally {\n  result.push('cleanup')\n}", 'Парсер отвечает только за синтаксис, а отдельная проверка — за контракт. След очистки не зависит от исхода.'),
  ],
}
