import { advancedRef, basicRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { analysisExercise, exercise, multiple, output, section, single } from '../material'

export const moduleBoundaries: JavaScriptTopic = {
  lesson: {
    id: 'module-boundaries', status: 'ready', title: 'Границы модулей, зависимости и динамический импорт',
    description: 'Выделяйте явный интерфейс файла и подгружайте возможность при необходимости.',
    difficulty: 'challenge', durationMinutes: 33, keywords: ['ES Modules', 'динамический импорт', 'import()', 'циклы', 'границы'],
    prerequisites: [advancedRef('modules-json'), advancedRef('async-recovery')], related: [{ moduleId: 'git-tools', lessonId: 'npm-vite-lint' }, basicRef('functions')],
    objectives: ['Отделить публичные функции от внутренних деталей.', 'Увидеть обратную зависимость и разорвать цикл.', 'Обработать результат или отказ import().'],
    sections: [
      {
        id: 'public-contract', title: 'Публичный интерфейс файла',
        blocks: [
          { kind: 'paragraph', text: 'Импортируйте из модуля те операции, которые входят в его контракт. Внутренние вычисления можно менять, сохраняя вход и результат. В браузере относительный путь отсылает к файлу в дереве модулей. Для HTML-входа нужен script type="module"; сборщик может добавлять свои правила разрешения модулей.' },
          { kind: 'example', title: 'Страница читает только публичную функцию', code: "import { getLabel } from './labels.mjs'\nconsole.log(getLabel(' CSS ')) // css",
            modules: { 'labels.mjs': 'function normalized(text) { return text.trim().toLowerCase() }\nexport function getLabel(text) { return normalized(text) }' },
            steps: ['Страница импортирует getLabel, но не знает о внутренней normalized.', 'Функция может сменить реализацию без пересмотра кода страницы, если контракт остаётся таким же.'] },
        ],
      },
      section('dependency-direction', 'Побочные эффекты и направление зависимостей', 'Прямой цикл модулей не всегда падает, но чтение привязки до инициализации может вызвать ReferenceError. Если страница рисует список, модулю расчёта не нужна обратная ссылка на страницу. Передавайте нужный параметр в функцию либо вынесите общие правила в независимый модуль. Выполняйте эффекты при явном подключении, чтобы импорт не требовал DOM заранее.',
        ['Расчёт принимает параметр от слоя UI', 'function cartTotal(prices, shipping) {\n  return prices.reduce((sum, value) => sum + value, shipping)\n}\nconst view = { delivery: 20 }\nconsole.log(cartTotal([10, 5], view.delivery)) // 35', 'Правило подсчёта не читает глобальный экран.', 'Параметр доставки приходит от вызывающей стороны, поэтому расчёт можно проверить отдельно.']),
      {
        id: 'on-demand', title: 'Загружаем редкую возможность по действию',
        blocks: [
          { kind: 'paragraph', text: 'import() возвращает Promise, который исполняется пространством экспортов модуля. Его удобно вызвать при открытии редактора или отчёта. Отказ сети, неправильный путь и исключение при выполнении модуля требуют обработки. Разбиение на чанки — результат работы сборщика, а не гарантия каждого вызова.' },
          { kind: 'example', title: 'Включаем отчёт по запросу', code: "async function openReport() {\n  try {\n    const report = await import('./report.mjs')\n    return report.title\n  } catch { return 'Отчёт недоступен' }\n}\nopenReport().then(title => console.log(title)) // Продажи",
            modules: { 'report.mjs': "export const title = 'Продажи'" },
            steps: ['import() выполняется внутри openReport, а не на верхнем уровне входного файла.', 'Обработчик получает title через пространство экспортов. Отказ вернёт текст для интерфейса.'] },
        ],
      },
    ],
    mistakes: [{ title: 'Читать циклическую привязку на верхнем уровне', explanation: 'Порядок инициализации зависит от графа. Уберите обратный импорт или передайте значения через параметр.' }, { title: 'Считать результат import() готовым экспортом', explanation: 'Результат — Promise. Дождитесь исполнения и обработайте отказ загрузки или выполнения модуля.' }],
    cheatSheet: ['Экспорт описывает контракт модуля.', 'Расчёт и UI зависят в одном направлении.', 'Динамический импорт требует обработки успеха и отказа.'],
    questions: [
      output('deferred-task', 'Создаётся ли эффект, если функцию подключения не вызвали?', 'let count = 0\nfunction connect() { count++ }\nconsole.log(count)', ['1', '0', 'undefined', '2'], 1, 'Объявление функции само не вызывает её.'),
      output('module-object-value', 'Что прочитает потребитель исполненного результата с экспортом?', 'Promise.resolve({ count: 7 }).then(mod => console.log(mod.count))', ['undefined', '7', '0', 'false'], 1, 'Реакция получает объект результата и читает указанное поле.'),
      multiple('error-causes', 'Что может отклонить Promise, возвращённый import()?', ['Недоступный адрес', 'Ошибка синтаксиса в модуле', 'Исключение на верхнем уровне модуля', 'Обычный экспорт числа 0'], [0, 1, 2], 'Отказ возможен при загрузке, разборе или выполнении.'),
      single('break-cycle', 'Страница импортирует подсчёт. Подсчёт импортирует страницу только ради значения валюты. Как упростить граф?', ['Передать валюту параметром', 'Добавить взаимный динамический импорт без изменения контракта', 'Продублировать страницу', 'Перенести валюту в один глобальный обработчик'], 0, 'Параметр устраняет зависимость расчёта от представления.'),
      single('feature-timing', 'Когда вызвать import() для редко используемого отчёта?', ['На уровне каждого модуля при загрузке', 'При действии, открывающем отчёт', 'Через интервал каждые две секунды', 'После завершения работы приложения'], 1, 'Загрузка переносится на момент, когда функция действительно нужна.'),
    ],
    interview: [
      open('Два модуля импортируют друг друга, и одно значение читается до инициализации. Как разорвать цикл?', 'Постройте направленный граф. Чистое правило можно вынести в независимый модуль, а данные представления передать через аргументы. Так перестанет требоваться обратный импорт.', ['Назовите потребителя контракта и место, где теперь инициализируется значение.'], 'Читать циклическую привязку на верхнем уровне'),
      open('Как открыть большой редактор по действию и показать ошибку, если его модуль не загрузился?', 'Запустите import() при открытии. Пока Promise не завершён, покажите загрузку. При успехе прочитайте экспорт, при отказе отобразите понятное состояние и действие повтора.', ['Разберите отличие отказа загрузки модуля от ошибки данных, которые откроет редактор.'], 'Считать результат import() готовым экспортом'),
    ],
    sources: [{ label: 'MDN · JavaScript modules', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules' }, { label: 'MDN · import()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import' }],
  },
  tasks: [
    exercise('esm-pure-cart-summary', 'Независимый расчёт сводки корзины', 'beginner', 'Напишите чистый расчёт для массива costs и числа shipping. Верните в result объект { count, subtotal, total }. count — число стоимостей, subtotal — их сумма, total — сумма с доставкой. Массив не меняйте. Автопроверка оценивает расчёт, а не структуру файлов.',
      ['Для пустого списка subtotal равен нулю.', 'Слои UI и данных не требуются.'],
      [fixture({ costs: [4, 7], shipping: 25 }, { count: 2, subtotal: 11, total: 36 }), fixture({ costs: [], shipping: 5 }, { count: 0, subtotal: 0, total: 5 }), fixture({ costs: [0], shipping: 0 }, { count: 1, subtotal: 0, total: 0 })],
      'function summarize(costs, shipping) {\n  const subtotal = costs.reduce((sum, price) => sum + price, 0)\n  return { count: costs.length, subtotal, total: subtotal + shipping }\n}\nconst result = summarize(costs, shipping)', 'Отдельный расчёт принимает нужные значения как аргументы.', { preserveInputs: true }),
    analysisExercise('esm-separate-checkout', 'Разделение расчёта и представления', 'basic',
      'Создайте два ES-модуля. В одном экспортируйте расчёт стоимости, во втором выведите итог с валютой. Проверьте два разных значения доставки. Нарисуйте стрелку зависимости между файлами.',
      ['Только модуль вывода импортирует модуль расчёта.', 'Валюта остаётся в представлении.', 'Расчёт можно проверить без DOM.'],
      'Ручная проверка в браузере с Vite или в Node с файлами .mjs. Отделяем контракт вычисления от форматирования.',
      { language: 'plaintext', code: '// total.mjs\nexport const total = (subtotal, ship) => subtotal + ship\n\n// view.mjs\nimport { total } from "./total.mjs"\nconsole.log(total(100, 25) + " ₽")\nconsole.log(total(100, 0) + " ₽")' }),
    analysisExercise('esm-report-on-demand', 'Ленивая загрузка отчёта', 'challenge',
      'Во внешнем проекте сделайте кнопку, которая импортирует отдельный файл отчёта только после клика. Покажите состояние ожидания, успех и ошибку. В Network проверьте, когда загружается файл, затем временно измените путь и проверьте сообщение.',
      ['Модуль запрашивается при действии.', 'Ошибка загрузки обработана в интерфейсе.', 'Воспроизводится успешный и неуспешный сценарий.'],
      'Нужны несколько файлов и браузерный сервер. Клик начинает импорт, а finally снимает индикатор на любой ветке.',
      { language: 'plaintext', code: '// report.mjs\nexport const title = "Продажи"\n\n// entry.mjs\nconst button = document.querySelector("button")\nconst status = document.querySelector("[role=status]")\nbutton.addEventListener("click", async () => {\n  button.disabled = true\n  status.textContent = "Загружаем"\n  try { status.textContent = (await import("./report.mjs")).title }\n  catch { status.textContent = "Отчёт недоступен" }\n  finally { button.disabled = false }\n})' }),
  ],
}
