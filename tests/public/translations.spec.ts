import { absoluteUrl } from '../../config/env';
import { LOCALES, PAGE_KEYS, t } from '../../lib/i18n/catalog';
import { caseId } from '../../lib/testrail';
import { expect, test } from '../fixtures';

/**
 * i18n / SEO contract of translated content: every page and post declares its language
 * and points search engines to its translation (hreflang), and the pairs are reciprocal.
 */
test.describe('Translations', () => {
  for (const key of PAGE_KEYS) {
    test(`page "${key}" declares hreflang alternates for both languages`, async ({ sitePage, strings }) => {
      caseId({ en: 'C1201', uk: 'C2201' });

      await sitePage.open(strings.pages[key].path);

      await expect(sitePage.page.locator('html')).toHaveAttribute('lang', strings.htmlLang);
      for (const locale of LOCALES) {
        await expect(sitePage.hreflangLink(t(locale).hreflang)).toHaveAttribute(
          'href',
          absoluteUrl(t(locale).pages[key].path),
        );
      }
    });
  }

  test('notes are linked to their translations', async ({ sitePage, strings }) => {
    caseId({ en: 'C1202', uk: 'C2202' });

    for (const [i, post] of strings.posts.entries()) {
      await sitePage.open(post.path);

      await expect(sitePage.heading).toHaveText(post.title);
      for (const locale of LOCALES) {
        await expect(sitePage.hreflangLink(t(locale).hreflang)).toHaveAttribute(
          'href',
          absoluteUrl(t(locale).posts[i].path),
        );
      }
    }
  });
});
