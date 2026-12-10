import { env } from '../config/env';
import { PAGE_KEYS, LOCALES, t } from '../lib/i18n/catalog';

/**
 * Waits until the site answers 200 on every page in both languages.
 * Playground reports "ready" before all of its PHP workers have served a request,
 * and the first answers can be redirects or 404s; tests start only on a warm site.
 */
export default async function globalSetup(): Promise<void> {
  const paths = LOCALES.flatMap((l) => PAGE_KEYS.map((k) => t(l).pages[k].path));
  const deadline = Date.now() + 240_000;
  let streak = 0;
  let statuses: number[] = [];

  // Three clean rounds in a row: every page answers 200 in both languages.
  while (streak < 3) {
    // Parallel requests reach every PHP worker of the local server.
    statuses = await Promise.all(
      paths.map((p) =>
        fetch(new URL(p, env.baseUrl), { redirect: 'manual' })
          .then((r) => r.status)
          .catch(() => 0),
      ),
    );
    streak = statuses.every((s) => s === 200) ? streak + 1 : 0;
    if (streak === 0 && Date.now() > deadline) {
      throw new Error(`Site is not ready at ${env.baseUrl}: ${paths.map((p, i) => `${p}=${statuses[i]}`).join(', ')}`);
    }
    if (streak === 0) await new Promise((resolve) => setTimeout(resolve, 1_000));
  }
}
