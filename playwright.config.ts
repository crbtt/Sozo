import { defineConfig } from '@playwright/test';

// Tests run against the built site (npm run build first), served by `astro preview`
// under the same base path it was built with (SITE_BASE, default "/").
const base = (process.env.SITE_BASE || '/').replace(/\/?$/, '/');
const port = 4321;

export default defineConfig({
  testDir: 'tests',
  outputDir: 'test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${port}${base}`,
    trace: 'off',
    launchOptions: {
      // Optional: use a preinstalled Chromium instead of Playwright's download.
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    },
  },
  webServer: {
    command: `npx astro preview --port ${port}`,
    url: `http://localhost:${port}${base}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
