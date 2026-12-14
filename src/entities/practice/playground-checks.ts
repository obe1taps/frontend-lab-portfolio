import { withPreview, type PreviewSource } from '@/shared/lib/playground/frame'
import type { PlaygroundCheck } from './playground-rules'
import type { PracticeCaseResult } from './progress'

export async function runPlaygroundChecks(checks: readonly PlaygroundCheck[], source: PreviewSource, signal: AbortSignal) {
  const results: PracticeCaseResult[] = []
  const widths = new Set(checks.map((item) => item.width))
  for (const width of widths) {
    await withPreview(source, width, signal, (document) => {
      for (const [index, rule] of checks.entries()) {
        if (rule.width === width) results[index] = { ...rule.inspect(document), mutated: false }
      }
    })
  }
  return results
}
