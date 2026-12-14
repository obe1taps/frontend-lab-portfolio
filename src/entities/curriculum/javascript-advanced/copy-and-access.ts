import type { ReadyLesson } from '../model'
import { exercise, multiple, output, section, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'copy-and-access', status: 'ready', order: 4, title: 'Ссылки, копирование и безопасный доступ',
  description: 'Отличайте копирование примитивов от совместного доступа к объектам и читайте необязательные данные.',
  durationMinutes: 28, difficulty: 'challenge',
  keywords: ['reference', 'примитив', 'ссылка', 'structuredClone', 'shallow copy', 'deep copy', 'копирование', 'optional chaining', 'nullish', '?.', '??'],
  objectives: ['Прослеживать изменения по общим ссылкам.', 'Выбирать копию нужной глубины.', 'Использовать ?. и ??, сохраняя 0 и false.'],
  sections: [
    section('identity', 'Что копируется при присваивании', 'При присваивании всегда копируется значение. Для примитива это само число, строка или другое простое значение. Если значение обозначает объект, два имени будут обращаться к одному объекту. Это часто называют ссылочным значением. Присваивание самой переменной и мутация поля — разные операции. Два разных объекта с одинаковыми полями не становятся строго равными.', [
      'Сравниваем примитив и псевдоним объекта', "let oldCount = 1\nlet nextCount = oldCount\nnextCount += 1\nconst source = { stock: 1 }\nconst alias = source\nalias.stock = 2\nconsole.log(oldCount) // 1\nconsole.log(source.stock) // 2",
      'Изменение nextCount не меняет число в oldCount.', 'source и alias читают одно поле одного объекта.',
    ]),
    section('cloning', 'Поверхностные и глубокие копии', 'Spread копирует верхний уровень. Для изменения одного вложенного поля можно создать копию каждого изменяемого уровня и оставить остальные ветки общими. structuredClone копирует поддерживаемый граф глубоко и сохраняет циклические связи. В браузере он доступен как отдельный API. Для функций и DOM-узлов клонирование может бросить DataCloneError. Прототип пользовательского класса, описатели свойств и методы не восстанавливаются как поведение исходного экземпляра. Данные редактируемой формы удобно клонировать, если черновик должен быть полностью независим.', [
      'Разделяем вложенные настройки', "const original = { style: { theme: 'dark' } }\nconst shallow = { ...original }\nconst deep = structuredClone(original)\nshallow.style.theme = 'light'\nconsole.log(original.style.theme) // light\nconsole.log(deep.style.theme) // dark",
      'Поверхностная копия делит объект style с оригиналом.', 'Глубокая копия содержит собственный style и не видит последующего изменения.',
    ]),
    section('optional', 'Отсутствие данных и нулевые значения', '`item.details?.stock` останавливает чтение, когда details равны null или undefined. Если верхний item тоже может отсутствовать, начните с `item?.details?.stock`. Необязательный вызов `callback?.()` пропускается при отсутствии функции, но всё равно бросит TypeError, если свойство есть и не вызывается. `??` подставляет значение только при null или undefined.', [
      'Уважаем нулевой остаток сервера', 'const product = { details: { stock: 0 } }\nconst empty = {}\nconsole.log(product?.details?.stock ?? 10) // 0\nconsole.log(empty?.details?.stock ?? 10) // 10',
      'Ноль уже является числовым результатом, его сохраняем.', 'На отсутствующем details цепочка даёт undefined, поэтому берётся 10.',
    ]),
  ],
  mistakes: [{ title: 'Копировать только внешний объект перед мутацией', explanation: 'Вложенное поле остаётся общим. Скопируйте нужную вложенную ветку.' }, { title: 'Разрывать необязательную цепочку скобками', explanation: 'В `(record?.child).name` последняя операция обычная, поэтому отсутствие child может дать TypeError.' }],
  cheatSheet: ['Присваивание объекта сохраняет его идентичность.', 'Spread поверхностный, structuredClone — для поддерживаемых данных.', '?. останавливается на null и undefined.', '?? сохраняет 0, false и пустой текст.'],
  questions: [
    output('aliases', 'Что вернёт сравнение?', 'const a = {}\nconst b = a\nconsole.log(a === b)', ['true', 'false', 'undefined'], 0, 'Обе переменные содержат ссылку на один объект.'),
    output('zero', 'Что будет напечатано?', 'console.log(({ count: 0 }).count ?? 5)', ['0', '5', 'undefined'], 0, 'Ноль не является null или undefined.'),
    multiple('deep-limit', 'Что structuredClone поддерживает?', ['Обычные объекты с циклами', 'Массивы', 'Функции'], [0, 1], 'Метод копирует циклические структуры данных, но не функции.'),
    single('spread-link', 'Что останется общим после поверхностного копирования?', ['Ссылка на вложенный объект', 'Сам внешний объект', 'Все примитивы как общая изменяемая память'], 0, 'Внешний объект новый, значения его полей переносятся как есть.'),
    single('short-chain', 'Что вернёт profile?.name, если profile равно null?', ['null', 'undefined', 'TypeError'], 1, 'Необязательный доступ завершает цепочку результатом undefined.'),
  ],
  interview: [{ question: 'Почему два объекта с одинаковыми полями не равны через ===?', answer: 'Строгое равенство объектов проверяет идентичность, а не структуру полей.' }, { question: 'Когда лучше копировать только изменяемую ветку?', answer: 'При локальном иммутабельном обновлении. Это сохраняет идентичность остальных ветвей и не тратит ресурсы на полное копирование.' }],
  sources: [{ label: 'MDN · structuredClone', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone' }, { label: 'MDN · Optional chaining', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining' }, { label: 'MDN · Nullish coalescing', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing' }],
  related: [{ moduleId: 'javascript-advanced', lessonId: 'destructuring-spread-rest' }, { moduleId: 'javascript-basics', lessonId: 'optional-defaults' }, { moduleId: 'javascript-advanced', lessonId: 'immutable-updates' }],
}
export const tasks = [
  exercise('optional-profile-name', 'Имя из необязательного профиля', 'beginner', 'Верните displayName из account.profile или «Гость», если значения нет. Пустая подпись считается заданной.', ['Допускается account = null.', 'Пустой текст сохраняется.'], [
    { inputs: { account: null }, expected: 'Гость' }, { inputs: { account: { profile: { displayName: '' } } }, expected: '' }, { inputs: { account: {} }, expected: 'Гость' },
  ], "const result = account?.profile?.displayName ?? 'Гость'", 'Обе потенциально отсутствующие части проверяются. Подстановка относится только к null и undefined.'),
  exercise('copy-edit-preference', 'Копия с новым размером страницы', 'basic', 'Из config с вложенным view сделайте новый объект, изменив только view.pageSize на size. Другие настройки сохраните.', ['Исходный объект и его поле view остаются без изменений.'], [
    { inputs: { config: { view: { pageSize: 20, compact: true }, active: false }, size: 0 }, expected: { view: { pageSize: 0, compact: true }, active: false } },
    { inputs: { config: { view: {} }, size: 10 }, expected: { view: { pageSize: 10 } } },
  ], 'const result = { ...config, view: { ...config.view, pageSize: size } }', 'Копируем внешний объект и единственную изменяемую ветку.', { preserveInputs: true, freshResult: 'shallow' }),
  exercise('clone-experiment', 'Изолированный черновик', 'challenge', 'Сделайте глубокую копию documentData и поменяйте settings.flags.ready на enabled, сохранив остальной граф данных.', ['Исходные вложенные данные не меняются.'], [
    { inputs: { documentData: { settings: { flags: { ready: false, other: 1 } }, title: 'План' }, enabled: true }, expected: { settings: { flags: { ready: true, other: 1 } }, title: 'План' } },
    { inputs: { documentData: { settings: { flags: { ready: true } }, items: [1] }, enabled: false }, expected: { settings: { flags: { ready: false } }, items: [1] } },
  ], 'const result = structuredClone(documentData)\nresult.settings.flags.ready = enabled', 'Черновик получает независимые вложенные данные.', { preserveInputs: true, freshResult: 'deep' }),
]
