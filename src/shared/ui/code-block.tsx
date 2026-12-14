import { Check, Code2, Copy } from 'lucide-react'
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import css from 'highlight.js/lib/languages/css'
import typescript from 'highlight.js/lib/languages/typescript'
import http from 'highlight.js/lib/languages/http'
import bash from 'highlight.js/lib/languages/bash'
import yaml from 'highlight.js/lib/languages/yaml'
import plaintext from 'highlight.js/lib/languages/plaintext'
import xml from 'highlight.js/lib/languages/xml'
import { useState } from 'react'
import { Button } from './button'

hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('css', css)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('http', http)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('yaml', yaml)
hljs.registerLanguage('plaintext', plaintext)
hljs.registerAliases('tsx', { languageName: 'typescript' })
hljs.registerLanguage('xml', xml)

const languageLabels = { javascript: 'JavaScript', xml: 'HTML', css: 'CSS', typescript: 'TypeScript', tsx: 'TSX', http: 'HTTP', bash: 'Терминал', yaml: 'YAML', plaintext: 'Пример ответа' }

export function CodeBlock({ code, language = 'javascript', label = languageLabels[language] }: {
  code: string
  label?: string
  language?: keyof typeof languageLabels
}) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const html = hljs.highlight(code, { language }).value
  const copied = copyState === 'copied'

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <div className="example-code lesson-code">
      <div className="lesson-code-bar">
        <span><Code2 size={15} aria-hidden="true" />{label}</span>
        <Button variant="ghost" className="code-copy" onClick={() => void copy()}>
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          {copied ? 'Скопировано' : 'Копировать код'}
        </Button>
      </div>
      <pre tabIndex={0} aria-label={label}><code dangerouslySetInnerHTML={{ __html: html }} /></pre>
      <span role="status" className={copyState === 'failed' ? 'copy-error' : 'sr-only'}>
        {copyState === 'failed' ? 'Не удалось скопировать. Выделите и скопируйте код вручную.' : copied ? 'Код скопирован' : ''}
      </span>
    </div>
  )
}
