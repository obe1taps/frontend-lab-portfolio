import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'function-types', status: 'ready', order: 3, title: 'Типизация функций и async-операций',
  description: 'Опишите обязательные и необязательные параметры, callbacks и результаты промисов.',
  durationMinutes: 23, difficulty: 'basic', keywords: ['функция', 'function types', 'optional parameters', 'default parameter', 'callback', 'Promise', 'async', 'await'],
  objectives: ['Выбирать тип возвращаемого значения.', 'Использовать необязательный параметр без ошибок undefined.', 'Типизировать результат async-функции.'],
  sections: [
    markupSection('typescript', 'signature', 'Сигнатуры и функции как значения', 'Сигнатура описывает параметры и результат. В типе `(value: number) => string` стрелка относится к описанию функции. Такое ограничение полезно при передаче форматтера, обработчика или параметра конфигурации. В самой реализации тип результата часто выводится. Явный результат помогает поддерживать контракт публичной функции при изменениях.', [
      'Расчёт и форматирование разделены', "type Format = (amount: number) => string\nfunction label(price: number, format: Format): string {\n  return format(price)\n}\nconst title = label(120, amount => amount + ' ₽')",
      'format должен принимать число.', 'Возврат подписи проверяется как строка.',
    ]),
    markupSection('typescript', 'optional', 'Опциональные аргументы и значения по умолчанию', '`separator?: string` позволяет не передавать разделитель. Внутри функции он имеет тип string | undefined. При значении по умолчанию, например separator = " / ", параметр может быть пропущен, а тело получает заполненное значение. Обязательный параметр нельзя ставить после опционального. Если набор передаётся как rest, опишите массив, например ...items: number[].', [
      'Подпись двух полей', "function joinLabels(first: string, second: string, separator = ' / '): string {\n  return first + separator + second\n}\nconst compact = joinLabels('Каталог', 'Чай')",
      'Вызов без третьего аргумента получает разделитель по умолчанию.', 'Оба основных значения обязательны.',
    ]),
    markupSection('typescript', 'async', 'Результат Promise<T>', 'async-функция возвращает Promise. В Promise<T> параметр T обозначает значение успешного завершения. await извлекает это значение внутри async-функции. Тип Promise не перечисляет возможные причины отклонения, поэтому ошибок не стоит считать частью успешных данных без явного контракта. Обработчик catch должен проверять неизвестную ошибку.', [
      'Ожидаем типизированный ответ', "async function loadName(): Promise<string> {\n  return 'Лена'\n}\nasync function caption(): Promise<string> {\n  const name = await loadName()\n  return 'Профиль: ' + name\n}",
      'loadName возвращает промис со строкой.', 'await даёт строку и позволяет собрать результат другой async-функции.',
    ]),
    markupSection('typescript', "contextual-callbacks", "Контекстный вывод параметров", "У функции есть параметры на входе и результат на выходе. Необязательный параметр означает, что вызывающий код может его не передать. Параметр со значением по умолчанию тоже можно опустить, а в теле после подстановки переменная имеет определённое значение. В колбэке многие типы выводятся по договору функции, куда его передали. Подпись async всегда отражает Promise, даже если в теле return выглядит как обычное значение.", [
      "Форматирование набора цен", "type FormatPrice = (price: number) => string\nfunction priceLabels(prices: readonly number[], format: FormatPrice): string[] {\n  return prices.map(format)\n}\nconst labels = priceLabels([0, 199], (price) => price.toFixed(2) + ' ₽')\n// price выводится как number по сигнатуре FormatPrice.",
      "prices читается без изменений.",
      "Функция format связывает один числовой аргумент со строковым результатом.",
      "Контекст вывел тип price у переданного колбэка без повторной аннотации.",
    ]),
  ],
  mistakes: [{ title: 'Указать string вместо Promise<string> у async', explanation: 'Любой нормальный возврат async-функции заворачивается в промис. Аннотация должна отражать это.' }, { title: 'Использовать опциональный параметр как обязательный', explanation: 'До проверки или подстановки TypeScript видит возможный undefined.' }],
  cheatSheet: ['Сигнатура описывает входы и выходы.', '? разрешает пропустить аргумент.', 'Дефолт задаёт значение для undefined.', 'async → Promise<T>, await → успешное T.'],
  questions: [
    single('async-type', 'Как типизировать асинхронную функцию, возвращающую строку?', ['string', 'Promise<string>', 'Array<string>'], 1, 'async оборачивает строку в промис.'),
    single('optional', 'Какое значение возможно у необязательного параметра внутри функции?', ['undefined', 'Обязательно null', 'Только пустая строка'], 0, 'Пропущенное значение равно undefined.'),
    multiple('callbacks', 'Что задаёт тип (amount: number) => string?', ['Тип аргумента number', 'Тип результата string', 'Конкретное тело функции'], [0, 1], 'Сигнатура описывает контракт, а реализация остаётся свободной.'),
    single('await', 'Какой тип у await value, если value — Promise<number>?', ['Promise<number>', 'number', 'unknown'], 1, 'await получает успешное числовое значение.'),
    single('default', 'Где параметр с дефолтом полезнее голого optional?', ['Когда внутри требуется гарантированное запасное значение', 'Когда нельзя принять undefined нигде', 'Когда функции нет тела'], 0, 'Подстановка применяется в начале вызова.'),
  ],
  interview: [{ question: 'Зачем явно типизировать результат функции?', answer: 'Это фиксирует контракт и помогает заметить случайную выдачу другой формы данных после изменений.' }, { question: 'Можно ли вывести тип ошибки из Promise<T>?', answer: 'T описывает успех. Модель ошибки нужно задать отдельно либо проверить пойманную причину.' }],
  sources: [{ label: 'TypeScript · More on Functions', url: 'https://www.typescriptlang.org/docs/handbook/2/functions.html' }, { label: 'TypeScript · Everyday Types', url: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html' }],
  related: [{ moduleId: 'typescript', lessonId: 'objects-unions' }, { moduleId: 'javascript-advanced', lessonId: 'promises-async' }],
}
export const tasks = [
  { ...analysisExercise('ts-fn-optional-suffix', 'Подпись с суффиксом', 'beginner', 'Типизируйте функцию, которая принимает имя и необязательный суффикс. При пропуске суффикса подпись должна быть равна имени.', ['Не читается неопределённый параметр как строка.'], 'Дефолт позволяет вызывать с одним аргументом и даёт строку внутри.', { language: 'typescript', code: "function label(name: string, suffix = ''): string {\n  return name + suffix\n}" }), hint: "Отделите отсутствие второго аргумента от того, что он содержит пустую строку." },
  { ...analysisExercise('ts-fn-custom-format', 'Тип валютного форматтера', 'basic', 'Опишите тип callback, который превращает цену в строку, и функцию, использующую его для вычисления подписи.', ['Callback получает число, внешний результат строковый.'], 'Тип функции защищает обе стороны договора.', { language: 'typescript', code: 'type Formatter = (value: number) => string\nfunction showPrice(value: number, format: Formatter): string {\n  return format(value)\n}' }), hint: "Вынесите контракт колбэка в тип и передайте ему исходную цену." },
  { ...analysisExercise('ts-fn-async-order', 'Асинхронная подпись заказа', 'challenge', 'Напишите async-функцию, которая ожидает Promise<number> с id и формирует текст подписи. Задайте явный тип результата.', ['Значение извлекается через await.', 'Результат функции — промис строки.'], 'Внутри ожидание даёт число, а async заворачивает возвращённую строку в промис.', { language: 'typescript', code: "async function title(id: Promise<number>): Promise<string> {\n  return 'Заказ ' + await id\n}" }), hint: "Запишите тип промиса в сигнатуре, затем получите число до формирования строки." },
]
