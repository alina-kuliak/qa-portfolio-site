import { SECTION_IDS, SOCIAL } from '../../lib/site/catalog';
import { caseId } from '../../lib/testrail';
import { expect, test } from './fixtures';

test.describe('Portfolio · navigation and links', () => {
  test('every menu item scrolls to its section', async ({ portfolio, page }) => {
    caseId({ en: 'C3201', uk: 'C4201' });

    await portfolio.open();

    for (const id of SECTION_IDS) {
      await portfolio.navLink(id).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(portfolio.section(id)).toBeInViewport();
      // The sticky header must not cover the section title.
      const header = await portfolio.header.boundingBox();
      const title = await portfolio.section(id).getByRole('heading', { level: 2 }).boundingBox();
      expect(title!.y, `title of #${id} below the sticky header`).toBeGreaterThanOrEqual(header!.y + header!.height - 1);
    }
  });

  test('every in-page anchor has a target', async ({ portfolio, page }) => {
    caseId({ en: 'C3202', uk: 'C4202' });

    await portfolio.open();

    const hashes = await page.locator('a[href^="#"]').evaluateAll((links) => links.map((a) => a.getAttribute('href')!));
    expect(hashes.length).toBeGreaterThan(0);
    for (const hash of new Set(hashes)) {
      await expect(page.locator(hash), `target of ${hash}`).toHaveCount(1);
    }
  });

  test('external links open in a new tab safely, social links are correct', async ({ portfolio, page }) => {
    caseId({ en: 'C3203', uk: 'C4203' });

    await portfolio.open();

    const external = page.locator('a[href^="http"]');
    expect(await external.count()).toBeGreaterThan(0);
    for (const link of await external.all()) {
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
    for (const [key, href] of Object.entries(SOCIAL)) {
      await expect(portfolio.social.locator(`[data-social="${key}"]`)).toHaveAttribute('href', href);
    }
  });

  test('contacts: LinkedIn, Telegram, email and GitHub, no phone number', async ({ portfolio, page }) => {
    caseId({ en: 'C3206', uk: 'C4206' });

    await portfolio.open();

    const links = portfolio.social.getByRole('link');
    await expect(links).toHaveCount(Object.keys(SOCIAL).length);
    expect(await links.evaluateAll((as) => as.map((a) => a.getAttribute('data-social')))).toEqual(Object.keys(SOCIAL));
    // mailto must not open an empty tab.
    await expect(portfolio.social.locator('[data-social="email"]')).not.toHaveAttribute('target', /.+/);

    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    const text = await page.locator('body').innerText();
    expect(text, 'no phone number in the page text').not.toMatch(/\+\d[\d\s().-]{8,}\d/);
  });

  test('CV button downloads the PDF in the page language', async ({ portfolio, page, request }) => {
    caseId({ en: 'C3204', uk: 'C4204' });

    await portfolio.open();
    await expect(portfolio.cvButton).toHaveText(portfolio.strings.downloadCv);

    const downloadPromise = page.waitForEvent('download');
    await portfolio.cvButton.click();
    expect((await downloadPromise).suggestedFilename()).toBe(portfolio.strings.cvFile);

    const response = await request.get(`assets/${portfolio.strings.cvFile}`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/pdf');
  });

  test('stylesheet, favicons and local assets load', async ({ portfolio, page, request }) => {
    caseId({ en: 'C3205', uk: 'C4205' });

    await portfolio.open();

    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveCount(1);
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
    const urls = await page.locator('link[rel="stylesheet"], link[rel="icon"], link[rel="apple-touch-icon"], script[src], img[src], a[download]').evaluateAll((els) =>
      els.map((el) => (el as HTMLLinkElement).href || (el as HTMLImageElement | HTMLScriptElement).src),
    );
    for (const url of new Set(urls)) {
      expect((await request.get(url)).status(), url).toBe(200);
    }
  });
});
