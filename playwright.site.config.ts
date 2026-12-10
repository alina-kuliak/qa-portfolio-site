import { defineConfig, devices } from '@playwright/test';
import type { Locale } from './lib/i18n/catalog';

/**
 * Portfolio site (site/): static HTML, so it gets its own config and a tiny local server
 * instead of waiting for WordPress. SITE_URL points the same specs at a deployed copy.
 */
// Trailing slash matters: relative paths in the catalog resolve against it.
const baseURL = `${(process.env.SITE_URL ?? 'http://127.0.0.1:9500').replace(/\/+$/, '')}/`;
const locales: Locale[] = ['en', 'uk'];

export default defineConfig({
  testDir: 'tests/site',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 20_000,
  expect: { timeout: 5_000 },
  reporter: [process.env.CI ? ['github'] : ['list'], ['html', { open: 'never', outputFolder: 'playwright-report/site' }], ['./reporters/testrail-reporter.ts']],
  outputDir: 'test-results/site',
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    ...locales.map((siteLocale) => ({
      name: `site-${siteLocale}`,
      testIgnore: /mobile\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], siteLocale },
    })),
    ...locales.map((siteLocale) => ({
      name: `site-${siteLocale}-mobile`,
      testMatch: /mobile\.spec\.ts/,
      use: { ...devices['Pixel 7'], siteLocale },
    })),
  ],
  webServer: process.env.SITE_URL
    ? undefined
    : { command: 'node scripts/serve-site.mjs site', url: baseURL, reuseExistingServer: !process.env.CI, timeout: 30_000 },
});
