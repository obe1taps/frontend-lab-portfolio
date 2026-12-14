import { advancedRef, basicRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { exercise, multiple, output, section, single } from '../material'

export const unpackData: JavaScriptTopic = {
  lesson: {
    id: 'unpack-data', status: 'ready', title: 'Деструктуризация и первые копии',
    description: 'Извлекайте поля и позиции, задавайте значения по умолчанию и обновляйте запись.',
    difficulty: 'basic', durationMinutes: 25, keywords: ['деструктуризация', 'spread', 'rest', 'копия', 'объект'],
    prerequisites: [basicRef('arrays'), basicRef('objects'), basicRef('functions')],
    related: [advancedRef('destructuring-spread-rest'), advancedRef('copy-and-access')],
    objectives: ['Разобрать объект и массив.', 'Задать понятное имя и значение по умолчанию.', 'Различать раскрытие и сбор оставшихся элементов.'],
    sections: [
      section('fields', 'Читаем поля привычным способом и через шаблон', 'Запись const title = product.name читает одно поле. Если нужно несколько, объектный шаблон выбирает поля по имени и может переименовать локальную переменную. Значение по умолчанию включается при undefined, в том числе если поля нет. Явный null сохраняется.',
        ['Имя карточки и цена', "const product = { name: 'Чехол', price: 0 }\nconst { name: title, price = 100 } = product\nconsole.log(title + ': ' + price) // Чехол: 0", 'name — ключ в продукте, title — локальное имя.', 'Цена уже присутствует, поэтому запасное 100 не применяется.']),
      section('positions', 'Разбираем позиции и оставшиеся значения', 'Массивный шаблон читает элементы слева направо. Запятая без имени пропускает позицию. Rest собирает элементы после указанных слева, получается новый массив. В объектном шаблоне rest собирает оставшиеся собственные перечисляемые поля. Rest в шаблоне ставят последним.',
        ['Отделяем первую рекомендацию', "const links = ['Формы', 'Тесты', 'Семантика']\nconst [main, ...more] = links\nconsole.log(main + ' / ' + more.length) // Формы / 2", 'main получает первую позицию.', 'В more остаются две другие ссылки в исходном порядке.']),
      section('copies', 'Обновляем копию с известным приоритетом', 'Spread в выражении разворачивает элементы массива или собственные перечисляемые поля объекта. В объекте последнее одноимённое поле выигрывает. Вложенные объекты остаются общими по ссылке. Для правки вложенного значения копируют соответствующую ветку.',
        ['Добавляем отметку о проверке', "const draft = { id: 8, checked: false }\nconst card = { ...draft, checked: true }\nconsole.log(draft.checked) // false\nconsole.log(card.checked) // true", 'Поля из draft копируются в новый объект.', 'checked после spread переопределяет только поле результата.']),
    ],
    mistakes: [{ title: 'Подменять null через значение шаблона', explanation: 'Шаблон подставляет запасное значение для undefined. Для null выберите отдельное правило.' }, { title: 'Считать spread глубокой копией', explanation: 'Новый внешний объект может ссылаться на те же вложенные значения.' }],
    cheatSheet: ['Объект разбирается по ключу, массив — по порядку.', 'Значение шаблона применится при undefined.', 'После spread последняя запись поля определяет результат.'],
    questions: [
      output('zero-field', 'Сработает ли запасное значение для цены 0?', 'const { price = 10 } = { price: 0 }\nconsole.log(price)', ['10', '0', 'false', 'undefined'], 1, 'Ноль — присутствующее значение, шаблон реагирует на undefined.'),
      output('remaining-count', 'Сколько значений попадёт в rest?', 'const [head, ...tail] = [8, 2, 1]\nconsole.log(tail.length)', ['1', '3', '2', '0'], 2, 'Первая позиция занята head, остальные две собраны в новый массив.'),
      multiple('spread-properties', 'Что справедливо для { ...base, page: 2 }?', ['Результат — новый внешний объект', 'Последнее поле page определяет значение', 'Вложенные объекты копируются рекурсивно', 'base.page всегда изменится'], [0, 1], 'Литерал создаёт новый объект, копирование верхнего уровня не меняет base.'),
      single('null-in-pattern', 'Чему равно name после разбора const { name = "Гость" } = { name: null }?', ['Строке «Гость»', 'null', 'undefined', 'Пустой строке'], 1, 'Неопределённость и null — разные входы для значения по умолчанию.'),
      single('rename-binding', 'Как извлечь поле name в локальную переменную heading?', ['const { heading: name } = card', 'const { name: heading } = card', 'const [name, heading] = card', 'const { name = heading } = card'], 1, 'Слева указан ключ источника, справа — имя локальной привязки.'),
    ],
    interview: [
      open('Что произойдёт с полями null и undefined при деструктуризации с запасным значением?', 'Для undefined сработает инициализатор. Значение null пройдёт как явно переданное.', ['Покажите отдельно отсутствующий ключ и ключ со значением null.'], 'Подменять null через значение шаблона'),
      open('Почему изменение вложенного поля у копии через spread иногда меняет исходный заказ?', 'Копируется внешний объект, а ссылка на вложенный объект остаётся общей. Для обновления нужно создать отдельную ветку.', ['Назовите самую короткую цепочку вложенных ссылок, которую необходимо скопировать.'], 'Считать spread глубокой копией'),
    ],
    sources: [{ label: 'MDN · Destructuring', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring' }, { label: 'MDN · Spread syntax', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax' }],
  },
  tasks: [
    exercise('unpack-contact-name', 'Имя для контакта поддержки', 'beginner', 'Верните в result значение поля name объекта contact. Если оно undefined или поле отсутствует, используйте «Посетитель». null и пустую строку оставьте как есть.',
      ['Запасное значение требуется только при undefined.'],
      [fixture({ contact: { name: 'Яна' } }, 'Яна'), fixture({ contact: {} }, 'Посетитель'), fixture({ contact: { name: null } }, null), fixture({ contact: { name: '' } }, '')],
      "const { name = 'Посетитель' } = contact\nconst result = name", 'Шаблон даёт запасное значение только при отсутствии определённого значения.'),
    exercise('unpack-remaining-links', 'Ссылки под главной рекомендацией', 'basic', 'Верните в result новый массив ссылок после первой в links. Если осталось меньше одной ссылки, верните новый пустой массив. Порядок и вход сохраните.',
      ['Пропускается ровно первая позиция.', 'Исходный массив не меняется.'],
      [fixture({ links: ['CSS', 'HTML', 'JS'] }, ['HTML', 'JS']), fixture({ links: [] }, []), fixture({ links: ['Git'] }, []), fixture({ links: ['A', 'A'] }, ['A'])],
      'const [, ...result] = links', 'Пустая позиция пропускает первый элемент, остальные собираются в массив.', { preserveInputs: true, freshResult: 'shallow' }),
    exercise('unpack-merge-display', 'Настройки представления каталога', 'challenge', 'Объедините исходные настройки defaults и overrides в новый объект result. Одноимённые поля из overrides приоритетны, включая false, 0 и null. Входы не меняйте. Достаточно поверхностной копии.',
      ['Поля без переопределения сохраняются.', 'Значения не фильтруются по истинности.'],
      [fixture({ defaults: { compact: true, pages: 5 }, overrides: { pages: 0, compact: false } }, { compact: false, pages: 0 }), fixture({ defaults: { label: 'A' }, overrides: { label: null } }, { label: null }), fixture({ defaults: {}, overrides: { size: 20 } }, { size: 20 }), fixture({ defaults: { size: 20 }, overrides: {} }, { size: 20 })],
      'const result = { ...defaults, ...overrides }', 'Последний spread при одинаковом ключе побеждает и сохраняет исходные объекты.', { preserveInputs: true, freshResult: 'shallow' }),
  ],
}
