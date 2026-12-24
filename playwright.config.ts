import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

// Les tests utilisent le navigateur déjà installé : Chrome par défaut,
// ou Edge avec la variable d'environnement E2E_BROWSER=msedge.
export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  // Sans carte graphique, la galaxie ralentit beaucoup la page.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    channel: process.env.E2E_BROWSER ?? 'chrome',
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
