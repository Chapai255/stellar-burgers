import { defineConfig, devices } from '@playwright/test';

import { E2E_API_URL, E2E_ORIGIN, E2E_PORT } from './tests/e2e-env';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  testMatch: '*.pl.tsx',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [['list'], ['html', { open: 'never' }]],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: E2E_ORIGIN,

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  /* Dev-сервер для тестов: свой порт и адрес API, который перехватывают тесты.
     Не зависит от файла .env и от сервера, запущенного через `npm start`. */
  webServer: {
    command: `npx vite --port ${E2E_PORT} --strictPort --no-open`,
    url: E2E_ORIGIN,
    reuseExistingServer: !process.env.CI,
    env: { BURGER_API_URL: E2E_API_URL },
  },
});
