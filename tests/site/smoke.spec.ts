import { caseId } from '../../lib/testrail';
import { expect, test } from './fixtures';

test.describe('Portfolio · smoke', { tag: '@smoke' }, () => {
  test('page opens with name, language, styles and no errors', async ({ portfolio, strings, page }) => {
    caseId({ en: 'C3001', uk: 'C4001' });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

    await portfolio.open();

    await expect(page).toHaveTitle(new RegExp(strings.titleIncludes));
    await expect(page.locator('html')).toHaveAttribute('lang', strings.htmlLang);
    await expect(portfolio.heading).toContainText(strings.ownerName);
    await expect(portfolio.header).toBeVisible();
    // The stylesheet is applied: dark background, not the browser's white.
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(7, 11, 20)');
    expect(errors, 'console and page errors').toEqual([]);
  });

  test('hero has four stats and six numbered cards, one of them accented', async ({ portfolio, strings }) => {
    caseId({ en: 'C3002', uk: 'C4002' });

    await portfolio.open();

    await expect(portfolio.stats).toHaveCount(4);
    await expect(portfolio.cards.locator('.card-number')).toHaveText(['01', '02', '03', '04', '05', '06']);
    await expect(portfolio.cards.and(portfolio.page.locator('.card-accent'))).toHaveCount(1);
    await expect(portfolio.card(strings.accentCard)).toHaveClass(/card-accent/);
  });
});
