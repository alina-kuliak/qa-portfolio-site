import { absoluteUrl } from '../../config/env';
import { PAGE_KEYS } from '../../lib/i18n/catalog';
import { caseId } from '../../lib/testrail';
import { expect, test } from '../fixtures';

test.describe('Site navigation', () => {
  test('menu shows every page in the current language', async ({ sitePage, strings }) => {
    caseId({ en: 'C1011', uk: 'C2011' });

    await sitePage.openPage('experience');

    for (const key of PAGE_KEYS) {
      await expect(sitePage.navLink(key), `menu item "${key}"`).toHaveText(strings.pages[key].title);
    }
  });

  for (const key of PAGE_KEYS) {
    test(`menu item "${key}" opens its page in the same language`, async ({ sitePage, strings }) => {
      caseId({ en: 'C1012', uk: 'C2012' });
      const target = strings.pages[key];

      await sitePage.openPage(key === 'experience' ? 'contact' : 'experience');
      await sitePage.navLink(key).click();

      await expect(sitePage.page).toHaveURL(absoluteUrl(target.path));
      await expect(sitePage.page.locator('html')).toHaveAttribute('lang', strings.htmlLang);
    });
  }
});
