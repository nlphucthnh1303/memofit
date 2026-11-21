import { defineConfig, devices } from '@playwright/test';
import { getWebUrl, getApiUrl, getDatabaseUrl } from './support/env';

const baseURL = getWebUrl();
getApiUrl();
getDatabaseUrl();

const executablePath = process.env.PW_CHROMIUM_EXECUTABLE ? process.env.PW_CHROMIUM_EXECUTABLE.trim() : undefined;

export default defineConfig({
  testDir: './specs',
  timeout: 30000,
  expect: {
    timeout: 5000
  },
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['html', { open: 'never' }], ['list']],
  globalSetup: require.resolve('./support/global-setup'),
  globalTeardown: require.resolve('./support/global-teardown'),
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    launchOptions: executablePath ? { executablePath } : {}
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ]
});
