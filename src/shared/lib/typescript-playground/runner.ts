import { typescriptTimeout, type TypeScriptReply, type TypeScriptRequest } from './protocol'

export function runTypeScript(request: TypeScriptRequest, signal: AbortSignal): Promise<TypeScriptReply> {
  return new Promise((resolve) => {
    const unavailable = { error: { kind: 'platform', message: 'The TypeScript worker could not be started.' } } as const
    const cancelled = { error: { kind: 'platform', message: 'TypeScript checking was cancelled.' } } as const
    if (signal.aborted) { resolve(cancelled); return }
    let worker: Worker
    try {
      worker = new Worker(new URL('./compiler.worker.ts', import.meta.url), { type: 'module', name: 'frontend-lab-typescript' })
    } catch { resolve(unavailable); return }

    function finish(reply: TypeScriptReply) {
      clearTimeout(timer)
      signal.removeEventListener('abort', abort)
      worker.terminate()
      resolve(reply)
    }
    const timer = setTimeout(() => finish({ error: { kind: 'timeout', message: 'The TypeScript worker reached its time limit.' } }), typescriptTimeout)
    const abort = () => finish(cancelled)
    signal.addEventListener('abort', abort, { once: true })
    worker.onmessage = (event: MessageEvent<TypeScriptReply>) => finish(event.data)
    worker.onerror = (event) => { event.preventDefault(); finish(unavailable) }
    worker.onmessageerror = () => finish(unavailable)
    try { worker.postMessage(request) } catch { finish(unavailable) }
  })
}
