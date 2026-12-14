import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { build } from 'esbuild'
import type { Plugin } from 'vite'

const require = createRequire(import.meta.url)
const prefix = 'virtual:playground-runtime/'
const staticRenderer = join(dirname(require.resolve('react-dom/package.json')), 'cjs', 'react-dom-server-legacy.browser.production.js')
const entries = {
  react: `
    import * as React from 'react';
    import * as JSX from 'react/jsx-runtime';
    import { renderToStaticMarkup } from ${JSON.stringify(staticRenderer)};
    export { React as react, JSX as jsxRuntime, renderToStaticMarkup };
  `,
  redux: "export * from '@reduxjs/toolkit';",
}
const bundles = new Map<string, Promise<string>>()

// Import these bundles as source strings. They are evaluated only in the QuickJS guest.
export function playgroundPackages(): Plugin {
  return {
    name: 'frontend-lab-playground-packages',
    resolveId(id) {
      if (id.startsWith(prefix) && Object.hasOwn(entries, id.slice(prefix.length))) return '\0' + id
    },
    async load(id) {
      if (!id.startsWith('\0' + prefix)) return
      const name = id.slice(prefix.length + 1) as keyof typeof entries
      let bundle = bundles.get(name)
      if (!bundle) {
        bundle = build({
          stdin: { contents: entries[name], resolveDir: process.cwd() },
          bundle: true, write: false, minify: true, platform: 'browser', format: 'iife', globalName: '__labPackages',
          define: { 'process.env.NODE_ENV': '"production"' },
        }).then(({ outputFiles }) => outputFiles[0]!.text)
        bundles.set(name, bundle)
      }
      return `export default ${JSON.stringify(await bundle)};`
    },
  }
}
