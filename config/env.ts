/**
 * Environment settings, read from process environment variables.
 * Defaults point at the local WordPress Playground instance started by `npm run wp:start`
 * (and by Playwright's webServer). The admin credentials are Playground's built-in defaults
 * for a throwaway local site; for any other environment pass them as variables or CI secrets.
 */
/** Port of the local WordPress; change it when 9400 is taken by another process. */
export const wpPort = Number(process.env.WP_PORT ?? 9400);

export const env = {
  baseUrl: process.env.BASE_URL ?? `http://127.0.0.1:${wpPort}`,
  adminUser: process.env.WP_ADMIN_USER ?? 'admin',
  adminPassword: process.env.WP_ADMIN_PASSWORD ?? 'password',
};

/** Absolute URL for a site path, for assertions on href and page.url(). */
export const absoluteUrl = (path: string): string => new URL(path, env.baseUrl).toString();
