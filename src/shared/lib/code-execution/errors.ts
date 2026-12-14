import type { ExecutionError } from './protocol'

const unavailableNames = new Set([
  'window', 'document', 'navigator', 'location', 'fetch', 'XMLHttpRequest', 'WebSocket',
  'localStorage', 'sessionStorage', 'indexedDB', 'Worker', 'postMessage',
  'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'requestAnimationFrame',
])

export function guestExecutionError(message: string, expired: boolean, readingResult = false): ExecutionError {
  if (expired) return { kind: 'timeout', message }
  if (/^InternalError: out of memory\b/i.test(message)) return { kind: 'environment', reason: 'memory', message }
  if (/^SyntaxError:/.test(message)) return { kind: 'syntax', message }
  if (/^TypeError:/.test(message)) {
    const reason = /assignment to constant|invalid assignment to const/i.test(message) ? 'constant'
      : /read.only|not writable/i.test(message) ? 'readonly' : 'type'
    return { kind: 'runtime', reason, message }
  }
  if (/^ReferenceError:/.test(message)) {
    const missing = /^ReferenceError:\s*['"]?([\w$]+)['"]? is not defined\b/.exec(message)?.[1]
    if (missing === 'result' && readingResult) return { kind: 'runtime', reason: 'missing-result', message }
    if (missing && unavailableNames.has(missing)) return { kind: 'environment', reason: 'unsupported', message }
    return { kind: 'runtime', reason: 'reference', message }
  }
  if (/^RangeError:|^InternalError: stack overflow/i.test(message)) return { kind: 'runtime', reason: 'range', message }
  return { kind: 'runtime', message }
}
