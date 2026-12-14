import type { ReadyLesson } from '../model'
import { exercise, multiple, output, section, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'prototypes-classes', status: 'ready', order: 6, title: 'Прототипы, наследование и классы',
  description: 'Прослеживайте поиск свойств и применяйте классы с понятными границами ответственности.',
  durationMinutes: 29, difficulty: 'challenge', keywords: ['прототип', 'prototype', 'inheritance', 'наследование', 'class', 'extends', 'super', 'constructor'],
  objectives: ['Различать собственные и найденные через прототип свойства.', 'Создавать экземпляры и разделяемые методы.', 'Вызывать родительские методы через super.'],
  sections: [
    section('chain', 'Как находится отсутствующее свойство', 'У объекта может быть ссылка на прототип. При чтении свойства JavaScript сначала ищет собственное поле, потом идёт по цепочке, пока поле не найдено или прототип не станет null. `Object.create(proto)` явно создаёт объект с указанным прототипом. hasOwn проверяет только первый уровень, in проверяет всю цепочку.', [
      'Используем базовые настройки как прототип', "const defaults = { theme: 'dark' }\nconst profile = Object.create(defaults)\nconsole.log(profile.theme) // dark\nconsole.log(Object.hasOwn(profile, 'theme')) // false\nprofile.theme = 'light'\nconsole.log(defaults.theme) // dark",
      'До записи theme найден в прототипе.', 'Обычное присваивание создаёт собственное поле, скрывающее доступное для записи свойство прототипа.',
    ]),
    section('class', 'Конструктор и разделяемый метод', 'class задаёт способ создания объектов. new создаёт экземпляр и вызывает constructor, где обычно появляются поля экземпляра. Обычные методы класса находятся на prototype и не копируются отдельно в каждый объект. Статический метод читается на самом классе. Для простых данных можно обойтись функциями и объектами без класса.', [
      'Создаём счётчик с состоянием', 'class Counter {\n  constructor(start) { this.value = start }\n  increment() { this.value += 1; return this.value }\n}\nconst a = new Counter(0)\nconst b = new Counter(8)\nconsole.log(a.increment()) // 1\nconsole.log(b.increment()) // 9\nconsole.log(a.increment === b.increment) // true',
      'Конструктор задаёт отдельное value для каждой записи.', 'Экземпляры обращаются к одной функции increment из прототипа.',
    ]),
    section('inherit', 'extends и доступ к родительскому поведению', 'extends связывает прототип производного класса с прототипом базового. Если объявлен свой constructor, вызовите super(...) до первого обращения к this. Переопределённый метод может вызвать родительское поведение через super.method(). Такой подход полезен для нескольких вариантов общего контракта, но вложенный объект или делегирование функции часто проще для независимых возможностей.', [
      'Добавляем признак важной заметки', "class Note {\n  constructor(title) { this.title = title }\n  label() { return this.title }\n}\nclass Pinned extends Note {\n  label() { return '★ ' + super.label() }\n}\nconsole.log(new Pinned('План').label()) // ★ План",
      'Производный класс без своего конструктора использует родительский способ создания.', 'super.label() читает исходную подпись на том же экземпляре.',
    ]),
  ],
  mistakes: [{ title: 'Путать instance.prototype и прототип экземпляра', explanation: 'Общий объект методов обычно хранится в Class.prototype. Связь экземпляра с прототипом читается Object.getPrototypeOf(instance).' }, { title: 'Обращаться к this раньше super в производном constructor', explanation: 'Инициализация экземпляра в таком конструкторе ещё не завершена. Вызовите super первым.' }],
  cheatSheet: ['Чтение свойства идёт по цепочке прототипов.', 'hasOwn проверяет собственные поля.', 'Обычные методы class хранятся на prototype.', 'extends связывает классы, super вызывает базовое поведение.'],
  questions: [
    output('lookup', 'Что получится?', "const item = Object.create({ state: 'new' })\nconsole.log(item.state)", ['new', 'undefined', 'null'], 0, 'При отсутствии своего поля поиск переходит к прототипу.'),
    output('own', 'Что выведет код?', 'const item = Object.create({ stock: 2 })\nitem.stock = 0\nconsole.log(Object.hasOwn(item, "stock"))', ['true', 'false', '0'], 0, 'Присваивание создало собственное поле stock.'),
    multiple('locations', 'Что верно об обычном методе класса?', ['Он расположен на prototype', 'Разные экземпляры могут разделять его функцию', 'Он автоматически получает привязанный this при извлечении'], [0, 1], 'Обычные методы общие. При извлечении получатель теряется.'),
    single('super', 'Что делает super() в производном конструкторе?', ['Вызывает базовый конструктор', 'Удаляет прототип', 'Запускает любой переопределённый метод'], 0, 'super() даёт базовому классу создать и инициализировать экземпляр.'),
    single('members', 'Где ищется статический метод класса?', ['На классе', 'Как обычное поле у каждого экземпляра', 'Только на globalThis'], 0, 'Статические члены принадлежат конструктору класса.'),
  ],
  interview: [{ question: 'Как in отличается от Object.hasOwn?', answer: 'in проверяет наличие и через прототип, hasOwn только собственные свойства объекта.' }, { question: 'Почему экземпляры не дублируют обычный метод класса?', answer: 'Метод записан на Class.prototype, и каждый экземпляр находит его через общую цепочку.' }],
  sources: [{ label: 'MDN · Цепочка прототипов', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain' }, { label: 'MDN · Классы', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes' }],
  related: [{ moduleId: 'javascript-basics', lessonId: 'objects' }, { moduleId: 'javascript-advanced', lessonId: 'this-binding' }],
}
export const tasks = [
  exercise('proto-default-layout', 'Наследуемый макет', 'beginner', 'Создайте объект настроек, который читает layout из defaults через прототип. В result положите прочитанное значение.', ['Значение не записывается как своё поле.'], [
    { inputs: { defaults: { layout: 'grid' } }, expected: 'grid' }, { inputs: { defaults: {} }, expected: undefined },
  ], 'const config = Object.create(defaults)\nconst result = config.layout', 'При отсутствии своего поля читается значение прототипа.'),
  exercise('class-stock-counter', 'Счётчик остатков', 'basic', 'Создайте класс остатка с начальным stock и методом списания amount. Для этой задачи отрицательный остаток разрешён. Запишите итог в result.', ['Метод работает с полем экземпляра.'], [
    { inputs: { stock: 4, amount: 2 }, expected: 2 }, { inputs: { stock: 0, amount: 1 }, expected: -1 },
  ], 'class Inventory {\n  constructor(stock) { this.stock = stock }\n  take(count) { this.stock -= count; return this.stock }\n}\nconst result = new Inventory(stock).take(amount)', 'Конструктор создаёт независимое состояние, метод изменяет его у получателя.'),
  exercise('class-title-badge', 'Отдельный вид закреплённой карточки', 'challenge', 'Опишите базовую карточку с display, возвращающим title. Производная карточка должна добавлять badge перед подписью базового класса. Подпись сохраняйте без изменений.', ['Производный метод использует базовый display.'], [
    { inputs: { title: 'План', badge: '★ ' }, expected: '★ План' }, { inputs: { title: '', badge: '#' }, expected: '#' },
  ], 'class Card {\n  constructor(title) { this.title = title }\n  display() { return this.title }\n}\nclass Badged extends Card {\n  display() { return badge + super.display() }\n}\nconst result = new Badged(title).display()', 'При наследовании базовый метод работает на том же экземпляре.'),
]
