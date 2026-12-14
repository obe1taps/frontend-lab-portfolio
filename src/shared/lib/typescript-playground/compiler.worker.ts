import { compileTypeScript } from './compiler'
import type { TypeScriptReply, TypeScriptRequest } from './protocol'

self.onmessage = async (event: MessageEvent<TypeScriptRequest>) => {
  let reply: TypeScriptReply
  try {
    const framework = event.data.framework
    const libraries = framework && await import('./framework-compiler-libs').then(({ loadCompilerLibraries }) => loadCompilerLibraries(framework))
    reply = compileTypeScript(event.data, libraries)
  } catch (error) {
    reply = { error: { kind: 'platform', message: error instanceof Error ? error.message : 'The TypeScript compiler failed.' } }
  }
  self.postMessage(reply)
}
