import { SITE_NAME } from '../../lib/i18n/catalog';
import { caseId } from '../../lib/testrail';
import { expect, test } from '../fixtures';

test.describe('Smoke', { tag: '@smoke' }, () => {
  test('home page opens with site navigation and language switcher', async ({ sitePage, strings }) => {
    caseId({ en: 'C1001', uk: 'C2001' });

    await sitePage.openPage('home');

    await expect(sitePage.page).toHaveTitle(new RegExp(SITE_NAME));
    await expect(sitePage.page.locator('html')).toHaveAttribute('lang', strings.htmlLang);
    await expect(sitePage.siteNav).toBeVisible();
    await expect(sitePage.langSwitcher).toBeVisible();
  });
});
