import { defineConfig, devices } from '@playwright/test'

import { STORAGE_STATE } from './e2e/support/local-supabase.ts'

const PORT = 5174
const BASE_URL = `http://localhost:${PORT}`

/**
 * E2E runs against the local Supabase stack through Vite's `e2e` mode, so
 * `.env.e2e.local` takes precedence over any developer `.env.local`. A hosted project is
 * never contacted: `e2e/support/local-supabase.ts` rejects non-local URLs.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  webServer: {
    command: `npm run dev -- --mode e2e --port ${PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'app',
      testIgnore: /(auth\.(setup|spec)|register\.spec|recovery\.spec)\.ts/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
    },
    {
      name: 'guest',
      testMatch: /(auth|register|recovery)\.spec\.ts/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
