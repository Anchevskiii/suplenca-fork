import { defineConfig } from '@playwright/test'
import { env } from 'node:process'

const api = 'http://127.0.0.1:8011'
const frontend = 'http://127.0.0.1:5175'

export default defineConfig({
  testDir: './e2e',
  forbidOnly: true,
  reporter: [['list'], ['json', { outputFile: 'test-results/rezultati.json' }]],
  use: {
    baseURL: frontend,
    timezoneId: 'UTC',
    video: 'retain-on-failure',
  },
  webServer: [
    {
      command: `"${env.SUPLENCA_E2E_PYTHON || 'python'}" -u -m e2e.zazeni`,
      cwd: '../backend',
      url: api,
      gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 5175 --strictPort',
      url: frontend,
      env: { VITE_API_URL: api },
    },
  ],
})
