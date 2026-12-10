import { test } from '@playwright/test';
import type { Locale } from './i18n/catalog';

type CaseId = `C${number}`;

/**
 * Links the running test to its TestRail case. One spec runs in both locales and each
 * locale has its own case, so a per-locale map picks the ID from the current project.
 * Locale-independent tests (wp-admin) pass a single ID.
 * The reporter (reporters/testrail-reporter.ts) reads these annotations.
 */
export function caseId(ids: CaseId | Record<Locale, CaseId>): void {
  const info = test.info();
  const locale = (info.project.use as { siteLocale?: Locale }).siteLocale ?? 'en';
  const id = typeof ids === 'string' ? ids : ids[locale];
  info.annotations.push({ type: 'testrail', description: id });
}
