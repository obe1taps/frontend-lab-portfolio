import { useEffect, useRef, useState } from 'react'
import type { TheoryBlock } from '@/entities/curriculum/model'
import type { TypeScriptReply } from '@/shared/lib/typescript-playground/protocol'
import { Button } from '@/shared/ui/button'
import { CodeBlock } from '@/shared/ui/code-block'
import { InlineCode } from '@/shared/ui/inline-code'

type Props = Extract<TheoryBlock, { kind: 'type-example' }>

function ExampleCheck({ code, explanation }: Props['variants'][number]) {
  const [result, setResult] = useState<TypeScriptReply>()
  const [checking, setChecking] = useState(false)
  const active = useRef<AbortController | null>(null)
  useEffect(() => () => active.current?.abort(), [])

  async function check() {
    if (active.current) return
    const request = new AbortController()
    active.current = request
    setChecking(true)
    setResult(undefined)
    try {
      const { runTypeScript } = await import('@/shared/lib/typescript-playground/runner')
      const reply = await runTypeScript({ files: { 'solution.ts': code }, bindings: [], checks: [], emit: false }, request.signal)
      if (!request.signal.aborted) setResult(reply)
    } catch {
      if (!request.signal.aborted) setResult({ error: { kind: 'platform', message: 'TypeScript checker unavailable.' } })
    } finally {
      active.current = null
      if (!request.signal.aborted) setChecking(false)
    }
  }

  return <div className="lesson-example">
    <CodeBlock code={code} language="typescript" />
    <Button type="button" variant="outline" disabled={checking} onClick={() => void check()}>
      {checking ? 'Проверяем пример…' : 'Проверить типы примера'}
    </Button>
    <div role="status" aria-label="Результат проверки примера">
      {result && ('error' in result
        ? <p>Проверка недоступна. Попробуйте ещё раз.</p>
        : <><p><strong>{result.report.passed ? 'Ошибок типов нет.' : 'Компилятор обнаружил ошибку типа.'}</strong> <InlineCode text={explanation} /></p>
          {result.report.diagnostics.map(({ code, line, column }) => <p key={`${code}:${line}:${column}`} className="study-muted">TS {code} · строка {line ?? '—'}</p>)}</>)}
    </div>
  </div>
}

export function TypeExample({ title, variants }: Props) {
  const [opened, setOpened] = useState(false)
  const [index, setIndex] = useState(0)
  const variant = variants[index]
  return <details className="reader-disclosure" onToggle={(event) => setOpened(event.currentTarget.open)}>
    <summary>{title}</summary>
    {opened && variant && <>
      <label className="personal-control">Вариант примера
        <select value={index} onChange={(event) => setIndex(Number(event.target.value))}>
          {variants.map(({ label }, position) => <option key={label} value={position}>{label}</option>)}
        </select>
      </label>
      <ExampleCheck key={variant.label} {...variant} />
    </>}
  </details>
}
