import { defineConfig } from '@playwright/test'

const address = 'http://127.0.0.1:4194'
const distribution = process.env.FRONTEND_LAB_TEST_DISTRIBUTION === '1'
const vite = `node node_modules/vite/bin/vite.js${distribution ? ' preview' : ''}`

export default defineConfig({
  testDir: './tests/browser',
  workers: 2,
  use: { baseURL: address, channel: 'chrome', viewport: { width: 1440, height: 900 } },
  webServer: [{
    command: `${vite} --host 127.0.0.1 --port 4194 --strictPort`,
    url: address,
    env: { VITE_SUPABASE_URL: 'disabled', VITE_SUPABASE_PUBLISHABLE_KEY: 'disabled', VITE_PUBLIC_REGISTRATION: 'false' },
    reuseExistingServer: false,
  }, {
    command: `${vite} --host 127.0.0.1 --port 4196 --strictPort${distribution ? ' --outDir node_modules/.cache/frontend-lab-public-auth' : ''}`,
    url: 'http://127.0.0.1:4196',
    env: { VITE_SUPABASE_URL: 'https://auth.example.test', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test', VITE_PUBLIC_REGISTRATION: 'true', VITE_HCAPTCHA_SITE_KEY: 'mock-site-key', FRONTEND_LAB_VITE_CACHE: 'node_modules/.vite-auth-browser' },
    reuseExistingServer: false,
  }],
})
