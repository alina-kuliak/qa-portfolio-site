import { expect, type Locator, type Page } from '@playwright/test';
import type { Locale } from '../lib/i18n/catalog';
import { BasePage } from './BasePage';

export type ContactField = 'name' | 'email' | 'message';

/** CF7 field names from the form template (wp/seed/seed.php). */
const FIELD_NAMES: Record<ContactField, string> = {
  name: 'your-name',
  email: 'your-email',
  message: 'your-message',
};

export interface ContactData {
  name: string;
  email: string;
  message: string;
}

/** Contact page with a Contact Form 7 form (one form per language). */
export class ContactPage extends BasePage {
  /** CF7 wrapper: carries the form's own lang attribute. */
  readonly container: Locator;
  readonly form: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly messageInput: Locator;
  readonly submitButton: Locator;
  /** Summary message under the form (validation error or success). */
  readonly response: Locator;

  constructor(page: Page, locale: Locale) {
    super(page, locale);
    const c = this.strings.contact;
    this.container = page.locator('.wpcf7');
    this.form = this.container.locator('form.wpcf7-form');
    this.nameInput = this.form.getByLabel(c.nameLabel);
    this.emailInput = this.form.getByLabel(c.emailLabel);
    this.messageInput = this.form.getByLabel(c.messageLabel);
    this.submitButton = this.form.getByRole('button', { name: c.submit });
    this.response = this.form.locator('.wpcf7-response-output');
  }

  async open(): Promise<null> {
    await super.open(this.strings.pages.contact.path);
    await expect(this.form).toBeVisible();
    return null;
  }

  async fillForm(data: Partial<ContactData>): Promise<void> {
    if (data.name !== undefined) await this.nameInput.fill(data.name);
    if (data.email !== undefined) await this.emailInput.fill(data.email);
    if (data.message !== undefined) await this.messageInput.fill(data.message);
  }

  /** Submits and waits for Contact Form 7's REST answer, not for a fixed time. */
  async submit(): Promise<void> {
    const feedback = this.page.waitForResponse(
      (r) => r.url().includes('/contact-form-7/v1/contact-forms/') && r.url().endsWith('/feedback'),
      { timeout: 20_000 },
    );
    await this.submitButton.click();
    expect((await feedback).ok(), 'CF7 feedback request').toBe(true);
    await expect(this.response).not.toBeEmpty();
  }

  /** Inline error shown under a field after a failed submit. */
  fieldError(field: ContactField): Locator {
    return this.form.locator(`.wpcf7-form-control-wrap[data-name="${FIELD_NAMES[field]}"] .wpcf7-not-valid-tip`);
  }
}
