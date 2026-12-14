import type { ConsoleLine, ExecutionError } from '@/shared/lib/code-execution/protocol'
import type { TypeScriptReport } from '@/shared/lib/typescript-playground/protocol'
import { formatExerciseValue, type TaskCase } from './model'
import type { PracticeCaseResult } from './progress'

const guidance = 'Помоги мне понять ошибку. Сначала объясни проблему и направь меня к самостоятельному решению. Не показывай готовое решение, пока я сам не попрошу'

export function inputsText(fixture: TaskCase) {
  return Object.entries(fixture.inputs).map(([key, value]) => `${key} = ${formatExerciseValue(value)}`).join('\n') || 'Входных данных нет'
}

export function errorLabel(error: ExecutionError) {
  switch (error.reason) {
    case 'readonly': return 'Свойство или переменная доступны только для чтения'
    case 'constant': return 'Переназначение константы'
    case 'reference': return 'Переменная недоступна'
    case 'missing-result': return 'Не найден result'
    case 'range': return 'Недопустимое значение или глубина вызовов'
    case 'type': return 'Ошибка типа значения'
    case 'memory': return 'Превышен лимит памяти'
    case 'unsupported': return 'Возможность недоступна в среде задачи'
    case 'microtasks': return 'Превышен лимит микрозадач'
  }
  switch (error.kind) {
    case 'syntax': return 'Синтаксическая ошибка'
    case 'runtime': return 'Ошибка при выполнении'
    case 'timeout': return 'Превышен лимит времени'
    case 'environment': return 'Ошибка среды выполнения'
    case 'checker': return 'Ошибка настройки автопроверки'
    case 'platform': return 'Внутренняя ошибка запуска'
  }
}

export function errorHint(error: ExecutionError) {
  switch (error.reason) {
    case 'readonly': return 'Переменную, объявленную через const, нельзя переназначить. При записи в объект проверьте, доступно ли свойство для записи.'
    case 'constant': return 'Значение переменной, объявленной через const, нельзя заменить. Для переназначения используйте let.'
    case 'reference': return 'Проверьте написание имени, порядок объявления и область видимости.'
    case 'missing-result': return 'Запишите итог в переменную result на верхнем уровне решения.'
    case 'range': return 'Проверьте допустимый диапазон значений и условие выхода из рекурсии.'
    case 'type': return 'Сверьте тип значения с операцией. Проверьте отдельно null и undefined.'
    case 'memory': return 'Проверьте размер создаваемых коллекций и не растут ли они на каждой итерации.'
    case 'unsupported': return 'В вычислительной среде недоступны DOM, сеть, хранилища и браузерные таймеры.'
    case 'microtasks': return 'Проверьте, есть ли условие завершения у цепочки промисов.'
  }
  switch (error.kind) {
    case 'syntax': return 'Проверьте объявления, скобки и завершённость выражений.'
    case 'timeout': return 'Проверьте условие завершения цикла или цепочки вызовов.'
    case 'checker': return 'Результат задачи не оценён. Сообщение поможет проверить данные задания.'
    case 'platform': return 'Попробуйте запустить проверку ещё раз. Если сбой повторится, сохраните техническое сообщение.'
    case 'environment': return 'Среда не смогла завершить проверку в пределах доступных возможностей.'
    default: return 'Проверьте операцию в техническом сообщении и значения, которые к ней поступают.'
  }
}

export function createPracticePrompt(input: {
  topic: string; title: string; description: string; criteria: readonly string[];
  files?: readonly { fileName: string; value: string }[];
  typescript?: TypeScriptReport;
  code: string; cases: readonly { inputs: string; expected: string; result: PracticeCaseResult }[];
  errors: readonly ExecutionError[]; logs: readonly ConsoleLine[]; note?: string;
  runValue?: string
}) {
  const tests = input.cases.map(({ inputs, expected, result }, index) => [
    `Тест ${index + 1} · ${result.skipped ? 'пропущен' : result.passed ? 'пройден' : 'не пройден'}`,
    `Вход: ${inputs}`, `Ожидалось: ${expected}`,
    `Получено: ${result.actual ?? 'результата нет'}`,
    ...(result.mutated ? ['Исходные данные изменились.'] : []),
    ...(result.aliased ? ['Нужен отдельный массив или объект.'] : []),
    ...(result.promiseMismatch ? ['Ожидается промис.'] : []),
    ...(result.error ? [`${errorLabel(result.error)}: ${result.error.message}`] : []),
  ].join('\n'))
  const typed = input.typescript
  const typeIssues = typed && [...typed.diagnostics, ...typed.contracts.flatMap(({ issues }) => issues)]

  return [
    `Учебная тема: ${input.topic}\nЗадача: ${input.title}`,
    [input.description, ...input.criteria.map((line) => `- ${line}`)].join('\n'),
    input.files?.length ? input.files.map(({ fileName, value }) => `Файл ${fileName}:\n${value}`).join('\n\n')
      : `Мой код:\n${input.code}`,
    ...(typed ? [
      typed.passed ? 'Проверка типов пройдена.' : 'Обнаружены ошибки TypeScript.',
      ...typed.contracts.map(({ label, passed }) => `${label} — ${passed ? 'пройден' : 'не пройден'}`),
      ...(typeIssues ?? []).map((error) => `${error.file ?? ''} ${error.line ?? ''}:${error.column ?? ''} ${error.code} ${error.message}`.trim()),
    ] : []),
    `Результаты тестов:\n${input.note ? `${input.note}\n` : ''}${tests.join('\n\n') || 'Проверка ещё не запускалась.'}`,
    ...(input.runValue === undefined ? [] : [`Результат запуска: ${input.runValue}`]),
    ...input.errors.map((error) => `${errorLabel(error)}: ${error.message}`),
    ...input.logs.map((line) => `console.${line.level}: ${line.text}`),
    guidance,
  ].join('\n\n')
}
