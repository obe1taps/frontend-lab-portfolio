import { runCode } from '@/shared/lib/code-execution/runner'
import type { ConsoleLine, ExecutionError } from '@/shared/lib/code-execution/protocol'
import type { TypeScriptReport } from '@/shared/lib/typescript-playground/protocol'
import { runTypeScript } from '@/shared/lib/typescript-playground/runner'
import { prepareExecution } from './execution'
import type { PracticeCaseResult } from './progress'
import { checkRenderedMarkup } from './render-checks'
import type { TypeScriptTask } from './typescript-catalog'

interface TypeScriptOutcome {
  report?: TypeScriptReport
  tests?: PracticeCaseResult[]
  logs: ConsoleLine[]
  value?: string
  markup?: string
  error?: ExecutionError
}

export async function checkTypeScriptTask(
  task: TypeScriptTask, files: Record<string, string>, intent: 'types' | 'run' | 'check',
  revision: string | null, signal: AbortSignal,
): Promise<TypeScriptOutcome> {
  const runtime = task.runtime
  const emit = !!runtime && intent !== 'types'
  const compiler = await runTypeScript({
    files: Object.fromEntries(Object.entries(files).filter(([name]) => !name.endsWith('.css'))),
    bindings: task.bindings, checks: task.checks, emit, forbidAny: task.forbidAny, forbidAssertions: task.forbidAssertions,
    entryFile: task.entryFile, framework: task.framework,
  }, signal)
  if ('error' in compiler) return { error: compiler.error, logs: [] }
  const report = compiler.report
  const typeResults: PracticeCaseResult[] = report.contracts.map((item, index) => ({
    passed: item.passed,
    actual: item.passed ? 'Контракт типов соблюдён' : item.issues[0]?.message ?? report.diagnostics[0]?.message ?? 'Контракт нарушен',
    mutated: false,
    ...(index === 0 ? { typescript: report, draftRevision: revision } : {}),
  }))

  const skipped: PracticeCaseResult[] = (runtime?.cases ?? []).map(() => ({
    passed: false, skipped: true, mutated: false, actual: 'Выполнение не запускалось',
  }))
  if (!emit || !report.passed || !runtime || !compiler.javascript) {
    return { report, logs: [], tests: intent === 'run' ? undefined : [...typeResults, ...skipped] }
  }

  const entry = intent === 'run' ? task.previewEntry ?? runtime.entry : runtime.entry
  const request = prepareExecution({ ...runtime, entry }, compiler.javascript, intent === 'check')
  const reply = await runCode({ ...request, framework: task.framework, renderMarkup: !!task.renderChecks }, signal)
  if ('error' in reply) return { report, logs: [], error: reply.error }
  const internal = reply.results.find(({ error }) => error?.kind === 'platform' || error?.kind === 'checker')?.error
  if (internal) return { report, logs: [], error: internal }
  if (intent === 'run') {
    const first = reply.results[0]
    return { report, logs: first?.logs ?? [], value: first?.value, markup: first?.markup, error: first?.error }
  }
  if (reply.results.length !== runtime.cases.length) {
    return { report, logs: [], error: { kind: 'checker', message: 'The runtime checker returned an incomplete result.' } }
  }
  return {
    report,
    markup: reply.results[0]?.markup,
    logs: reply.results.flatMap((result) => result.logs).slice(0, 40),
    tests: [...typeResults, ...reply.results.map((result, index) => {
      const rule = task.renderChecks?.[index]
      if (rule) return checkRenderedMarkup(result, rule, runtime.cases[index]!)
      return { passed: result.passed, actual: result.value, mutated: result.mutated, error: result.error, promiseMismatch: result.promiseMismatch }
    })],
  }
}
