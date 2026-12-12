import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const LOCAL_BASE_URL = `http://127.0.0.1:${PORT}/qa-playground/`

/**
 * Tests run against the production build, not the dev server, so a build-only
 * failure cannot pass silently. Override with PLAYWRIGHT_BASE_URL to point the
 * smoke subset at the deployed site.
 */
const remoteBaseUrl = process.env.PLAYWRIGHT_BASE_URL

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // GitHub's ubuntu-latest runners expose 4 vCPUs. The workflow splits browsers
  // into separate jobs, so each job can use all of them.
  workers: process.env.CI ? 4 : undefined,
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never' }]]
    : [['list']],
  use: {
    baseURL: remoteBaseUrl ?? LOCAL_BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: remoteBaseUrl
    ? undefined
    : {
        command: 'npm run build && npm run serve:test',
        url: LOCAL_BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
})
