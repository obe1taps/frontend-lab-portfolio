import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'generics-utilities', status: 'ready', order: 4, title: 'Generics и вывод параметров типа',
  description: 'Связывайте вход, колбэк и возвращаемый тип и выбирайте, когда нужен параметр типа.',
  durationMinutes: 27, difficulty: 'challenge', keywords: ['generic', 'generics', 'обобщённый тип', 'keyof', 'typeof', 'utility types', 'Partial', 'Pick', 'Omit', 'Record', 'Readonly', 'Awaited'],
  objectives: ['Связывать тип результата с типом входа.', 'Прослеживать вывод одного и двух параметров типа.', 'Применять существующие обобщённые типы и узнавать связанные операции.'],
  sections: [
    markupSection('typescript', 'generic', 'Параметр типа сохраняет информацию', 'В сигнатуре first<T> параметр T связывает тип элемента входного массива и возвращаемое значение. Каждый вызов может вывести свой T. Если бы функция принимала unknown[] и возвращала unknown, вызывающий код потерял бы знание об элементе. Когда для обработки нужен специальный набор полей, добавляют ограничение. Оно разбирается в следующем уроке.', [
      'Читаем первый элемент произвольного списка', "function first<T>(items: readonly T[]): T | undefined {\n  return items.at(0)\n}\nconst text = first(['чай', 'кофе'])\nconst count = first([1, 2, 3])\nconst empty = first<string>([])",
      'Один вызов выводит тип строки, другой — числа.', 'undefined остаётся возможным для пустого списка.',
    ]),
    markupSection('typescript', 'keyof', 'Принимаем операцию над значением', 'Общий контейнер может передать значение тому, кто умеет его читать. Контейнеру достаточно знать T. Если нужна работа по имени поля, в самопроверке встретятся краткие обозначения: keyof T даёт ключи, typeof извлекает тип значения, T[K] даёт тип поля. Сигнатуры для динамических ключей и их границы разбираются отдельно.', [
      'Обработчик выбранной записи', "type Selection<T> = { value: T; onSelect: (value: T) => void }\nfunction select<T>(choice: Selection<T>): void {\n  choice.onSelect(choice.value)\n}\nselect({ value: { id: 4, title: 'Грид' }, onSelect: (row) => console.log(row.title) })",
      'Компилятор выводит T из value.', 'Обработчик получает ту же форму и может читать title. Сам контейнер не предполагает, что у любого T есть title.',
    ]),
    markupSection('typescript', 'utilities', 'Обобщённый тип как форма результата', 'Параметр типа бывает у модели данных, а не только у функции. Например, загруженный каталог и загруженный профиль могут использовать одну форму, если различается только содержимое. У встроенных утилит такой же синтаксис: Pick выбирает поля, Omit исключает их, Record описывает словарь. Их композиция и использование в патчах разбираются в уроке об утилитах.', [
      'Один контейнер для результатов двух загрузок', "type Cached<T> = { value: T; receivedAt: number }\nconst names: Cached<string[]> = { value: ['CSS'], receivedAt: 10 }\nconst total: Cached<number> = { value: 1, receivedAt: 10 }",
      'Поле receivedAt одинаково в обеих моделях.', 'Тип value зависит от переданного параметра, поэтому names.value и total.value имеют разные доступные операции.',
    ]),
    markupSection('typescript', "generic-transform", "Связь двух типов в функции преобразования", "Если входные и выходные данные различаются, опишите их отдельными параметрами типа. У функции преобразования источник определяет T, а возвращаемое колбэком значение определяет U. Пользователю обычно хватает вывода по аргументам. Generic полезен здесь потому, что сохраняет зависимости между входом, callback и результатом.", [
      "Подготовка подписей для рендера", "function mapRows<T, U>(rows: readonly T[], toView: (row: T) => U): U[] {\n  return rows.map(toView)\n}\nconst titles = mapRows([{ id: 7, name: 'CSS' }], (row) => row.name)",
      "По массиву компилятор выводит T как форму с id и name.",
      "Параметр row у callback получает тот же T. По строковому результату выводится U.",
      "На выходе string[], поэтому компоненту не нужна дополнительная аннотация.",
    ]),
  ],
  mistakes: [{ title: 'Добавлять generic без связи с другими частями сигнатуры', explanation: 'Если параметр типа не передаёт информацию между входом и результатом, простой тип обычно понятнее.' }, { title: 'Ожидать от Omit удаления свойства при выполнении', explanation: 'Omit изменяет только объявленную форму. Для очистки объекта нужны реальные операции JavaScript.' }],
  cheatSheet: ['T связывает типы частей сигнатуры.', 'keyof даёт ключи, T[K] — значения по ключам.', 'typeof в типе читает тип переменной.', 'Partial, Pick, Omit, Record и Readonly преобразуют описание типа.'],
  questions: [
    single('result', 'Почему first<T> полезнее first(items: any[])?', ['Сохраняет тип элемента в результате', 'Выполняется быстрее в браузере', 'Отменяет пустой список'], 0, 'Параметр T выводится из входа и остаётся в возвращаемом типе.'),
    single('keys', 'Как получить тип допустимых ключей Account?', ['keyof Account', 'typeof Account в JavaScript', 'Account.keys()'], 0, 'keyof применяется к типу.'),
    multiple('utility', 'Что верно для утилит?', ['Pick оставляет поля', 'Omit исключает поля из типа', 'Partial физически удаляет поля из объекта'], [0, 1], 'Все три утилиты работают на уровне типов.'),
    single('indexed', 'Что означает T[K] при известном ключе K?', ['Тип свойства K у T', 'Значение первого элемента', 'Консольный вывод ключа'], 0, 'Индексированный доступ выбирает тип свойства.'),
    single('record', 'Как описать { ru: string, en: string } через утилиту?', ['Record<"ru" | "en", string>', 'Pick<string, "ru">', 'Readonly<"ru">'], 0, 'Record связывает каждое перечисленное имя со строковым значением.'),
  ],
  interview: [{ question: 'Что даёт constraint T extends Shape?', answer: 'Тип T сохраняет точную форму входа и гарантирует доступность членов минимального Shape.' }, { question: 'Как использовать keyof и typeof вместе?', answer: 'keyof typeof config получает допустимые ключи из типа фактически объявленного config.' }],
  sources: [{ label: 'TypeScript · Generics', url: 'https://www.typescriptlang.org/docs/handbook/2/generics.html' }, { label: 'TypeScript · Utility Types', url: 'https://www.typescriptlang.org/docs/handbook/utility-types.html' }],
  prerequisites: [{ moduleId: 'typescript', lessonId: 'function-types' }],
  related: [{ moduleId: 'typescript', lessonId: 'generic-constraints' }, { moduleId: 'typescript', lessonId: 'type-queries' }, { moduleId: 'typescript', lessonId: 'utility-type-operations' }],
}
export const tasks = [
  { ...analysisExercise('ts-generic-pair', 'Обобщённая пара', 'beginner', 'Напишите функцию, возвращающую пару из двух значений одинакового типа. Используйте её со строками и с числами.', ['Тип исходного элемента не теряется.'], 'Тип T выводится отдельно при каждом вызове.', { language: 'typescript', code: "function pair<T>(a: T, b: T): [T, T] { return [a, b] }\nconst strings = pair<string>('a', 'b')\nconst numbers = pair<number>(1, 2)" }), hint: "Один параметр типа должен участвовать в обоих входах и обеих позициях результата." },
  { ...analysisExercise('ts-generic-field', 'Чтение свойства записи', 'basic', 'Типизируйте функцию чтения свойства произвольного объекта. Ключ должен принадлежать объекту, результат сохраняет тип выбранного свойства.', ['Нельзя передать произвольный ключ вне T.'], 'Ограничение связывает ключ с объектом, индексированный тип связывает результат с ключом.', { language: 'typescript', code: 'function read<T, K extends keyof T>(data: T, key: K): T[K] {\n  return data[key]\n}' }), hint: "Задайте тип ключа отдельно и ограничьте его допустимыми ключами записи." },
  { ...analysisExercise('ts-generic-patch', 'Разрешённое обновление профиля', 'challenge', 'Из типа Profile с id, name, email и role выведите тип патча, разрешающий необязательное обновление только name и email.', ['Патч допускает пустой объект.', 'id и role исключены из разрешённой формы.'], 'Сначала Pick оставляет доступные поля, затем Partial делает их необязательными.', { language: 'typescript', code: "type Profile = { id: number; name: string; email: string; role: string }\ntype ProfilePatch = Partial<Pick<Profile, 'name' | 'email'>>\nconst change: ProfilePatch = { name: 'Лена' }" }), hint: "Сначала определите, какие поля вообще можно обновлять, затем добавьте необязательность." },
]
