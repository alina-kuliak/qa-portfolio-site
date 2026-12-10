import { expect, type Locator, type Page, type Response } from '@playwright/test';
import { t, type Locale, type PageKey, type Strings } from '../lib/i18n/catalog';

/** Elements shared by every public page: site navigation and the language switcher. */
export class BasePage {
  readonly strings: Strings;
  readonly siteBar: Locator;
  readonly siteNav: Locator;
  readonly langSwitcher: Locator;
  readonly heading: Locator;
  readonly footer: Locator;

  constructor(
    readonly page: Page,
    readonly locale: Locale,
  ) {
    this.strings = t(locale);
    this.siteBar = page.getByTestId('site-bar');
    this.siteNav = page.getByTestId('site-nav');
    this.langSwitcher = page.getByTestId('lang-switcher');
    this.heading = page.getByRole('heading', { level: 1 });
    this.footer = page.getByTestId('site-footer');
  }

  /** A footer link by its data-social key (see SOCIAL_LINKS). */
  socialLink(key: string): Locator {
    return this.footer.locator(`[data-social="${key}"]`);
  }

  /** Opens a path and fails fast on anything but HTTP 200. */
  async open(path: string): Promise<Response | null> {
    const response = await this.page.goto(path);
    expect(response?.status(), `HTTP status of ${path}`).toBe(200);
    return response;
  }

  async openPage(key: PageKey): Promise<void> {
    await this.open(this.strings.pages[key].path);
  }

  navLink(key: PageKey): Locator {
    return this.siteNav.locator(`[data-nav="${key}"]`);
  }

  languageLink(locale: Locale): Locator {
    return this.langSwitcher.locator(`[data-lang="${locale}"]`);
  }

  async switchLanguage(to: Locale): Promise<void> {
    await this.languageLink(to).click();
    await expect(this.page.locator('html')).toHaveAttribute('lang', t(to).htmlLang);
  }

  /** <link rel="alternate" hreflang="…"> declared in <head>. */
  hreflangLink(hreflang: string): Locator {
    return this.page.locator(`head link[rel="alternate"][hreflang="${hreflang}"]`);
  }
}
