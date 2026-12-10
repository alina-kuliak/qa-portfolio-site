import { LOCALES } from '../../lib/i18n/catalog';
import { siteCatalog } from '../../lib/site/catalog';
import { caseId } from '../../lib/testrail';
import { expect, test } from './fixtures';

test.describe('Portfolio · language', () => {
  test('switcher lists both languages and marks the current one', async ({ portfolio, siteLocale }) => {
    caseId({ en: 'C3101', uk: 'C4101' });

    await portfolio.open();

    for (const locale of LOCALES) {
      await expect(portfolio.languageLink(locale)).toBeVisible();
    }
    await expect(portfolio.langSwitcher.locator('[aria-current]')).toHaveCount(1);
    await expect(portfolio.languageLink(siteLocale)).toHaveAttribute('aria-current', 'page');
  });

  test('switching language opens the translated page with the same structure', async ({ portfolio, siteLocale, page }) => {
    caseId({ en: 'C3102', uk: 'C4102' });
    const other = LOCALES.find((l) => l !== siteLocale)!;

    await portfolio.open();
    const counts = {
      sections: await page.locator('main section').count(),
      cards: await portfolio.cards.count(),
      jobs: await page.getByTestId('timeline').locator(':scope > li').count(),
      projects: await page.getByTestId('projects').locator(':scope > li').count(),
    };
    await portfolio.languageLink(other).click();

    await expect(page).toHaveURL(new RegExp(`${siteCatalog[other].path}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', siteCatalog[other].htmlLang);
    await expect(portfolio.heading).toContainText(siteCatalog[other].ownerName);
    await expect(page.locator('main section')).toHaveCount(counts.sections);
    await expect(portfolio.cards).toHaveCount(counts.cards);
    await expect(page.getByTestId('timeline').locator(':scope > li')).toHaveCount(counts.jobs);
    await expect(page.getByTestId('projects').locator(':scope > li')).toHaveCount(counts.projects);
  });

  test('hreflang alternates point at both pages and a default', async ({ portfolio, page }) => {
    caseId({ en: 'C3103', uk: 'C4103' });

    await portfolio.open();

    for (const locale of LOCALES) {
      const href = await page.locator(`link[rel="alternate"][hreflang="${locale}"]`).getAttribute('href');
      expect(new URL(href!).pathname, `hreflang=${locale}`).toBe(siteCatalog[locale].path);
    }
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
  });
});
