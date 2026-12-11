import AxeBuilder from '@axe-core/playwright';
import { caseId } from '../../lib/testrail';
import { expect, test } from './fixtures';

test.describe('Portfolio · accessibility', () => {
  test('no WCAG 2.1 AA violations (axe), including colour contrast', async ({ portfolio, page }) => {
    caseId({ en: 'C3401', uk: 'C4401' });
    // Check the page in its final state: with reduced motion every scroll-reveal block is shown at once.
    // Otherwise axe skips blocks still hidden below the fold, or catches one mid-fade and reports
    // contrast of half-transparent text.
    await page.emulateMedia({ reducedMotion: 'reduce' });

    await portfolio.open();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();

    const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} × ${v.nodes[0]?.target.join(' ')}`);
    expect(summary).toEqual([]);
  });

  test('one h1 and no skipped heading levels', async ({ portfolio, page }) => {
    caseId({ en: 'C3402', uk: 'C4402' });

    await portfolio.open();

    const levels = await page.locator('h1, h2, h3, h4, h5, h6').evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    expect(levels[0]).toBe(1);
    const skipped = levels.flatMap((level, i) => (i > 0 && level - levels[i - 1] > 1 ? [`h${levels[i - 1]} → h${level}`] : []));
    expect(skipped, 'skipped heading levels').toEqual([]);
  });

  test('images have alt text, the portrait is named and actually loads', async ({ portfolio, strings, page }) => {
    caseId({ en: 'C3403', uk: 'C4403' });

    await portfolio.open();

    for (const img of await page.locator('img').all()) {
      await expect(img).toHaveAttribute('alt', /\S/);
    }
    const photo = portfolio.portrait.getByRole('img', { name: strings.ownerName });
    await expect(photo).toBeVisible();
    // A broken src still renders the alt text, so check the decoded size too.
    expect(await photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  });

  test('skip link moves focus to the main content', async ({ portfolio, page }) => {
    caseId({ en: 'C3404', uk: 'C4404' });

    await portfolio.open();
    await page.keyboard.press('Tab');
    const skip = page.locator('.skip-link');
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/#main$/);
  });
});
