import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { playgroundPackages } from './build/playground-packages'
import { publicCatalog } from './build/public-catalog'

export default defineConfig({
  cacheDir: process.env.FRONTEND_LAB_VITE_CACHE,
  plugins: [react(), tailwindcss(), playgroundPackages(), publicCatalog()],
  worker: { format: 'es', plugins: () => [playgroundPackages()] },
  optimizeDeps: {
    include: ['quickjs-emscripten-core', '@jitl/quickjs-singlefile-browser-release-sync', 'typescript'],
  },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          const path = id.replaceAll('\\', '/')
          if (path.includes('/node_modules/highlight.js/')) return 'syntax-highlighting'
          if (path.includes('/node_modules/@supabase/')) return 'supabase'
          if (path.endsWith('/entities/curriculum/material.ts')) return 'curriculum-material'
          if (path.includes('/entities/curriculum/javascript-basics/')) return 'javascript-basics'
          if (path.includes('/entities/curriculum/javascript-advanced/')) return 'javascript-advanced'
          if (path.includes('/entities/curriculum/html/')) return 'html-lessons'
          if (path.includes('/entities/curriculum/css/')) return 'css-lessons'
          if (path.includes('/entities/curriculum/typescript/')) return 'typescript-lessons'
          if (path.includes('/entities/curriculum/react/')) return 'react-lessons'
          if (path.includes('/entities/curriculum/redux-toolkit/')) return 'redux-lessons'
          if (path.includes('/entities/curriculum/browser-http/')) return 'browser-lessons'
          if (path.includes('/entities/curriculum/git-tools/')) return 'git-lessons'
          if (path.includes('/entities/curriculum/testing/')) return 'testing-lessons'
          if (path.includes('/entities/curriculum/interview/')) return 'interview-lessons'
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    env: { VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '' },
  },
})
