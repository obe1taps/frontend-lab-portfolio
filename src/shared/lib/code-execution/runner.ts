import { workerTimeout, type ExecutionError, type ExecutionRequest, type ExecutionResult } from './protocol'

type WorkerReply = { results: ExecutionResult[] } | { error: ExecutionError }

export function runCode(request: ExecutionRequest, signal: AbortSignal): Promise<WorkerReply> {
  return new Promise((resolve) => {
    const unavailable = { error: { kind: 'platform', message: 'The execution Web Worker could not be started.' } } as const
    let worker: Worker
    try {
      worker = new Worker(new URL('./runner.worker.ts', import.meta.url), { type: 'module', name: 'frontend-lab-runner' })
    } catch {
      resolve(unavailable)
      return
    }

    function finish(reply: WorkerReply) {
      window.clearTimeout(timer)
      signal.removeEventListener('abort', abort)
      worker.terminate()
      resolve(reply)
    }
    const abort = () => finish({ error: { kind: 'platform', message: 'Execution was cancelled.' } })
    const timer = window.setTimeout(() => finish({ error: { kind: 'timeout', message: 'The worker reached its overall time limit.' } }), workerTimeout)
    if (signal.aborted) { abort(); return }
    signal.addEventListener('abort', abort, { once: true })
    worker.onmessage = (event: MessageEvent<WorkerReply>) => finish(event.data)
    worker.onerror = (event) => { event.preventDefault(); finish(unavailable) }
    worker.onmessageerror = () => finish(unavailable)
    worker.postMessage(request)
  })
}
