import { absoluteUrl } from '../../config/env';
import { LOCALES, PAGE_KEYS, otherLocale, t } from '../../lib/i18n/catalog';
import { caseId } from '../../lib/testrail';
import { expect, test } from '../fixtures';

test.describe('Language switcher', () => {
  test('lists both languages and marks the current one', { tag: '@smoke' }, async ({ sitePage, siteLocale }) => {
    caseId({ en: 'C1101', uk: 'C2101' });

    await sitePage.openPage('experience');

    for (const locale of LOCALES) {
      await expect(sitePage.languageLink(locale)).toHaveText(t(locale).languageName);
      await expect(sitePage.languageLink(locale)).toHaveAttribute('lang', t(locale).htmlLang);
    }
    await expect(sitePage.languageLink(siteLocale)).toHaveAttribute('aria-current', 'true');
    await expect(sitePage.languageLink(otherLocale(siteLocale))).not.toHaveAttribute('aria-current', 'true');
  });

  for (const key of PAGE_KEYS) {
    test(`on "${key}" opens the translation of the same page`, async ({ sitePage, strings, siteLocale }) => {
      caseId({ en: 'C1102', uk: 'C2102' });
      const target = t(otherLocale(siteLocale));

      await sitePage.open(strings.pages[key].path);
      await sitePage.switchLanguage(otherLocale(siteLocale));

      await expect(sitePage.page).toHaveURL(absoluteUrl(target.pages[key].path));
      await expect(sitePage.navLink(key)).toHaveText(target.pages[key].title);
    });
  }

  test('on a note opens the translated note', async ({ sitePage, strings, siteLocale }) => {
    caseId({ en: 'C1103', uk: 'C2103' });
    const target = t(otherLocale(siteLocale));

    for (const [i, post] of strings.posts.entries()) {
      await sitePage.open(post.path);
      await sitePage.switchLanguage(otherLocale(siteLocale));

      await expect(sitePage.page).toHaveURL(absoluteUrl(target.posts[i].path));
      await expect(sitePage.heading).toHaveText(target.posts[i].title);
    }
  });

  test('remembers the chosen language', async ({ sitePage, strings, siteLocale, context }) => {
    caseId({ en: 'C1104', uk: 'C2104' });
    const chosen = otherLocale(siteLocale);

    await sitePage.open(strings.pages.experience.path);
    await sitePage.switchLanguage(chosen);

    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === 'pll_language')?.value).toBe(chosen);
  });
});
