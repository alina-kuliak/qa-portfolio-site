import { SECTION_IDS } from '../../lib/site/catalog';
import { caseId } from '../../lib/testrail';
import { expect, test } from './fixtures';

/** Runs only in the *-mobile projects (Pixel 7 viewport, touch). */
test.describe('Portfolio · mobile', () => {
  test('no horizontal scroll and readable hero', async ({ portfolio, page }) => {
    caseId({ en: 'C3301', uk: 'C4301' });

    await portfolio.open();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(0);
    await expect(portfolio.heading).toBeInViewport();
    await expect(portfolio.cvButton).toBeVisible();
    await expect(portfolio.langSwitcher).toBeVisible();
  });

  test('cards and projects stack in one column', async ({ portfolio, page }) => {
    caseId({ en: 'C3302', uk: 'C4302' });

    await portfolio.open();

    for (const list of [portfolio.cards, page.getByTestId('projects').locator(':scope > li')]) {
      const lefts = await list.evaluateAll((items) => items.map((i) => Math.round(i.getBoundingClientRect().left)));
      expect(new Set(lefts).size, 'one column: every item starts at the same x').toBe(1);
    }
  });

  test('menu items can be tapped and reach their sections', async ({ portfolio, page }) => {
    caseId({ en: 'C3303', uk: 'C4303' });

    await portfolio.open();

    for (const id of SECTION_IDS) {
      const link = portfolio.navLink(id);
      await link.scrollIntoViewIfNeeded();
      const box = await link.boundingBox();
      expect(box!.height, `tap target height of "${id}"`).toBeGreaterThanOrEqual(20);
      await link.tap();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(portfolio.section(id)).toBeInViewport();
    }
  });
});
