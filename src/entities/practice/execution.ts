import type { ExecutionRequest } from '@/shared/lib/code-execution/protocol'
import type { Snapshot } from '@/shared/lib/code-execution/values'
import { formatExerciseValue, getTaskStarter, type CodeTaskMaterial, type ExerciseValue, type PracticeTask } from './model'
import { getPlaygroundTask } from './playground-catalog'
import { getTypeScriptTask } from './typescript-catalog'

const languages = {
  typescript: ['typescript', 'solution.ts'],
  tsx: ['typescript', 'solution.tsx'],
  xml: ['html', 'index.html'], css: ['css', 'styles.css'], bash: ['shell', 'commands.sh'], yaml: ['yaml', 'solution.yml'],
} as const

const needsBrowser = new Set([
  'dom-literal-badge', 'dom-class-lookup', 'dom-delegate-click', 'debounce-latest-input', 'debounce-cancel-draft',
])

export function canAutoCheck(task: PracticeTask): task is PracticeTask & CodeTaskMaterial {
  return task.kind !== 'analysis' && !needsBrowser.has(task.id)
}

export function automaticCaseCount(task: PracticeTask) {
  const typed = getTypeScriptTask(task.id)
  if (typed) return typed.checks.length + (typed.runtime?.cases.length ?? 0)
  return canAutoCheck(task) ? task.cases.length : getPlaygroundTask(task.id)?.checks.length ?? 0
}

export function getPracticeFormat(task: PracticeTask) {
  const typed = getTypeScriptTask(task.id)
  if (typed) return {
    fileName: typed.entryFile ?? 'solution.ts', language: 'typescript',
    label: typed.label ?? (typed.runtime ? 'TypeScript · типы и выполнение' : 'TypeScript · проверка типов'),
  }
  const playground = getPlaygroundTask(task.id)
  if (playground) {
    const subject = task.moduleId === 'html' ? 'HTML' : 'CSS'
    const method = !playground.checks.length ? 'предпросмотр и ручная проверка'
      : playground.manual ? 'комбинированная проверка' : 'автоматическая проверка'
    const fileName = playground.starter['index.html'] !== undefined ? 'index.html' : 'styles.css'
    return { fileName, language: fileName === 'index.html' ? 'html' : 'css', label: `${subject} · ${method}` }
  }
  if (task.kind !== 'analysis') return {
    language: 'javascript', fileName: 'solution.js',
    label: canAutoCheck(task) ? 'JavaScript · автоматическая проверка' : 'JavaScript · ручная проверка в браузере',
  }
  const source = task.starter?.language ?? task.solution?.language
  const format = source && Object.hasOwn(languages, source) ? languages[source as keyof typeof languages] : undefined
  const label = task.moduleId === 'git-tools' ? 'Git и инструменты'
    : task.moduleId === 'redux-toolkit' ? 'Redux Toolkit'
    : source === 'tsx' || task.moduleId === 'react' ? 'React / JSX'
    : source === 'typescript' ? 'TypeScript'
    : source === 'xml' || source === 'css' || ['html', 'css'].includes(task.moduleId) ? 'HTML / CSS'
    : task.starter ? 'Анализ кода' : 'Теоретическое задание'
  return { language: format?.[0] ?? 'plaintext', fileName: format?.[1] ?? 'solution.txt', label: `${label} · ручная проверка` }
}

export function getWorkbenchStarter(task: PracticeTask) {
  if (task.kind === 'analysis') {
    if (task.starter) return task.starter.code
    switch (task.solution?.language) {
      case 'typescript':
      case 'tsx': return '// Напишите решение здесь.'
      case 'xml': return '<!-- Напишите разметку здесь. -->'
      case 'css': return '/* Напишите стили здесь. */'
      case 'bash':
      case 'yaml': return '# Напишите решение здесь.'
      default: return ''
    }
  }
  if (needsBrowser.has(task.id)) return getTaskStarter(task)
  if (task.entry) return task.starter ?? ''
  const inputs = Object.entries(task.cases[0].inputs)
  const comment = inputs.length
    ? ['// Входные переменные уже заданы. Их можно переназначать.', '// Пример:', ...inputs.map(([key, value]) => `// ${key} = ${formatExerciseValue(value)}`)]
    : []
  const body = task.starter?.split('\n').filter((line) => !inputs.some(([key]) => line.startsWith(`const ${key} = `))).join('\n')
    ?? '// Запишите ответ в переменную result'
  return [...comment, '', body].join('\n').trimStart()
}

function snapshot(value: ExerciseValue): Snapshot {
  if (value === null) return ['null']
  if (value === undefined) return ['undefined']
  if (typeof value === 'boolean') return ['boolean', value]
  if (typeof value === 'number') return ['number', Object.is(value, -0) ? '-0' : String(value)]
  if (typeof value === 'string') return ['string', value]
  if (Array.isArray(value)) return ['array', value.map(snapshot)]
  const attributes = value as Readonly<Record<string, ExerciseValue>>
  return ['object', Object.keys(attributes).sort().map((key) => [key, snapshot(attributes[key])])]
}

export function prepareExecution(
  task: Pick<CodeTaskMaterial, 'cases' | 'entry' | 'preserveInputs' | 'freshResult' | 'promiseResult' | 'comparison'>,
  code: string, check: boolean,
): ExecutionRequest {
  return {
    code,
    entry: task.entry,
    cases: (check ? task.cases : task.cases.slice(0, 1)).map(({ inputs, expected }) => {
      const bindings = Object.keys(inputs)
      if (bindings.some((key) => !/^[a-zA-Z_$][\w$]*$/.test(key))) throw new Error('Некорректное имя входной переменной.')
      const referenceBindings = bindings.filter((key) => inputs[key] !== null && typeof inputs[key] === 'object')
      return {
        setup: bindings.map((key) => `let ${key} = ${formatExerciseValue(inputs[key])};`).join(' '),
        expected: check ? JSON.stringify(snapshot(expected)) : undefined,
        referenceBindings: check && referenceBindings.length && (task.preserveInputs || task.freshResult) ? referenceBindings : undefined,
        originalInputs: check && task.preserveInputs && referenceBindings.length
          ? JSON.stringify(snapshot(referenceBindings.map((key) => inputs[key]))) : undefined,
        freshResult: check ? task.freshResult : undefined,
        promiseResult: check && task.promiseResult,
        comparison: check ? task.comparison : undefined,
      }
    }),
  }
}
