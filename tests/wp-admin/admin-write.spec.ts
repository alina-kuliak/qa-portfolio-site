import { caseId } from '../../lib/testrail';
import { expect, test } from '../fixtures';

/**
 * Admin actions that change data. Every created object is marked with [PW-E2E]
 * and removed in afterEach through the REST API, even if the test fails half-way.
 */
test.describe('wp-admin (writes)', () => {
  const created: number[] = [];

  test.afterEach(async ({ admin }) => {
    if (created.length === 0) return;
    await admin.open('index.php');
    const nonce = await admin.restNonce();
    while (created.length > 0) {
      const id = created.pop();
      const response = await admin.page.request.delete(`/wp-json/wp/v2/posts/${id}?force=true`, {
        headers: { 'X-WP-Nonce': nonce },
      });
      expect(response.status(), `cleanup of post ${id}`).toBe(200);
    }
  });

  test('Quick Draft saves a draft that appears in the posts list', async ({ admin }) => {
    caseId('C1701');
    const title = `[PW-E2E] Draft ${Date.now()}`;
    const quickDraft = admin.page.locator('#dashboard_quick_press');

    await admin.open('index.php');
    await quickDraft.getByLabel('Title').fill(title);
    await quickDraft.getByLabel('Content').fill('Created by an automated test.');
    await quickDraft.getByRole('button', { name: 'Save Draft' }).click();

    const recent = quickDraft.getByRole('link', { name: title });
    await expect(recent).toBeVisible();
    const href = await recent.getAttribute('href');
    created.push(Number(new URL(href ?? '', admin.page.url()).searchParams.get('post')));

    await admin.open('edit.php?post_status=draft&post_type=post');
    await expect(admin.listRows().filter({ hasText: title })).toHaveCount(1);
  });
});
