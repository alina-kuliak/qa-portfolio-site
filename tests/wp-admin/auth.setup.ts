import { test as setup } from '../fixtures';

export const ADMIN_STATE = '.auth/admin.json';

/** Logs in once and stores the session for every wp-admin spec. */
setup('log in to wp-admin', async ({ admin, page }) => {
  await admin.login();
  await page.context().storageState({ path: ADMIN_STATE });
});
