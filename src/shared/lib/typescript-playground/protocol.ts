export const typescriptVersion = '5.9.3'
export const typescriptSourceLimit = 32_000
export const typescriptTimeout = 12_000
export const runtimeDeclarations = 'declare const console: { log(...values: unknown[]): void; warn(...values: unknown[]): void; error(...values: unknown[]): void };'
export type FrameworkProfile = 'react' | 'redux'

export interface TypeScriptCheck {
  label: string
  source: string
}

export interface TypeScriptRequest {
  files: Readonly<Record<string, string>>
  bindings: readonly string[]
  checks: readonly TypeScriptCheck[]
  emit: boolean
  framework?: FrameworkProfile
  entryFile?: string
  forbidAny?: boolean
  forbidAssertions?: boolean | 'except-const'
}

export type TypeScriptIssue = {
  code: number | string
  message: string
  file?: string
  line?: number
  column?: number
}

export type TypeScriptContractResult = {
  label: string
  passed: boolean
  issues: TypeScriptIssue[]
}

export type TypeScriptReport = {
  diagnostics: TypeScriptIssue[]
  contracts: TypeScriptContractResult[]
  passed: boolean
  errorCount?: number
}

export type TypeScriptReply = { report: TypeScriptReport; javascript?: string }
  | { error: { kind: 'timeout' | 'platform'; message: string } }
