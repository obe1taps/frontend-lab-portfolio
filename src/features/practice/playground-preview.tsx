import { useEffect, useId, useRef, useState } from 'react'
import type { ExecutionError } from '@/shared/lib/code-execution/protocol'
import { populatePreview, previewDocument, previewSandbox, scrollPreviewLink, type PreviewSource } from '@/shared/lib/playground/frame'

export interface PreviewFeedback {
  blocked?: number
  error?: ExecutionError
}

export function PlaygroundPreview({ source: { html, css }, refresh = 0, onFeedback, staticReact = false }: {
  source: PreviewSource
  refresh?: number
  onFeedback?: (feedback: PreviewFeedback) => void
  staticReact?: boolean
}) {
  const headingId = useId()
  const frame = useRef<HTMLIFrameElement>(null)
  const renderedDocument = useRef<Document>(null)
  const lastRefresh = useRef(refresh)
  const [width, setWidth] = useState('auto')
  const [loaded, setLoaded] = useState(0)

  useEffect(() => {
    const document = frame.current?.contentDocument
    if (!document || document.URL !== 'about:srcdoc') return
    const report = (event: SecurityPolicyViolationEvent) => onFeedback?.({
      error: { kind: 'environment', message: `Content Security Policy blocked a resource (${event.effectiveDirective}).` },
    })
    const link = (event: MouseEvent) => scrollPreviewLink(event, document)
    const submit = (event: Event) => event.preventDefault()
    document.addEventListener('click', link)
    document.addEventListener('submit', submit)
    document.addEventListener('securitypolicyviolation', report)
    const delay = !renderedDocument.current || lastRefresh.current !== refresh ? 0 : 350
    const timer = window.setTimeout(() => {
      try {
        const blocked = populatePreview(document, { html, css })
        renderedDocument.current = document
        onFeedback?.({ blocked })
      } catch (error) {
        document.body.replaceChildren()
        onFeedback?.({ error: { kind: 'environment', message: error instanceof Error ? error.message : 'Preview failed.' } })
      }
    }, delay)
    lastRefresh.current = refresh
    return () => {
      clearTimeout(timer)
      document.removeEventListener('click', link)
      document.removeEventListener('submit', submit)
      document.removeEventListener('securitypolicyviolation', report)
    }
  }, [html, css, loaded, onFeedback, refresh])

  return <section className="surface practice-preview" aria-labelledby={headingId}>
    <header className="practice-editor-header">
      <h2 id={headingId}>{staticReact ? 'Статический предпросмотр React' : 'Предпросмотр'}</h2>
      <label>Ширина <select aria-label="Ширина предпросмотра" value={width} onChange={(event) => setWidth(event.target.value)}>
        <option value="auto">По области</option>
        <option value="960">Desktop · 960 px</option>
        <option value="768">Tablet · 768 px</option>
        <option value="375">Mobile · 375 px</option>
      </select></label>
    </header>
    <div className="practice-preview-viewport">
      <iframe ref={frame} title={staticReact ? 'Результат рендеринга React' : 'Результат HTML и CSS'} sandbox={previewSandbox} referrerPolicy="no-referrer"
        srcDoc={previewDocument} onLoad={() => setLoaded((value) => value + 1)}
        style={{ width: width === 'auto' ? '100%' : `${width}px` }} />
    </div>
  </section>
}
