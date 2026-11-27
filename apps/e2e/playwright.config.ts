import { defineConfig, devices } from '@playwright/test'

const PORT = Number(process.env.E2E_WEB_PORT ?? 3100)

// E2E del buscador web (TE-09). Levanta su propio servidor de Next en el puerto 3100 para no chocar con el de desarrollo.
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'es-CO',
    timezoneId: 'America/Bogota',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
    { name: 'celular', use: { ...devices['Pixel 7'] } },
  ],
  expect: { timeout: 10_000 },
  webServer: {
    // En CI se prueba el build de producción: sin compilación en frío por página, igual a lo que se despliega.
    command: process.env.CI
      ? `pnpm --filter @hamsterapp/web build && pnpm --filter @hamsterapp/web exec next start --port ${PORT}`
      : `pnpm --filter @hamsterapp/web exec next dev --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
})
