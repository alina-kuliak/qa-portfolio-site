import { test as base, expect } from '@playwright/test';
import { t, type Locale, type Strings } from '../lib/i18n/catalog';
import { BasePage } from '../pages/BasePage';
import { ContactPage } from '../pages/ContactPage';
import { PostListPage } from '../pages/PostListPage';
import { WpAdminPage } from '../pages/admin/WpAdminPage';

interface Options {
  /** Set per Playwright project (public-en / public-uk …): one spec, both languages. */
  siteLocale: Locale;
}

interface Fixtures {
  strings: Strings;
  sitePage: BasePage;
  contactPage: ContactPage;
  postList: PostListPage;
  admin: WpAdminPage;
}

export const test = base.extend<Options & Fixtures>({
  siteLocale: ['en', { option: true }],
  strings: async ({ siteLocale }, use) => use(t(siteLocale)),
  sitePage: async ({ page, siteLocale }, use) => use(new BasePage(page, siteLocale)),
  contactPage: async ({ page, siteLocale }, use) => use(new ContactPage(page, siteLocale)),
  postList: async ({ page, siteLocale }, use) => use(new PostListPage(page, siteLocale)),
  admin: async ({ page }, use) => use(new WpAdminPage(page)),
});

export { expect };
