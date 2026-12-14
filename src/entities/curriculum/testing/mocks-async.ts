import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'mocks-async', status: 'ready', order: 2, title: 'Моки, spies и асинхронные тесты',
  description: 'Контролируйте внешние зависимости и дожидайтесь результата без случайных пауз.',
  durationMinutes: 26, difficulty: 'basic', keywords: ['mock', 'мок', 'spy', 'vi.fn', 'vi.spyOn', 'jest.fn', 'async test', 'resolves', 'rejects', 'fake timers'],
  objectives: ['Выбирать заглушку и наблюдатель по назначению.', 'Восстанавливать подменённые методы.', 'Не завершать тест раньше асинхронного утверждения.'],
  sections: [
    markupSection('typescript', 'fake', 'Подмена зависимости', 'Мок помогает создать управляемую реализацию и записывает её вызовы. В Vitest vi.fn, в Jest jest.fn создают тестовые функции. Передавайте подмену на границе, например вместо сети, а предметную логику оставляйте настоящей. Полностью подменив само проверяемое поведение, вы рискуете проверить только написанную заглушку.', [
      'Подтверждаем запись через переданный адаптер', "import { expect, it, vi } from 'vitest'\nfunction logClick(record: (name: string) => void) { record('clicked') }\nit('записывает событие', () => {\n  const record = vi.fn()\n  logClick(record)\n  expect(record).toHaveBeenCalledWith('clicked')\n})",
      'Адаптер заменён наблюдаемой функцией.', 'Проверяется аргумент реального вызова.',
    ]),
    markupSection('typescript', 'spy', 'Наблюдение за методом', 'vi.spyOn и jest.spyOn перехватывают вызовы существующего свойства. Наблюдатель может сохранить исходное поведение или подменить реализацию. После проверки восстановите метод. mockClear стирает историю вызовов, а mockRestore возвращает исходный метод у spy. Не смешивайте эти задачи.', [
      'Фиксируем вызов без потери исходного действия', "import { expect, it, vi } from 'vitest'\nit('использует formatter', () => {\n  const api = { format: (value: number) => String(value) }\n  const spy = vi.spyOn(api, 'format')\n  try {\n    expect(api.format(7)).toBe('7')\n    expect(spy).toHaveBeenCalledTimes(1)\n  } finally { spy.mockRestore() }\n})",
      'Исходная функция возвращает строку.', 'Spy записывает вызов и восстанавливается после проверки.',
    ]),
    markupSection('typescript', 'wait', 'Асинхронный исход и время', 'Тест должен вернуть промис или дождаться его через await. Проверки resolves и rejects тоже нужно ожидать. Иначе раннер может завершить тест раньше. Когда поведение связано с таймером, используйте управляемое время и верните настоящие таймеры после проверки. Для UI ожидайте наблюдаемое состояние, а не произвольную задержку.', [
      'Проверяем успешный ответ и отказ', "import { expect, it } from 'vitest'\nasync function load(ok: boolean) {\n  if (!ok) throw new Error('offline')\n  return 'ready'\n}\nit('поддерживает оба исхода', async () => {\n  await expect(load(true)).resolves.toBe('ready')\n  await expect(load(false)).rejects.toThrow('offline')\n})",
      'Тест ждёт каждого исхода перед завершением.', 'Ожидаемая ошибка проверяется как часть поведения.',
    ]),
  ],
  mistakes: [{ title: 'Забыть await перед rejects', explanation: 'Раннер может завершить тест раньше результата. Дождитесь утверждения или верните его промис.' }, { title: 'Оставить подмену следующему тесту', explanation: 'Восстанавливайте spies и таймеры. Скрытая связь тестов порождает зависимость от порядка.' }],
  cheatSheet: ['vi.fn создаёт управляемую функцию.', 'spyOn наблюдает существующий метод.', 'Очистка истории и восстановление метода различаются.', 'Ждите результат вместо случайной паузы.'],
  questions: [
    single('stub', 'Что создаёт vi.fn()?', ['Подконтрольную тесту функцию', 'Новый браузер', 'Настоящий сервер'], 0, 'Можно задать реализацию, результат и проверять вызовы.'),
    single('spy', 'Что подходит для перехвата существующего метода с сохранением поведения?', ['spyOn', 'toBe', 'JSON.stringify'], 0, 'Наблюдатель регистрирует вызовы метода.'),
    multiple('await', 'Как не завершить асинхронный тест раньше проверки?', ['await на ожидании', 'Возврат промиса тестом', 'Фиксированная пауза в случайном месте'], [0, 1], 'Раннер должна уведомить возвращённая асинхронная работа.'),
    single('restore', 'Что нужно сделать с подменённым методом после теста?', ['Восстановить', 'Скрыть через CSS', 'Всегда оставить следующим тестам'], 0, 'Изоляция делает тесты независимыми от порядка.'),
    single('reject', 'Чем проверить ожидаемый отказ промиса?', ['await expect(promise).rejects...', 'expect(promise).toBe(false)', 'console.log'], 0, 'rejects преобразует отказ в условие утверждения.'),
  ],
  interview: [{ question: 'Чем spy отличается от обычного мока?', answer: 'Spy наблюдает существующий метод и может сохранить его поведение. Мок-функция обычно создаётся как самостоятельная подмена.' }, { question: 'Почему нежелательны фиксированные паузы в тестах?', answer: 'Они смешивают ожидание результата со скоростью окружения. Управляемые таймеры или ожидание нужного исхода надёжнее.' }],
  sources: [{ label: 'Vitest · Mocking', url: 'https://vitest.dev/guide/mocking.html' }, { label: 'Jest · Асинхронный код', url: 'https://jestjs.io/docs/asynchronous' }],
  related: [{ moduleId: 'testing', lessonId: 'test-basics' }, { moduleId: 'javascript-advanced', lessonId: 'promises-async' }],
}
export const tasks = [
  analysisExercise('test-mock-logger', 'Аргумент внешнего действия', 'beginner', 'Проверьте, что функция load посылает лог «ready» в переданный адаптер.', ['Проверен аргумент вызова.'], 'Тестируем реальную функцию, а внешний адаптер заменяем наблюдаемым.', { language: 'typescript', code: "import { expect, it, vi } from 'vitest'\nfunction load(log: (text: string) => void) { log('ready') }\nit('сообщает об успехе', () => { const log = vi.fn(); load(log); expect(log).toHaveBeenCalledWith('ready') })" }),
  analysisExercise('test-async-failure', 'Ожидаемый отказ', 'basic', 'Напишите проверку промиса, отклоняющегося Error("offline"). Тест должен дождаться утверждения.', ['Используется await или возвращается промис.'], 'rejects создаёт асинхронное ожидание ошибки и должно завершиться до теста.', { language: 'typescript', code: "import { expect, it } from 'vitest'\nit('видит отказ сети', async () => { await expect(Promise.reject(new Error('offline'))).rejects.toThrow('offline') })" }),
  analysisExercise('test-mock-leak', 'Тест ломается только после соседнего', 'challenge', 'Один тест подменяет Date.now через spy. Тест проходит отдельно, но соседние получают тот же фиктивный результат. Как найти причину и исправить?', ['Подмена восстанавливается независимо от успеха теста.'], 'Сохраните spy и восстановите через mockRestore в finally либо afterEach. Очистка истории вызовов сама не возвращает исходную функцию.'),
]
