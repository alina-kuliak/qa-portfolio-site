# QA portfolio site + Playwright tests

My portfolio site (English / Ukrainian) and the Playwright + TypeScript tests that check it on every change.
A second, larger example shows the same approach on a bilingual WordPress site.

The site has a dark black-and-blue design with a testing theme: a faint test grid with drifting assertion glyphs in the background, and a 3D sphere in the hero whose test points turn blue as a scan ring passes over them (some flash red first: a bug found, then fixed and verified).

- **Site:** https://qa-company.site (published from `site/` by GitHub Pages after the tests pass)
- **CV:** [English](site/assets/Alina_Kuliak_QA_CV.pdf) · [Ukrainian](site/assets/Alina_Kuliak_QA_CV_uk.pdf)
- **Other work:** [Qa-Portfolio](https://github.com/alina-kuliak/Qa-Portfolio): test cases, bug reports, API tests, SQL

## Quick start

```bash
npm ci
npx playwright install chromium
npm run test:site        # 36 tests, about a minute
npm run report           # HTML report
```

To look at the site: `npm run site:serve`, then open http://127.0.0.1:9500.

## Portfolio site: what is tested

Every spec runs on the English and the Ukrainian page; mobile specs run on a Pixel 7 viewport.

| Area | Spec | Checks |
|---|---|---|
| Smoke | `tests/site/smoke.spec.ts` | HTTP 200, title, `<html lang>`, name in h1, styles applied, no console errors; 4 stats, cards 01–06 with one accent |
| Language | `language.spec.ts` | both languages in the switcher, current one marked, switching opens the translation with the same structure, `hreflang` alternates |
| Navigation and links | `navigation.spec.ts` | every menu item scrolls to its section below the sticky header, every anchor has a target, external links open safely, CV downloads as PDF, styles, scripts, icons and images load |
| Mobile | `mobile.spec.ts` | no horizontal scroll, one-column layout, menu items are at least 24 px tall and land below the sticky header |
| Accessibility | `accessibility.spec.ts` | axe-core with WCAG 2.1 AA rules (contrast included) on the whole page in its final state, one h1 and no skipped heading levels, alt text, skip link |

Three real issues the tests found and I fixed:
- the logo's accessible name did not contain its visible text "AK" (axe, `label-content-name-mismatch`);
- on Linux fonts the mobile menu links were 18 px tall, below the 24 px minimum of WCAG 2.2 (2.5.8 Target Size). Windows rendered them taller, so only CI caught it;
- after the redesign, content below the fold faded out for 0.7 s on every page load: the script that enables scroll reveals runs after the first paint, so the hiding itself was animated. axe caught half-transparent text in CI (`color-contrast`); now only the reveal is animated, and the axe test checks the page with reduced motion, so every block is visible and checked, not just the first screen.

## How it is built

- **One spec, two languages.** The locale is a Playwright project option (`site-en`, `site-uk`, `site-en-mobile`, `site-uk-mobile`); expected text comes from `lib/site/catalog.ts`, never from the spec.
- **Page Object Model.** `pages/site/PortfolioPage.ts`; stable locators by role and label first, `data-testid` where the page provides it.
- **No framework, no build step.** Plain HTML and CSS that work without JavaScript; `site/js/main.js` only adds the motion (background, stat counters, scroll reveals, the 3D scene) and respects `prefers-reduced-motion`. Three.js r128 is vendored in `site/js/vendor/`, so the page makes no third-party requests.
- **No fixed waits.** A dependency-free local server (`scripts/serve-site.mjs`); ESLint fails the build on `waitForTimeout`, `force`, `networkidle` and focused tests.
- **TestRail.** `caseId({ en: 'C3001', uk: 'C4001' })` links a test to its case per locale; `reporters/testrail-reporter.ts` sends results to a run, or writes `test-results/testrail-results.json` when no TestRail variables are set.
- **Any environment.** `SITE_URL=https://qa-company.site npm run test:site` runs the same specs against the published site.
- **CI.** `.github/workflows/tests.yml`: type check, lint and the site suite on every push and pull request; `pages.yml` publishes `site/` only after that passes.

## WordPress example

A bilingual CV site on WordPress (Polylang, Contact Form 7) in [WordPress Playground](https://wordpress.github.io/wordpress-playground/): PHP in WebAssembly, no Docker, a fresh seeded site on every run. It shows how I test a CMS: content in two languages, translations linked by `hreflang`, search per language, a contact form, and wp-admin with cleanup after writes.

```bash
npm run test:wp                 # boots WordPress, seeds content, runs 76 tests (about 5 minutes)
WP_PORT=9410 npm run test:wp    # if port 9400 is taken
```

Specs live in `tests/public`, `tests/forms` and `tests/wp-admin`; the site's plugin and seed are in `wp/`. In CI this suite runs nightly and on demand, and does not block changes.

**Known issue:** on some cold starts the Ukrainian home page `/uk/` answers 301 to `/uk/golovna/` instead of 200 for several minutes, and the warm-up check stops the run. It comes from Polylang's front-page cache after seeding and is still open.

## Checks

`npm run check`: TypeScript, ESLint, and `--list` for both suites.
