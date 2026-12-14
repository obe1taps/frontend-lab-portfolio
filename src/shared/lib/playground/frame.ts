export const previewDocument = `<!doctype html><html lang="ru"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer"></head><body></body></html>`

export const previewSandbox = 'allow-same-origin'
export const previewLimit = 60_000

const tags = new Set(('a abbr address article aside b blockquote br button caption cite code col colgroup dd del details dfn dialog div dl dt em fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr i img input ins kbd label legend li main mark menu meter nav ol optgroup option output p picture pre progress q s samp section select small source span strong style sub summary sup table tbody td textarea tfoot th thead time tr track u ul var video audio wbr').split(' '))
const attributes = new Set(('alt autocomplete checked class cols colspan controls datetime disabled for height hidden id inputmode label lang max maxlength media min minlength multiple name open placeholder poster readonly required reversed role rows rowspan scope selected sizes span start step style tabindex title type value width kind srclang pattern default dir').split(' '))
const resourceAttributes = new Set(['href', 'src', 'srcset', 'poster'])

export interface PreviewSource { html: string; css: string }

export function populatePreview(document: Document, { html, css }: PreviewSource) {
  if (html.length + css.length > previewLimit) throw new Error('Preview source exceeds its size limit.')
  const template = document.createElement('template')
  template.innerHTML = html
  const output = document.createDocumentFragment()
  let count = 0
  let blocked = 0

  function copy(nodes: NodeListOf<ChildNode>, target: DocumentFragment | HTMLElement, depth: number) {
    if (depth > 40) throw new Error('Preview markup exceeds its nesting limit.')
    for (const node of nodes) {
      if (++count > 800) throw new Error('Preview markup exceeds its node limit.')
      if (node.nodeType === 3) {
        target.append(document.createTextNode(node.textContent ?? ''))
        continue
      }
      if (node.nodeType !== 1) continue
      const source = node as Element
      if (source.namespaceURI !== 'http://www.w3.org/1999/xhtml' || !tags.has(source.localName)) {
        blocked++
        continue
      }
      const element = document.createElement(source.localName)
      for (const { name, value } of source.attributes) {
        if (resourceAttributes.has(name)) {
          element.setAttribute(`data-preview-${name}`, value)
          if (name === 'href' && element.localName === 'a' && value.trim()) element.setAttribute('href', '#')
          if (name !== 'href') blocked++
        } else if (attributes.has(name) || /^aria-[a-z-]+$/.test(name)) {
          if (element.localName === 'input' && name === 'type' && value.toLowerCase() === 'file') {
            blocked++
          } else {
            element.setAttribute(name, value)
          }
        } else if (/^data-(?!preview-)[a-z0-9_-]+$/.test(name)) {
          element.setAttribute(name, value)
        } else {
          blocked++
        }
      }
      if (element.localName === 'style') element.textContent = source.textContent
      else copy(source.childNodes, element, depth + 1)
      target.append(element)
    }
  }

  copy(template.content.childNodes, output, 0)
  const stylesheet = document.createElement('style')
  stylesheet.textContent = css
  document.head.querySelector('style')?.remove()
  document.head.append(stylesheet)
  document.body.replaceChildren(output)
  return blocked
}

export function previewAttribute(element: Element, name: string) {
  return element.getAttribute(resourceAttributes.has(name) ? `data-preview-${name}` : name)
}

export function scrollPreviewLink(event: MouseEvent, document: Document) {
  const link = (event.target as Element | null)?.closest?.('a[href]')
  if (!link) return
  event.preventDefault()
  const href = previewAttribute(link, 'href')
  if (href?.startsWith('#')) {
    try { document.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView() } catch { /* Invalid fragment. */ }
  }
}

export async function withPreview<T>(source: PreviewSource, width: number, signal: AbortSignal, inspect: (document: Document) => T) {
  signal.throwIfAborted()
  const frame = document.createElement('iframe')
  frame.title = 'Проверка предпросмотра'
  frame.setAttribute('aria-hidden', 'true')
  frame.setAttribute('sandbox', previewSandbox)
  frame.tabIndex = -1
  frame.style.cssText = `position:fixed;left:-${width + 100}px;top:0;width:${width}px;height:560px;visibility:hidden;pointer-events:none;border:0`
  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => finish(new Error('Preview frame did not load in time.')), 3000)
      const abort = () => finish(signal.reason)
      function finish(error?: unknown) {
        clearTimeout(timeout)
        signal.removeEventListener('abort', abort)
        frame.onload = null
        if (error) reject(error)
        else resolve()
      }
      frame.onload = () => finish()
      signal.addEventListener('abort', abort, { once: true })
      frame.srcdoc = previewDocument
      document.body.append(frame)
    })
    signal.throwIfAborted()
    const frameDocument = frame.contentDocument
    if (!frameDocument?.body || frameDocument.URL !== 'about:srcdoc') throw new Error('Preview document is unavailable.')
    populatePreview(frameDocument, source)
    return inspect(frameDocument)
  } finally {
    frame.remove()
  }
}
