import type { Difficulty, LessonRef, LessonSnippetLanguage } from '@/entities/curriculum/model'

export type ExerciseValue = string | number | boolean | null | undefined
  | readonly ExerciseValue[] | { readonly [key: string]: ExerciseValue }

export interface TaskCase {
  inputs: Readonly<Record<string, ExerciseValue>>
  expected: ExerciseValue
  expectedLabel?: string
  label?: string
}

interface TaskBase {
  id: string
  title: string
  description: string
  difficulty: Difficulty
  criteria: readonly string[]
  hint?: string
  explanation: string
}

export interface CodeTaskMaterial extends TaskBase {
  kind?: 'code'
  cases: readonly [TaskCase, ...TaskCase[]]
  solution: string
  starter?: string
  entry?: string
  preserveInputs?: boolean
  freshResult?: 'shallow' | 'deep'
  promiseResult?: boolean
  comparison?: 'json'
}

export interface AnalysisTaskMaterial extends TaskBase {
  kind: 'analysis'
  starter?: { language: LessonSnippetLanguage; code: string }
  solution?: { language: LessonSnippetLanguage; code: string }
}

export type TaskMaterial = CodeTaskMaterial | AnalysisTaskMaterial
export type PracticeTask = TaskMaterial & LessonRef

export function formatExerciseValue(value: ExerciseValue): string {
  if (typeof value === 'string') return JSON.stringify(value)
  if (Object.is(value, -0)) return '-0'
  if (Array.isArray(value)) return `[${value.map(formatExerciseValue).join(', ')}]`
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value).map(([key, entry]) => {
      const label = key === '__proto__' ? '["__proto__"]' : JSON.stringify(key)
      return `${label}: ${formatExerciseValue(entry)}`
    })
    return `{ ${entries.join(', ')} }`
  }
  return String(value)
}

export function formatExpected(fixture: TaskCase) {
  return fixture.expectedLabel ?? formatExerciseValue(fixture.expected)
}

export function getTaskStarter(task: CodeTaskMaterial): string {
  const inputs = Object.entries(task.cases[0].inputs)
    .map(([name, value]) => `const ${name} = ${formatExerciseValue(value)}`)
  return task.starter ?? [...inputs, '', '// Запишите ответ в переменную result'].join('\n')
}
