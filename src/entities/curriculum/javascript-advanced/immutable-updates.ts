import { advancedRef, basicRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { exercise, multiple, output, section, single } from '../material'

export const immutableUpdates: JavaScriptTopic = {
  lesson: {
    id: 'immutable-updates', status: 'ready', title: 'Иммутабельные обновления и разделение ссылок',
    description: 'Сохраняйте предыдущий снимок, копируя изменяемую ветку и сохраняя остальные ссылки.',
    difficulty: 'challenge', durationMinutes: 31, keywords: ['immutable', 'иммутабельность', 'структурное разделение', 'ссылки', 'snapshot'],
    prerequisites: [advancedRef('copy-and-access'), basicRef('unpack-data'), basicRef('map')], related: [advancedRef('destructuring-spread-rest')],
    objectives: ['Скопировать путь от записи до изменяемого узла.', 'Доказать сохранность исходного значения.', 'Выбрать между обновлением ветки и независимым снимком.'],
    sections: [
      section('shared-branch', 'Почему новый внешний объект не спасает', 'Когда объект содержит другой объект, копирование верхнего уровня переносит ссылку. Мутация вложенного объекта видна через обе копии. В интерфейсе это может сломать отмену: старый снимок уже содержит новое значение.',
        ['Проверяем общую вложенную ссылку', "const before = { delivery: { city: 'Казань' } }\nconst after = { ...before }\nafter.delivery.city = 'Пермь'\nconsole.log(before.delivery.city) // Пермь", 'after и before различны снаружи.', 'delivery в обоих указывает на один вложенный объект.']),
      section('path-copy', 'Копируем путь изменения', 'Создайте новый внешний объект и новую изменённую ветку. Соседние неизменяемые ветки могут сохранить идентичность. Для массива обновление через map возвращает новый массив; новый объект нужен лишь записи, которая изменилась.',
        ['Правим город, оставляем тот же список товаров', "const before = { delivery: { city: 'Казань', slot: 2 }, items: ['Книга'] }\nconst after = { ...before, delivery: { ...before.delivery, city: 'Пермь' } }\nconsole.log(before.delivery.city) // Казань\nconsole.log(after.items === before.items) // true", 'Копируем корень и delivery.', 'Неизменившийся массив товаров переиспользуется по ссылке.']),
      section('deep-or-share', 'Выбираем границу снимка', 'Обновление состояния и полная изоляция снимка имеют разные требования. Структурное разделение уменьшает объём изменений и оставляет ссылки на неизменные ветки. Для автономной копии структурируемых значений применяют structuredClone. Функции, DOM-узлы и другие неподдерживаемые объекты требуют собственной договорённости о форме данных.',
        ['Свободно редактируем отдельный черновик', 'const live = { filters: { page: 1 } }\nconst draft = structuredClone(live)\ndraft.filters.page = 3\nconsole.log(live.filters.page) // 1', 'Клонируем совместимую структуру целиком, потому что черновик будет изменяться отдельно.', 'В рабочем состоянии достаточно новой ветки, если менять только одно поле.']),
    ],
    mistakes: [{ title: 'Копировать только корень перед мутацией ветки', explanation: 'Проверьте ссылочные равенства, а не только итоговые значения.' }, { title: 'Клонировать всё при любом изменении', explanation: 'Если нужна смена поля состояния, копируйте путь изменения. Полный снимок нужен для изоляции другой операции.' }],
    cheatSheet: ['Новые ссылки нужны корню и изменённым узлам.', 'Неизменные ветки могут оставаться общими.', 'Снимок для отдельного редактирования имеет другой контракт.'],
    questions: [
      output('child-identity', 'Какой результат даст сравнение вложенных ссылок?', 'const a = { child: {} }\nconst b = { ...a }\nconsole.log(a.child === b.child)', ['true', 'false', 'undefined', 'null'], 0, 'Spread не клонирует вложенный объект.'),
      output('changed-branch', 'Изменится ли значение в исходной ветке?', 'const a = { view: { page: 1 } }\nconst b = { ...a, view: { ...a.view, page: 2 } }\nconsole.log(a.view.page)', ['2', 'undefined', '1', '0'], 2, 'Изменение записано в новый объект view.'),
      multiple('path-changes', 'При замене поля profile.settings.theme какие объекты образуют путь копирования от корня state?', ['state', 'profile', 'settings', 'Соседняя ветка notifications'], [0, 1, 2], 'Копируются узлы вдоль изменяемого пути.'),
      single('independent-draft', 'Когда имеет смысл сделать глубокую копию структурируемых данных?', ['При каждом чтении поля', 'Когда черновик будут независимо изменять на нескольких уровнях', 'Когда нужно узнать длину массива', 'Для копирования функции со всеми замыканиями'], 1, 'Независимая правка требует отдельной структуры.'),
      single('unchanged-item', 'Что можно вернуть из map для строки, которую обновление не затронуло?', ['Исходный объект строки', 'Только строку JSON', 'Всегда null', 'Копию всего каталога'], 0, 'Неизменившаяся запись может сохранить идентичность.'),
    ],
    interview: [
      open('Как обновить город доставки и сохранить предыдущий снимок заказа для отмены?', 'Создайте новые заказ и доставку, меняя поле города в новой ветке. Остальные неизменяемые ветки можно переиспользовать.', ['Покажите, какие сравнения ссылок должны вернуть true и false.'], 'Копировать только корень перед мутацией ветки'),
      open('Когда поверхностного обновления недостаточно для черновика?', 'Когда разные операции будут независимо изменять произвольные вложенные данные, общие ссылки сделают изменения взаимно видимыми. Нужна отдельная структура подходящего формата.', ['Назовите хотя бы одну границу применимости structuredClone.'], 'Клонировать всё при любом изменении'),
    ],
    sources: [{ label: 'MDN · Spread syntax', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax' }, { label: 'MDN · structuredClone()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone' }],
  },
  tasks: [
    exercise('immutable-order-postcode', 'Обновление почтового индекса заказа', 'beginner', 'Создайте новый заказ из order с заменённым delivery.postcode. Сохраните остальные поля и не меняйте order. Сохраните результат в result.',
      ['Копируются корень и изменяемая ветка.', 'Прочие поля доставки сохраняются.'],
      [fixture({ order: { id: 1, delivery: { postcode: '10', slot: 2 } }, postcode: '15' }, { id: 1, delivery: { postcode: '15', slot: 2 } }), fixture({ order: { delivery: { postcode: '' } }, postcode: '' }, { delivery: { postcode: '' } }), fixture({ order: { id: 2, delivery: {} }, postcode: '0' }, { id: 2, delivery: { postcode: '0' } })],
      'const result = { ...order, delivery: { ...order.delivery, postcode } }', 'Внешняя копия получает отдельный объект доставки.', { preserveInputs: true, freshResult: 'shallow' }),
    exercise('immutable-mark-sku', 'Отметка выбранной позиции каталога', 'basic', 'Для каждой записи items с id, строго равным target, установите selected в true. Верните новый массив result в том же порядке и не меняйте исходные записи.',
      ['Обновляются все совпадающие id.', 'Если совпадений нет, результат всё равно новый массив.'],
      [fixture({ items: [{ id: 1, selected: false }, { id: 2 }], target: 1 }, [{ id: 1, selected: true }, { id: 2 }]), fixture({ items: [{ id: 1 }], target: '1' }, [{ id: 1 }]), fixture({ items: [{ id: 0 }, { id: 0 }], target: 0 }, [{ id: 0, selected: true }, { id: 0, selected: true }]), fixture({ items: [], target: 0 }, [])],
      'const result = items.map(item => item.id === target ? { ...item, selected: true } : item)', 'map даёт новый массив, а записи без изменения остаются прежними.', { preserveInputs: true, freshResult: 'shallow' }),
    exercise('immutable-edit-log', 'Проверка ссылок в истории редактирования', 'challenge', 'Создайте обновлённую копию state с новым profile.name. Верните в result объект { oldName, newName, freshRoot, freshProfile, sharedItems }, вычислив флаги из сравнения копии и state. Вход не меняйте.',
      ['Путь до изменяемого поля копируется.', 'Ветка items переиспользуется.'],
      [fixture({ state: { profile: { name: 'Аня' }, items: [1] }, name: 'Ира' }, { oldName: 'Аня', newName: 'Ира', freshRoot: true, freshProfile: true, sharedItems: true }), fixture({ state: { profile: { name: 'A' }, items: [] }, name: 'A' }, { oldName: 'A', newName: 'A', freshRoot: true, freshProfile: true, sharedItems: true }), fixture({ state: { profile: { name: '' }, items: [false, 0] }, name: '' }, { oldName: '', newName: '', freshRoot: true, freshProfile: true, sharedItems: true })],
      'const next = { ...state, profile: { ...state.profile, name } }\nconst result = { oldName: state.profile.name, newName: next.profile.name, freshRoot: next !== state, freshProfile: next.profile !== state.profile, sharedItems: next.items === state.items }',
      'Сравнения показывают точную границу обновления.', { preserveInputs: true }),
  ],
}
