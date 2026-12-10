import type { Locator, Page } from '@playwright/test';
import type { Locale } from '../lib/i18n/catalog';
import { BasePage } from './BasePage';

/** Notes listing and search results: both render a list of post titles. */
export class PostListPage extends BasePage {
  readonly postTitles: Locator;

  constructor(page: Page, locale: Locale) {
    super(page, locale);
    this.postTitles = page.locator('main .wp-block-post-title');
  }

  async search(term: string): Promise<void> {
    const home = this.strings.pages.home.path;
    await this.open(`${home}?s=${encodeURIComponent(term)}`);
  }
}
