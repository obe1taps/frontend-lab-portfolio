export const maxSourceLength = 60_000
export const workerTimeout = 8_000
export const maxRenderLength = 24_000
export type FrameworkRuntime = 'react' | 'redux'

export interface ExecutionCase {
  setup: string
  expected?: string
  referenceBindings?: readonly string[]
  originalInputs?: string
  freshResult?: 'shallow' | 'deep'
  promiseResult?: boolean
  comparison?: 'json'
}

export interface ExecutionRequest {
  code: string
  cases: readonly ExecutionCase[]
  entry?: string
  framework?: FrameworkRuntime
  renderMarkup?: boolean
}

export interface ConsoleLine {
  level: 'log' | 'warn' | 'error'
  text: string
}

export interface ExecutionError {
  kind: 'syntax' | 'runtime' | 'timeout' | 'environment' | 'checker' | 'platform'
  reason?: 'type' | 'reference' | 'readonly' | 'constant' | 'range' | 'missing-result' | 'memory' | 'unsupported' | 'microtasks'
  message: string
}

export interface ExecutionResult {
  value?: string
  markup?: string
  error?: ExecutionError
  logs: ConsoleLine[]
  passed: boolean
  mutated: boolean
  aliased?: boolean
  promiseMismatch?: boolean
}
