import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'objects-unions', status: 'ready', order: 2, title: 'Типизация объектов и моделей каталога',
  description: 'Опишите данные карточки, подготовьте модель для компонента и разграничьте данные и состояние.',
  durationMinutes: 27, difficulty: 'basic', keywords: ['array', 'array types', 'типизация объекта', 'type', 'interface', 'union', 'intersection', 'optional property', 'readonly'],
  objectives: ['Определить обязательные данные карточки.', 'Преобразовать внешнюю форму в модель компонента.', 'Различать данные записи и состояние её загрузки.'],
  sections: [
    markupSection('typescript', 'records', 'Модель одной карточки', 'Начните с того, что экран должен показать у каждой записи. Для перехода к товару нужен id, для видимого заголовка — title. Подзаголовок может отсутствовать, поэтому компонент сам решает, чем заполнить это место. Из предыдущего урока понадобится тип массива, чтобы использовать одну форму для всех записей.', [
      'Карточки каталога', "interface Card {\n  id: number\n  title: string\n  subtitle?: string\n}\nconst cards: readonly Card[] = [{ id: 1, title: 'Чай' }]\nconst title = cards[0]?.subtitle ?? 'Без подзаголовка'",
      'В массиве есть карточка с id и title, но без subtitle.', 'Необязательная цепочка отдельно учитывает отсутствие карточки, а ?? подставляет подпись, когда данных нет.',
    ]),
    markupSection('typescript', 'aliases', 'Адаптер от данных каталога к карточке', 'Источник может называть поля иначе и хранить больше сведений, чем нужно компоненту. Опишите вход и выход двумя контрактами. Адаптер переименовывает поля и выбирает, какие значения увидит компонент. Подробный выбор между type и interface разбирается в отдельном уроке.', [
      'Переименовываем поля на границе компонента', "interface CatalogRecord { product_id: number; display_name: string; stock: number }\ntype CardView = { id: number; title: string; inStock: boolean }\nfunction toCard(record: CatalogRecord): CardView {\n  return { id: record.product_id, title: record.display_name, inStock: record.stock > 0 }\n}",
      'На входе уже проверенная запись с исходными именами полей.', 'На выходе компонент получает удобные имена и готовый флаг доступности. Проверка сырого JSON разбирается в уроке об API.',
    ]),
    markupSection('typescript', 'compose', 'Запись в каталоге и состояние экрана', 'Ревизия и название относятся к одной сохранённой записи, поэтому нужны вместе. У экрана иной договор: либо список получен, либо есть причина отказа. Это два решения о форме данных. Синтаксис & и | здесь показывает этот выбор. Проверки вариантов и конфликты свойств будут в отдельном уроке.', [
      'Поля записи нужны вместе, данные экрана зависят от состояния', "type Named = { name: string }\ntype Audited = { revision: number }\ntype CatalogRow = Named & Audited\ntype CatalogScreen = { status: 'ready'; rows: CatalogRow[] } | { status: 'error'; message: string }\nconst row: CatalogRow = { name: 'Курс', revision: 1 }\nconst screen: CatalogScreen = { status: 'ready', rows: [row] }",
      'У row есть сведения из обеих частей.', 'Готовый экран получает список проверенных записей. В ошибочном состоянии вместо списка передаётся сообщение.',
    ]),
    markupSection('typescript', "object-shape", "Минимальный вход для строки корзины", "Контракт компонента удобно выводить из его действий. Для отображения строки нужны название и количество, а для кнопки удаления — идентификатор. Общий объект корзины может хранить остаток, но расчёт подписи от него не зависит. Если название или количество станут необязательными, компоненту потребуется отдельное состояние для отсутствующего значения.", [
      "Данные для строки корзины", "type CartRow = { id: number; title: string; quantity: number }\nfunction cartRow({ title, quantity }: CartRow): string {\n  return title + ' × ' + quantity\n}\nconst detailed = { id: 8, title: 'Кофе', quantity: 0, stock: 12 }\nconst row = cartRow(detailed)",
      "CartRow требует три поля, доступные в компоненте.",
      "У detailed есть stock, но cartRow не использует его и принимает подходящую структуру.",
      "0 — обычное значение количества. Его смысл определяется правилами интерфейса.",
    ]),
  ],
  mistakes: [{ title: 'Присваивать optional значению обязательный тип без проверки', explanation: 'Чтение даёт возможный undefined. Уточните значение или задайте запасной вариант.' }, { title: 'Считать пересечение объединением', explanation: '& требует выполнить оба условия. Для альтернатив используйте |.' }],
  cheatSheet: ['[] и Array<T> типизируют список.', '? обозначает необязательное поле.', 'interface описывает расширяемую форму объекта, type даёт алиас любого типа.', '| — варианты, & — совместные требования.'],
  questions: [
    single('optional', 'Как объявить необязательный subtitle?', ['subtitle?: string', 'subtitle!: string', 'subtitle = always'], 0, '? разрешает отсутствие свойства.'),
    single('union', 'Что выражает A | B?', ['Подходит хотя бы один вариант', 'Обязательны обе формы', 'Массив A и B'], 0, '| объединяет варианты.'),
    multiple('forms', 'Чем можно описать форму объекта?', ['interface', 'type', 'let без объекта'], [0, 1], 'Оба способа задают структурный тип.'),
    single('intersection', 'Что требует { id: number } & { title: string }?', ['Оба свойства', 'Ровно одно свойство', 'Ни одного свойства'], 0, 'Пересечение объединяет обязательные требования.'),
    single('readonly', 'Замораживает ли readonly объект при выполнении?', ['Да', 'Нет, это ограничение проверки TypeScript', 'Только для массивов'], 1, 'Readonly не добавляет вызов Object.freeze.'),
  ],
  interview: [{ question: 'Когда type нужен вместо interface?', answer: 'Для объединения, пересечения, литерала, условного или другого вычисленного типа. Для простой формы оба подходят.' }, { question: 'Чем union отличается от intersection?', answer: 'Union допускает альтернативы. Intersection требует одновременного соответствия нескольким требованиям.' }],
  sources: [{ label: 'TypeScript · Everyday Types', url: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html' }, { label: 'TypeScript · Object Types', url: 'https://www.typescriptlang.org/docs/handbook/2/objects.html' }],
  prerequisites: [{ moduleId: 'typescript', lessonId: 'arrays-tuples' }],
  related: [{ moduleId: 'typescript', lessonId: 'aliases-interfaces' }, { moduleId: 'typescript', lessonId: 'union-intersection-types' }],
}
export const tasks = [
  { ...analysisExercise('ts-object-catalog', 'Массив карточек', 'beginner', 'Опишите карточку { id, title, description? } и массив карточек. Пример должен содержать карточку без описания.', ['id числовой.', 'Описание необязательно.'], 'Optional-поле позволяет создавать карточки без описания.', { language: 'typescript', code: "interface Card { id: number; title: string; description?: string }\nconst cards: Card[] = [{ id: 1, title: 'Курс' }]" }), hint: "Опишите поля карточки, которые присутствуют всегда, и одно необязательное поле." },
  { ...analysisExercise('ts-object-combine', 'Запись с аудитом', 'basic', 'Создайте тип записи, который одновременно требует текст name и номер revision. Объявите значение, удовлетворяющее обеим частям.', ['Использованы два требования.'], 'Пересечение требует наличие и имени, и номера ревизии.', { language: 'typescript', code: "type Named = { name: string }\ntype Audited = { revision: number }\nconst row: Named & Audited = { name: 'Тема', revision: 2 }" }), hint: "Разделите общие требования к строке и отдельное поле версии." },
  { ...analysisExercise('ts-object-load-alternative', 'Варианты ответа', 'challenge', 'Опишите две ветки ответа: success со списком чисел и error с сообщением. В одной ветке не должно требоваться поле другой.', ['Статус отличает варианты.', 'У каждой ветки свои обязательные поля.'], 'Объединение со статусом хранит формы отдельно и позволяет сузить их проверкой.', { language: 'typescript', code: "type ResponseData = { status: 'success'; items: number[] } | { status: 'error'; message: string }\nconst data: ResponseData = { status: 'success', items: [] }" }), hint: "Проверьте, должно ли у ошибочной ветки существовать поле items." },
]
