import { defineConfig } from '@playwright/test'
const url = process.env.SITE_URL || 'http://127.0.0.1:4173/december-for-two/'
export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.ts',
  timeout: 90000,
  workers: 2,
  use: { baseURL: url, actionTimeout: 7000, locale: 'ru-RU', timezoneId: 'Europe/Moscow' },
  webServer: process.env.SITE_URL
    ? undefined
    : { command: 'npm run preview -- --port 4173', url, reuseExistingServer: true },
  projects: [
    {
      name: 'desktop',
      use: { browserName: 'chromium', channel: 'chrome', viewport: { width: 1440, height: 900 } },
    },
    ...[375, 390, 393, 430, 768].map((width) => ({
      name: 'ios' + width,
      use: {
        browserName: 'webkit' as const,
        isMobile: true,
        hasTouch: true,
        viewport: { width, height: width === 375 ? 667 : width === 430 ? 932 : width === 768 ? 1024 : 852 },
      },
    })),
  ],
})
