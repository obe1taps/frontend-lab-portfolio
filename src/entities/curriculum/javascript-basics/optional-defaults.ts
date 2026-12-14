import { advancedRef, basicRef, fixture, open, type JavaScriptTopic } from '../javascript-expansion'
import { exercise, multiple, output, section, single } from '../material'

export const optionalDefaults: JavaScriptTopic = {
  lesson: {
    id: 'optional-defaults', status: 'ready', title: 'Опциональный доступ и значения по умолчанию',
    description: 'Читайте вложенные данные, сохраняя различие между отсутствием и допустимым значением.',
    difficulty: 'basic', durationMinutes: 24, keywords: ['optional chaining', 'nullish', 'fallback', 'null', 'необязательное поле'],
    prerequisites: [basicRef('objects'), basicRef('type-conversion')], related: [basicRef('unpack-data'), advancedRef('copy-and-access')],
    objectives: ['Читать данные с необязательными ветками.', 'Различать ??, || и значение шаблона.', 'Сохранять допустимые ноль, false и пустую строку.'],
    sections: [
      section('object-guard', 'Сначала явно проверяем доступность', 'Если профиль доступен не всегда, чтение profile.settings.theme может вызвать TypeError. В базе сначала проверяют, что нужная ветка существует. В JSON после валидации формы данных можно применить ?. в каждом месте, где возможен null или undefined. Короткое замыкание вернёт undefined и пропустит дальнейшее чтение непрерывной цепочки.',
        ['Название темы для неизвестного профиля', "const profile = null\nlet label = 'Системная'\nif (profile != null && profile.settings != null && profile.settings.theme != null) {\n  label = profile.settings.theme\n}\nconsole.log(label) // Системная", 'Сравнение с null здесь намеренно включает undefined.', 'Связка && прекращает вычисление после первой ложной проверки.']),
      section('defaults', 'Отсутствие и ложные значения', '?? применяет запасное значение только к null и undefined. || выбирает запасной вариант при любом falsy, включая 0, false и пустую строку. Шаблон деструктуризации реагирует только на undefined. Подбирайте оператор после решения, какие значения имеют смысл в вашем интерфейсе.',
        ['Сохраняем число непрочитанных', 'const response = { counter: { unread: 0 } }\nconst unread = response.counter?.unread ?? 10\nconsole.log(unread) // 0', '?. защищает доступ к ветке counter.', 'Ноль означает отсутствие непрочитанных, поэтому значение 10 не применяется.']),
      section('chain', 'Границы цепочки и проверка формы', 'Запись item?.[key] безопасно читает вычисляемый ключ, если item может отсутствовать. Скобки вокруг (item?.details) заканчивают непрерывную цепочку, следующий .name снова обычный доступ. Оператор не подтверждает, что сервер прислал ожидаемый тип. Например, вывод счётчика всё равно требует проверенного числа.',
        ['Показываем выбранную колонку', "const columns = null\nconst active = 'size'\nconst label = columns?.[active]?.title ?? 'Без названия'\nconsole.log(label) // Без названия", 'Обе возможные отсутствующие ветки защищены.', 'Левый результат undefined заменяется текстом после ??.']),
    ],
    mistakes: [{ title: 'Заменять допустимый ноль через ||', explanation: 'Если 0 и false имеют смысл, используйте проверку отсутствия или ??.' }, { title: 'Продолжать обычный доступ после скобок', explanation: 'Скобки завершают короткое замыкание. Защитите следующий участок цепи отдельно.' }],
    cheatSheet: ['?. защищает только от null и undefined.', '?? сохраняет остальные значения, включая falsy.', 'Безопасный доступ и валидация данных решают разные задачи.'],
    questions: [
      output('boolean-default', 'Что выведет выбор флага?', 'const settings = { compact: false }\nconsole.log(settings.compact ?? true)', ['true', 'false', 'undefined', 'null'], 1, 'false не представляет отсутствие значения.'),
      output('missing-branch', 'Какое значение напечатает короткое замыкание?', 'const settings = null\nconsole.log(settings?.theme)', ['null', 'false', 'undefined', '0'], 2, 'Отсутствующая основа опциональной цепочки приводит к undefined.'),
      multiple('kept-values', 'Какие значения останутся вместо запасного 7 при value ?? 7?', ['0', 'null', 'false', 'undefined'], [0, 2], 'Только null и undefined активируют подстановку.'),
      single('broken-chain', 'Как безопасно прочитать name, если profile и details могут отсутствовать?', ['profile?.details.name', '(profile?.details).name', 'profile.details?.name', 'profile?.details?.name'], 3, 'Проверяются обе отсутствующие ветки.'),
      single('server-type', 'Гарантирует ли response?.page, что page — число?', ['Да, если поле называется page', 'Да, при отсутствии ошибки', 'Нет, оператор проверяет отсутствие response', 'Нет, результат всегда строка'], 2, 'Для контракта данных нужна проверка типа или валидация на границе.'),
    ],
    interview: [
      open('Что выберете для сохранённой настройки с допустимым false и почему?', 'Если запасное значение нужно лишь при отсутствии настройки, используйте ?? или явное сравнение с null и undefined. Логическое || заменит false.', ['Проверьте примеры true, false и отсутствующий ключ.'], 'Заменять допустимый ноль через ||'),
      open('Почему (data?.user).name может бросить ошибку даже при использовании optional chaining?', 'Скобки завершили цепочку. Снаружи name читается обычным способом, поэтому при undefined возникнет TypeError.', ['Предложите выражение, безопасное также при null в user.'], 'Продолжать обычный доступ после скобок'),
    ],
    sources: [{ label: 'MDN · Optional chaining', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining' }, { label: 'MDN · Nullish coalescing', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing' }],
  },
  tasks: [
    exercise('optional-notification-count', 'Счётчик панели уведомлений', 'beginner', 'Из profile прочитайте preferences.unread. Если profile, preferences или unread отсутствует либо равно null, верните fallback. Ноль сохраните. Запишите значение в result.',
      ['Обе ветки могут отсутствовать.', 'Ноль допустим.'],
      [fixture({ profile: { preferences: { unread: 0 } }, fallback: 8 }, 0), fixture({ profile: null, fallback: 8 }, 8), fixture({ profile: { preferences: null }, fallback: 2 }, 2), fixture({ profile: { preferences: { unread: 4 } }, fallback: 8 }, 4)],
      'const result = profile?.preferences?.unread ?? fallback', 'Цепочка безопасно читает значение, а запасной вариант применяется только к отсутствию.'),
    exercise('optional-feature-flag', 'Флаг каталога по ключу', 'basic', 'Прочитайте объект config.flags по ключу feature. Если значение не задано или равно null, используйте defaultFlag. Верните флаг в result.',
      ['Доступ зависит от ключа feature.', 'false считается настройкой.'],
      [fixture({ config: { flags: { compact: false } }, feature: 'compact', defaultFlag: true }, false), fixture({ config: { flags: { search: true } }, feature: 'search', defaultFlag: false }, true), fixture({ config: { flags: null }, feature: 'search', defaultFlag: false }, false), fixture({ config: { flags: {} }, feature: 'compact', defaultFlag: true }, true)],
      'const result = config?.flags?.[feature] ?? defaultFlag', 'В квадратных скобках вычисляется имя настройки.'),
    exercise('optional-order-view', 'Представление неполного заказа', 'challenge', 'Соберите result с полями name и discount. Из order.customer.name берите даже пустую строку, при отсутствии используйте «Гость». Из order.discount берите даже 0, при отсутствии используйте standard. Каждое правило применяется отдельно.',
      ['Имя и скидка вычисляются независимо.', 'Возможен null вместо всей записи.'],
      [fixture({ order: { customer: { name: '' }, discount: 0 }, standard: 5 }, { name: '', discount: 0 }), fixture({ order: null, standard: 5 }, { name: 'Гость', discount: 5 }), fixture({ order: { customer: null, discount: 2 }, standard: 5 }, { name: 'Гость', discount: 2 }), fixture({ order: { customer: { name: 'Ира' } }, standard: 7 }, { name: 'Ира', discount: 7 })],
      "const result = { name: order?.customer?.name ?? 'Гость', discount: order?.discount ?? standard }",
      'Каждое поле имеет свой путь и собственное правило подстановки.', { preserveInputs: true }),
  ],
}
