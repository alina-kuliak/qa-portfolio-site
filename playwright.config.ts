import { defineConfig, devices } from '@playwright/test';
import { env, wpPort } from './config/env';
import type { Locale } from './lib/i18n/catalog';

const ADMIN_STATE = '.auth/admin.json';
const desktop = devices['Desktop Chrome'];

/** One project per locale: the same specs run in English and Ukrainian. */
const localeProjects = (lane: 'public' | 'forms') =>
  (['en', 'uk'] as Locale[]).map((siteLocale) => ({
    name: `${lane}-${siteLocale}`,
    testDir: `tests/${lane}`,
    use: { ...desktop, siteLocale },
  }));

export default defineConfig({
  testDir: 'tests',
  globalSetup: './tests/global-setup.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // The local WordPress runs PHP in WebAssembly: more browsers only add queueing.
  workers: 2,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [
    process.env.CI ? ['github'] : ['list'],
    ['html', { open: 'never' }],
    ['./reporters/testrail-reporter.ts'],
  ],
  use: {
    baseURL: env.baseUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    ...localeProjects('public'),
    ...localeProjects('forms'),
    { name: 'wp-admin-setup', testDir: 'tests/wp-admin', testMatch: /auth\.setup\.ts/, use: desktop },
    {
      name: 'wp-admin',
      testDir: 'tests/wp-admin',
      testMatch: /.*\.spec\.ts/,
      dependencies: ['wp-admin-setup'],
      use: { ...desktop, storageState: ADMIN_STATE },
    },
  ],
  // Boots a fresh WordPress (Playground: PHP in WebAssembly, no Docker) with seeded content.
  // Skipped when BASE_URL points at another environment.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `npx wp-playground-cli server --port=${wpPort} --blueprint=wp/blueprint.json --mount-dir ./wp/seed /demo-seed --mount-dir ./wp/mu-plugins /wordpress/wp-content/mu-plugins`,
        url: env.baseUrl,
        reuseExistingServer: !process.env.CI,
        timeout: 240_000,
        stdout: 'ignore',
        stderr: 'pipe',
      },
});
