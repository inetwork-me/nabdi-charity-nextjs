import { defineConfig } from '@playwright/test'

// Runs against the static build (brief §3): npm run build with the Pages base path, then serve:pages.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '/nabdi-charity-nextjs'

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  use: { baseURL: `http://localhost:3501${BASE}/` },
  webServer: { command: 'npm run serve:pages', url: `http://localhost:3501${BASE}/`, reuseExistingServer: true, timeout: 120000 },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 } } },
  ],
})
