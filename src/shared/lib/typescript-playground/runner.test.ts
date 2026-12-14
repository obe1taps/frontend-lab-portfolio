import { afterEach, expect, it, vi } from 'vitest'
import { typescriptTimeout, type TypeScriptRequest } from './protocol'
import { runTypeScript } from './runner'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('прерывает отдельный Worker по тайм-ауту и отмене', async () => {
  vi.useFakeTimers()
  const terminate = vi.fn()
  const postMessage = vi.fn()
  vi.stubGlobal('Worker', class { terminate = terminate; postMessage = postMessage })
  const request: TypeScriptRequest = { files: { 'solution.ts': '' }, checks: [], bindings: [], emit: false }
  const timed = runTypeScript(request, new AbortController().signal)
  await vi.advanceTimersByTimeAsync(typescriptTimeout)
  await expect(timed).resolves.toMatchObject({ error: { kind: 'timeout' } })
  const abort = new AbortController()
  const cancelled = runTypeScript(request, abort.signal)
  abort.abort()
  await expect(cancelled).resolves.toMatchObject({ error: { kind: 'platform' } })
  expect(terminate).toHaveBeenCalledTimes(2)
  expect(postMessage).toHaveBeenCalledWith(request)
})
