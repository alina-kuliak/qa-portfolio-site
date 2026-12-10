import { expect, type Locator, type Page } from '@playwright/test';
import { env } from '../../config/env';

/** wp-admin screens used by the admin specs. */
export class WpAdminPage {
  readonly heading: Locator;

  constructor(readonly page: Page) {
    this.heading = page.locator('#wpbody-content h1');
  }

  async login(user = env.adminUser, password = env.adminPassword): Promise<void> {
    await this.page.goto('/wp-login.php');
    await this.page.getByLabel('Username or Email Address').fill(user);
    await this.page.getByLabel('Password', { exact: true }).fill(password);
    await this.page.getByRole('button', { name: 'Log In' }).click();
    await expect(this.page.locator('#wpadminbar')).toBeVisible();
  }

  async open(path: string): Promise<void> {
    const response = await this.page.goto(`/wp-admin/${path}`);
    expect(response?.status(), `HTTP status of /wp-admin/${path}`).toBe(200);
  }

  /** Rows of the standard WP list table (posts, pages, plugins…). */
  listRows(): Locator {
    return this.page.locator('#the-list tr');
  }

  /** REST nonce of the logged-in session: lets API calls clean up what the UI created. */
  async restNonce(): Promise<string> {
    const nonce = await this.page.evaluate(
      () => (window as unknown as { wpApiSettings?: { nonce?: string } }).wpApiSettings?.nonce,
    );
    expect(nonce, 'wpApiSettings.nonce on the admin page').toBeTruthy();
    return nonce as string;
  }
}
