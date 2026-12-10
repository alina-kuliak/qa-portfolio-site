import { SOCIAL_LINKS } from '../../lib/i18n/catalog';
import { caseId } from '../../lib/testrail';
import { expect, test } from '../fixtures';

/** The site bar is the only header; the theme's header, footer and sticky search are removed. */
test.describe('Layout', () => {
  test('home page shows the owner name as its heading', { tag: '@smoke' }, async ({ sitePage, strings }) => {
    caseId({ en: 'C1011', uk: 'C2011' });

    await sitePage.openPage('home');

    await expect(sitePage.heading).toHaveText(strings.ownerName);
    await expect(sitePage.heading).not.toHaveText(strings.pages.home.title);
  });

  test('every page has one site header, one navigation menu and no theme search', async ({ sitePage }) => {
    caseId({ en: 'C1012', uk: 'C2012' });

    await sitePage.openPage('experience');

    await expect(sitePage.page.locator('header')).toHaveCount(1);
    await expect(sitePage.page.getByRole('navigation', { name: 'Site' })).toHaveCount(1);
    await expect(sitePage.page.getByRole('search')).toHaveCount(0);
    await expect(sitePage.page.getByRole('searchbox')).toHaveCount(0);
  });

  test('footer has the owner name and links to LinkedIn and GitHub only', async ({ sitePage, strings }) => {
    caseId({ en: 'C1013', uk: 'C2013' });

    await sitePage.openPage('contact');

    await expect(sitePage.footer).toContainText(strings.ownerName);
    await expect(sitePage.footer).not.toContainText('WordPress');
    await expect(sitePage.footer.getByRole('link')).toHaveCount(Object.keys(SOCIAL_LINKS).length);
    for (const [key, link] of Object.entries(SOCIAL_LINKS)) {
      await expect(sitePage.socialLink(key)).toHaveText(link.name);
      await expect(sitePage.socialLink(key)).toHaveAttribute('href', link.href);
      await expect(sitePage.socialLink(key)).toHaveAttribute('rel', /noopener/);
    }
  });
});
