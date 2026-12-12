import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173'
const executablePath = process.env.CHROMIUM_PATH

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: true,
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: executablePath ? { executablePath } : {},
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: 'compact', use: { viewport: { width: 320, height: 500 }, hasTouch: true, isMobile: true } },
  ],
})
