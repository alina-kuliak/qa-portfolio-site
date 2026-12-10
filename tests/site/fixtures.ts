import { test as base, expect } from '@playwright/test';
import type { Locale } from '../../lib/i18n/catalog';
import { siteCatalog, type SiteStrings } from '../../lib/site/catalog';
import { PortfolioPage } from '../../pages/site/PortfolioPage';

interface Options {
  /** Set per Playwright project (site-en / site-uk / …): one spec, both languages. */
  siteLocale: Locale;
}

interface Fixtures {
  strings: SiteStrings;
  portfolio: PortfolioPage;
}

export const test = base.extend<Options & Fixtures>({
  siteLocale: ['en', { option: true }],
  strings: async ({ siteLocale }, use) => use(siteCatalog[siteLocale]),
  portfolio: async ({ page, siteLocale }, use) => use(new PortfolioPage(page, siteLocale)),
});

export { expect };
