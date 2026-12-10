import { expect, test, type Locator, type Page } from '@playwright/test';
import type { Locale } from '../../lib/i18n/catalog';
import { siteCatalog, type SectionId, type SiteStrings } from '../../lib/site/catalog';

/** The one-page portfolio site: header, hero, numbered cards, experience, projects, contact. */
export class PortfolioPage {
  readonly strings: SiteStrings;
  readonly header: Locator;
  readonly nav: Locator;
  readonly langSwitcher: Locator;
  readonly heading: Locator;
  readonly cvButton: Locator;
  readonly portrait: Locator;
  readonly stats: Locator;
  readonly cards: Locator;
  readonly social: Locator;
  readonly footer: Locator;

  constructor(
    readonly page: Page,
    readonly locale: Locale,
  ) {
    this.strings = siteCatalog[locale];
    this.header = page.getByTestId('site-header');
    this.nav = page.getByTestId('site-nav');
    this.langSwitcher = page.getByTestId('lang-switcher');
    this.heading = page.getByRole('heading', { level: 1 });
    this.cvButton = page.getByTestId('cv-download');
    this.portrait = page.getByTestId('portrait');
    this.stats = page.getByTestId('stats').getByRole('listitem');
    this.cards = page.getByTestId('cards').locator(':scope > li');
    this.social = page.getByTestId('social');
    this.footer = page.getByTestId('site-footer');
  }

  async open(locale: Locale = this.locale): Promise<void> {
    const path = siteCatalog[locale].path;
    const response = await this.page.goto(path);
    expect(response?.status(), `HTTP status of ${path}`).toBe(200);
  }

  /** Absolute URL of a language version, resolved against the configured baseURL. */
  urlOf(locale: Locale): string {
    return new URL(siteCatalog[locale].path, test.info().project.use.baseURL).href;
  }

  navLink(id: SectionId): Locator {
    return this.nav.getByRole('link', { name: this.strings.nav[id], exact: true });
  }

  section(id: SectionId): Locator {
    return this.page.locator(`section#${id}`);
  }

  languageLink(locale: Locale): Locator {
    return this.langSwitcher.locator(`a[hreflang="${locale}"]`);
  }

  card(number: string): Locator {
    return this.cards.filter({ has: this.page.locator('.card-number', { hasText: number }) });
  }
}
