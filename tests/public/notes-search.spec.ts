import { otherLocale, t } from '../../lib/i18n/catalog';
import { caseId } from '../../lib/testrail';
import { expect, test } from '../fixtures';

test.describe('Notes and search', () => {
  test('notes page lists only posts of the current language', async ({ postList, strings }) => {
    caseId({ en: 'C1301', uk: 'C2301' });

    await postList.openPage('notes');

    // Newest first: the seed publishes posts in catalog order.
    await expect(postList.postTitles).toHaveText(strings.posts.map((p) => p.title).reverse());
  });

  test('search finds a post in the current language', async ({ postList, strings }) => {
    caseId({ en: 'C1302', uk: 'C2302' });

    await postList.search(strings.search.term);

    await expect(postList.postTitles).toHaveText([strings.search.expectedTitle]);
  });

  test('search does not return posts of the other language', async ({ postList, siteLocale }) => {
    caseId({ en: 'C1303', uk: 'C2303' });

    await postList.search(t(otherLocale(siteLocale)).search.term);

    await expect(postList.postTitles).toHaveCount(0);
  });
});
