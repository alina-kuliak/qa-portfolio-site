import { PAGE_KEYS, SITE_NAME } from '../../lib/i18n/catalog';
import { caseId } from '../../lib/testrail';
import { expect, test } from '../fixtures';

/** Generic sweep: every page and post answers 200, has a title and throws no JS errors. */
test.describe('Page health', () => {
  test('pages and posts load without errors', async ({ sitePage, strings, page }) => {
    test.slow(); // one test walks through every page and post
    caseId({ en: 'C1401', uk: 'C2401' });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`${page.url()}: ${m.text()}`);
    });

    const targets = [...PAGE_KEYS.map((k) => strings.pages[k]), ...strings.posts];
    for (const target of targets) {
      await test.step(target.path, async () => {
        await sitePage.open(target.path);
        await expect(page).toHaveTitle(new RegExp(SITE_NAME));
        await expect(sitePage.siteBar).toBeVisible();
      });
    }

    expect(errors, 'console and page errors').toEqual([]);
  });
});
