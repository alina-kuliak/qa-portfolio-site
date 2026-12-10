import { LOCALES, t } from '../../lib/i18n/catalog';
import { caseId } from '../../lib/testrail';
import { expect, test } from '../fixtures';

/** Read-only checks of the admin area: nothing here changes the site. */
test.describe('wp-admin (read-only)', () => {
  test('dashboard opens for the administrator', { tag: '@smoke' }, async ({ admin }) => {
    caseId('C1601');

    await admin.open('index.php');

    await expect(admin.heading).toHaveText('Dashboard');
    await expect(admin.page.locator('#wp-admin-bar-my-account')).toBeVisible();
  });

  test('Polylang has both site languages', async ({ admin }) => {
    caseId('C1602');

    await admin.open('admin.php?page=mlang');

    for (const locale of LOCALES) {
      await expect(admin.listRows().filter({ hasText: t(locale).languageName })).toHaveCount(1);
    }
  });

  test('every page has a translation', async ({ admin }) => {
    caseId('C1603');

    await admin.open('edit.php?post_type=page&lang=all');

    for (const locale of LOCALES) {
      for (const page of Object.values(t(locale).pages)) {
        await expect(admin.listRows().filter({ hasText: page.title }).first()).toBeVisible();
      }
    }
  });

  test('there is one contact form per language', async ({ admin }) => {
    caseId('C1604');

    await admin.open('admin.php?page=wpcf7');

    await expect(admin.listRows()).toHaveText([/Contact \(EN\)/, /Contact \(UK\)/]);
  });
});
