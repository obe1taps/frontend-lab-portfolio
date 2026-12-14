import type { ExecutionRequest } from './protocol'
import { executeInGuest, ExecutionFailure } from './quickjs'

self.addEventListener('message', async ({ data }: MessageEvent<ExecutionRequest>) => {
  try {
    self.postMessage({ results: await executeInGuest(data) })
  } catch (error) {
    self.postMessage({ error: error instanceof ExecutionFailure ? error.detail
      : { kind: 'platform', message: error instanceof Error ? error.message : 'The execution runtime is unavailable.' } })
  }
})
