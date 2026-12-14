import type { PreviewSource } from '@/shared/lib/playground/frame'

export type PlaygroundFileName = 'index.html' | 'styles.css' | `${string}.ts` | `${string}.tsx` | `${string}.jsx`
export type PlaygroundFiles = Partial<Record<PlaygroundFileName, string>>

const filePrefix = 'frontend-lab-playground:v1\n'

export function serializePlaygroundFiles(files: PlaygroundFiles) {
  return filePrefix + JSON.stringify(files)
}

export function readPlaygroundFiles(code: string | undefined, starter: PlaygroundFiles, entryFile?: PlaygroundFileName): PlaygroundFiles {
  if (code === undefined) return starter
  if (code.startsWith(filePrefix)) {
    try {
      const parsed: unknown = JSON.parse(code.slice(filePrefix.length))
      if (parsed && typeof parsed === 'object') {
        const files = parsed as Record<string, unknown>
        return Object.fromEntries(Object.entries(starter).map(([name, initial]) => [
          name, typeof files[name] === 'string' ? files[name] : initial,
        ]))
      }
    } catch { /* Keep an unrecognized draft available as plain source. */ }
  }
  const primary = entryFile ?? (starter['solution.ts'] !== undefined ? 'solution.ts' : starter['styles.css'] !== undefined ? 'styles.css' : 'index.html')
  return { ...starter, [primary]: code }
}

export function playgroundSource(files: PlaygroundFiles, fixture = ''): PreviewSource {
  return { html: files['index.html'] ?? fixture, css: files['styles.css'] ?? '' }
}
