import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import type { Plugin } from 'vite'

export function publicCatalog(): Plugin {
  const moduleId = '\0virtual:public-catalog'
  return {
    name: 'frontend-lab-public-catalog',
    resolveId: (id) => id === 'virtual:public-catalog' ? moduleId : undefined,
    async load(id) {
      if (id !== moduleId) return
      const { outputFiles } = await build({
        entryPoints: [fileURLToPath(new URL('../src/entities/curriculum/public-summary.ts', import.meta.url))],
        bundle: true, write: false, platform: 'node', format: 'iife', globalName: 'publicCatalog',
      })
      const summary = new Function(`${outputFiles[0]!.text}\nreturn publicCatalog.catalogSummary`)() as unknown
      return `export const catalogSummary = ${JSON.stringify(summary)}`
    },
  }
}
