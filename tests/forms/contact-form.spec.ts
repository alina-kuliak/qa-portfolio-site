import { caseId } from '../../lib/testrail';
import { expect, test } from '../fixtures';

/**
 * Contact Form 7: validation and successful submit in both languages.
 * The test site skips real mail (see wp/mu-plugins), so a submit has no side effects.
 */
test.describe('Contact form', () => {
  test.beforeEach(async ({ contactPage }) => {
    await contactPage.open();
  });

  test('form is in the page language', async ({ contactPage, strings }) => {
    caseId({ en: 'C1500', uk: 'C2500' });

    await expect(contactPage.container).toHaveAttribute('lang', strings.htmlLang);
    await expect(contactPage.nameInput).toBeVisible();
    await expect(contactPage.emailInput).toBeVisible();
    await expect(contactPage.messageInput).toBeVisible();
    await expect(contactPage.submitButton).toBeVisible();
  });

  test('empty submit shows a required-field error under every field', async ({ contactPage, strings }) => {
    caseId({ en: 'C1501', uk: 'C2501' });

    await contactPage.submit();

    await expect(contactPage.response).toHaveText(strings.contact.validationError);
    for (const field of ['name', 'email', 'message'] as const) {
      await expect(contactPage.fieldError(field)).toHaveText(strings.contact.required);
    }
    await expect(contactPage.nameInput).toHaveAttribute('aria-invalid', 'true');
  });

  for (const email of ['reader', 'reader@', 'reader@example', '@example.com']) {
    test(`invalid email "${email}" is rejected`, async ({ contactPage, strings }) => {
      caseId({ en: 'C1502', uk: 'C2502' });

      await contactPage.fillForm({ name: 'Olena', email, message: 'Hello!' });
      await contactPage.submit();

      await expect(contactPage.fieldError('email')).toHaveText(strings.contact.invalidEmail);
      await expect(contactPage.fieldError('name')).toBeHidden();
    });
  }

  test('valid message is sent and the form is cleared', async ({ contactPage, strings }) => {
    caseId({ en: 'C1503', uk: 'C2503' });

    await contactPage.fillForm({ name: 'Olena', email: 'olena@example.com', message: 'When is the next meeting?' });
    await contactPage.submit();

    await expect(contactPage.response).toHaveText(strings.contact.success);
    await expect(contactPage.nameInput).toHaveValue('');
    await expect(contactPage.emailInput).toHaveValue('');
    await expect(contactPage.messageInput).toHaveValue('');
  });
});
