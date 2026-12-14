import type { ReadyLesson } from '../model'
import { exercise, section } from '../material'
import { exercises, jsBasicsId, multiple, output, single } from './helpers'

export const lesson: ReadyLesson = {
  id: 'combined-practice', order: 20, status: 'ready', title: 'Комбинированная практика',
  description: 'Объединяйте нормализацию, отбор, сортировку и расчёт итогов в небольших задачах интерфейса.',
  durationMinutes: 32, difficulty: 'challenge', keywords: ['практика', 'practice', 'каталог', 'корзина', 'pipeline', 'edge cases', 'интервью'],
  objectives: ['Отделять входные данные от результата.', 'Делить задачу на проверяемые этапы.', 'Проверять пустые и пограничные случаи до сдачи.'],
  sections: [
    section('contract', 'Сначала договоритесь о результате', 'Уточните форму входа, формат результата и поведение для пустого списка. Для поиска в каталоге нормализуйте запрос один раз. Затем оставьте записи с совпадениями. Если пустой запрос должен показывать все записи, обычный includes уже даёт это поведение. В учебном примере цены хранятся целыми числами.', [
      'Находим записи каталога по тексту', "const catalog = [{ name: 'Чай' }, { name: 'Кофе' }]\nconst query = ' ЧА '.trim().toLowerCase()\nconst visible = catalog.filter(item => item.name.toLowerCase().includes(query))\nconsole.log(visible[0].name) // Чай",
      'Разные регистры и внешние пробелы не влияют на поиск.', 'filter сохраняет полную запись для следующих шагов.',
    ]),
    section('data-flow', 'Отбор, порядок и подписи', 'Сначала определите, какие элементы показываются. Затем решите, нужен ли новый порядок. После этого сделайте подписи или другие данные представления. Порядок этапов важен: если сначала обрезать список, поиск может потерять нужную запись. Если сортируете общий массив состояния, используйте операцию с копией.', [
      'Оставляем два недорогих товара', "const prices = [300, 110, 90, 160]\nconst available = prices.filter(price => price <= 160)\nconst display = available.toSorted((a, b) => a - b).slice(0, 2)\nconsole.log(display.join(',')) // 90,110",
      'Порог отсекает 300, но сохраняет 160.', 'После сортировки берём первые два значения. Срез до сортировки дал бы другой ответ.',
    ]),
    section('edge-cases', 'Проверки перед отправкой результата', 'Приведите примеры для обычного случая, пустых данных и пограничного правила. Для функции расчёта корзины проверьте нулевое количество, одинаковые записи и пустой заказ. Для каждой проверки выпишите ожидаемое значение заранее. Такое рассуждение ценно и на собеседовании.', [
      'Проверяем расчёт корзины', "function total(lines) {\n  return lines.reduce((sum, item) => sum + item.price * item.quantity, 0)\n}\nconsole.log(total([])) // 0\nconsole.log(total([{ price: 90, quantity: 2 }])) // 180",
      'Пустой список возвращает исходный ноль.', 'Для одной строки сумма равна произведению цены на количество.',
    ]),
  ],
  mistakes: [{ title: 'Терять запись при раннем форматировании', explanation: 'Если сначала превратить карточки в строки, цена и идентификатор могут стать недоступны для фильтра и сортировки.' }, { title: 'Проверять только один удачный пример', explanation: 'Проверьте пустой ввод, порог, повторяющиеся данные и сохранение исходного массива.' }],
  cheatSheet: ['Сначала контракт и примеры, затем реализация.', 'Нормализация → отбор → порядок → подписи.', 'Итоги считайте по полным данным, если срез нужен только для экрана.', 'Сравните граничные значения с заранее рассчитанными ответами.'],
  questions: [
    single('order', 'Вы ищете две минимальные цены через сортировку и slice. Что нужно сделать перед срезом?', ['Обрезать исходный массив до двух', 'Отсортировать численно по возрастанию', 'Преобразовать цены в подписи'], 1, 'После сортировки по возрастанию две минимальные цены занимают первые позиции.'),
    output('pipeline', 'Какое число останется первым?', 'console.log([20, 5, 8].filter(x => x <= 8).toSorted((a, b) => b - a)[0])', ['20', '5', '8'], 2, 'После отбора остаются 5 и 8. Убывание ставит 8 первой.'),
    multiple('cases', 'Что полезно проверить для фильтра с пределом budget включительно?', ['Товар ровно budget', 'Пустой список', 'Товар дороже budget', 'Только один удачный обычный случай'], [0, 1, 2], 'Порог проверяет >= или <=, пустой и недопустимый случаи — корректное отсутствие результата.'),
    single('shape', 'Что хранить до сортировки карточек по price?', ['Полные записи с числовой ценой', 'Только визуальные названия', 'Только длину списка'], 0, 'Полные записи содержат значение для сравнения.'),
    output('empty-cart', 'Какую сумму программа вычислит?', 'const lines = []\nconsole.log(lines.reduce((sum, line) => sum + line.price, 0))', ['0', 'undefined', 'NaN'], 0, 'Пустой reduce возвращает начальное значение.'),
  ],
  interview: [{ question: 'Как начать решение задачи фильтрации каталога?', answer: 'Уточните формат полей, смысл пустого запроса, регистр и границы цены. Затем приведите один обычный и один пограничный пример.' }, { question: 'Как отделить бизнес-логику от отображения?', answer: 'Проверка, сортировка и подсчёт работают с исходными данными. Форматирование подписи выполняется отдельно на готовых значениях.' }],
  sources: [{ label: 'MDN · Методы массивов', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array' }, { label: 'MDN · Работа с объектами', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects' }],
  related: [{ moduleId: jsBasicsId, lessonId: 'reduce' }, { moduleId: jsBasicsId, lessonId: 'sort-foreach' }, { moduleId: jsBasicsId, lessonId: 'objects' }],
}
export const tasks = exercises(lesson.id, [
  exercise('practice-cart-total', 'Итог корзины с доставкой', 'beginner', 'Посчитайте общую стоимость lines по price и quantity. Для непустого списка добавьте shipping один раз. Пустой список стоит 0.', ['Доставка не начисляется пустой корзине.'], [
    { inputs: { lines: [{ price: 15, quantity: 2 }, { price: 6, quantity: 1 }], shipping: 4 }, expected: 40 }, { inputs: { lines: [], shipping: 100 }, expected: 0 }, { inputs: { lines: [{ price: 0, quantity: 1 }], shipping: 5 }, expected: 5 },
  ], 'const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)\nconst result = lines.length ? subtotal + shipping : 0', 'Сначала вычисляется сумма строк, затем применяется правило стоимости доставки.'),
  exercise('practice-budget-catalog', 'Витрина товаров в бюджете', 'basic', 'Из items с полями name и price верните список имён для позиций не дороже budget в порядке возрастания цены. Равные цены сохраняют исходный порядок.', ['Порог включён.', 'Исходный порядок items не меняется.'], [
    { inputs: { items: [{ name: 'A', price: 10 }, { name: 'B', price: 15 }, { name: 'C', price: 6 }, { name: 'D', price: 10 }], budget: 10 }, expected: ['C', 'A', 'D'] }, { inputs: { items: [{ name: 'A', price: 30 }], budget: 10 }, expected: [] },
  ], 'const result = items.filter(item => item.price <= budget)\n  .toSorted((a, b) => a.price - b.price)\n  .map(item => item.name)', 'Сортировка работает с полными записями. Имена извлекаются только после упорядочивания.', { preserveInputs: true }),
  exercise('practice-search-summary', 'Сводка поиска по каталогу', 'challenge', 'Для products с полями name и stock верните { names, totalStock }. Запрос query ищется без учёта регистра и пробелов по его краям. names — имена подходящих товаров в исходном порядке, totalStock — их суммарный остаток.', ['Пустой запрос возвращает все позиции.', 'Нулевые остатки не скрывают товар.', 'Ничего не найдено даёт [] и 0.'], [
    { inputs: { products: [{ name: 'Чай', stock: 0 }, { name: 'Чайник', stock: 7 }, { name: 'Кружка', stock: 5 }], query: ' ЧА ' }, expected: { names: ['Чай', 'Чайник'], totalStock: 7 } },
    { inputs: { products: [{ name: 'Чай', stock: 2 }], query: 'кофе' }, expected: { names: [], totalStock: 0 } },
    { inputs: { products: [{ name: 'Чай', stock: 2 }], query: ' ' }, expected: { names: ['Чай'], totalStock: 2 } },
  ], 'const term = query.trim().toLowerCase()\nconst matches = products.filter(product => product.name.toLowerCase().includes(term))\nconst result = {\n  names: matches.map(product => product.name),\n  totalStock: matches.reduce((sum, product) => sum + product.stock, 0),\n}', 'Один отобранный набор используется и для отображаемых названий, и для расчёта остатка.'),
])
