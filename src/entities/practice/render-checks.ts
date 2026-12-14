import type { ExecutionResult } from '@/shared/lib/code-execution/protocol'
import { formatExerciseValue, type TaskCase } from './model'
import type { PracticeCaseResult } from './progress'
import type { RenderCheck } from './typescript-catalog'

const normalize = (value: string) => value.replace(/\s+/gu, ' ').trim()

export function checkRenderedMarkup(result: ExecutionResult, rule: RenderCheck, fixture: TaskCase): PracticeCaseResult {
  if (result.markup === undefined) return { passed: false, mutated: false, error: result.error }

  // A template keeps markup inert. Only plain text is read; the fragment is never inserted.
  const template = document.createElement('template')
  template.innerHTML = result.markup
  const nodes = rule.selector ? [...template.content.querySelectorAll(rule.selector)] : [template.content]
  const values = nodes.map((node) => normalize(node.textContent ?? ''))
  const text = values.join(' ')
  const expected = fixture.expected
  let passed = false
  switch (rule.kind) {
    case 'text': passed = typeof expected === 'string' && text === normalize(expected) && nodes.length > 0; break
    case 'items': passed = Array.isArray(expected) && JSON.stringify(values) === JSON.stringify(expected); break
    case 'contains': passed = typeof expected === 'string' && text.includes(normalize(expected)); break
    case 'excludes': passed = typeof expected === 'string' && !text.includes(normalize(expected)); break
    case 'number': passed = typeof expected === 'number' && [...text.matchAll(/-?\d+(?:[.,]\d+)?/g)]
      .map(([value]) => Number(value!.replace(',', '.'))).includes(expected); break
    case 'distinct': {
      const { props } = fixture.inputs
      const trap = props && typeof props === 'object' && 'trap' in props ? String(props.trap) : ''
      passed = values.length === 2 && values.every(Boolean) && values[0] !== values[1] && (!trap || !text.includes(trap))
      break
    }
  }
  const actual = rule.kind === 'items' || rule.kind === 'distinct' ? formatExerciseValue(values) : text || 'Пустой вывод'
  return { passed, mutated: false, actual: actual.slice(0, 1_100) }
}
