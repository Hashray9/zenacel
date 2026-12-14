// Browser checks (T-08): Playwright opens the built site in Chromium, served
// by Wrangler exactly as Cloudflare serves it (our 404 page included).
// Run by `npm test` after the build (step "Browser checks"), or alone with
// `npm run test:browser`. Screenshots land in test-results/screenshots/.
import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

const port = 8799;

// Claude cloud sessions ship one Chromium for every Playwright version; CI
// and laptops use the one `npx playwright install chromium` downloads.
const sessionChromium = '/opt/pw-browsers/chromium';
const executablePath =
  process.env.PLAYWRIGHT_CHROMIUM_PATH ??
  (existsSync(sessionChromium) ? sessionChromium : undefined);

export default defineConfig({
  testDir: 'tests/guarantees/browser',
  testMatch: '**/*.spec.mjs',
  outputDir: 'test-results/playwright',
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    browserName: 'chromium',
    launchOptions: executablePath ? { executablePath } : {},
    trace: 'off',
  },
  webServer: {
    command: `npx wrangler dev --port ${port} --ip 127.0.0.1 --log-level warn`,
    url: `http://127.0.0.1:${port}/`,
    env: { WRANGLER_SEND_METRICS: 'false' },
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
