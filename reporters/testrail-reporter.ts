import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

/**
 * Sends results to a TestRail run by case ID (see lib/testrail.ts).
 *
 * Live mode: set TESTRAIL_URL, TESTRAIL_USER, TESTRAIL_API_KEY and TESTRAIL_RUN_ID.
 * Dry run (default): the payload is written to test-results/testrail-results.json,
 * so the mapping can be reviewed without a TestRail instance.
 *
 * One case can be covered by several tests (e.g. one per menu item): the case fails
 * if any of them failed.
 */

const STATUS = { passed: 1, failed: 5 } as const;

interface CaseResult {
  case_id: number;
  status_id: number;
  comment: string;
  elapsed?: string;
}

export default class TestRailReporter implements Reporter {
  private readonly results = new Map<number, CaseResult>();

  onTestEnd(test: TestCase, result: TestResult): void {
    if (result.status === 'skipped' || result.status === 'interrupted') return;
    const ids = [...test.annotations, ...result.annotations]
      .filter((a) => a.type === 'testrail' && a.description)
      .map((a) => Number(a.description?.replace(/^C/, '')));

    const passed = result.status === 'passed';
    const line = `${passed ? 'Passed' : 'Failed'}: ${test.titlePath().slice(1).join(' › ')}`;
    const errorLine = result.error?.message?.split('\n')[0];

    for (const id of new Set(ids)) {
      const previous = this.results.get(id);
      const statusId = previous?.status_id === STATUS.failed || !passed ? STATUS.failed : STATUS.passed;
      const comment = [previous?.comment, line, !passed && errorLine ? `  ${errorLine}` : '']
        .filter(Boolean)
        .join('\n');
      this.results.set(id, { case_id: id, status_id: statusId, comment });
    }
  }

  async onEnd(): Promise<void> {
    const results = [...this.results.values()];
    if (results.length === 0) return;
    const { TESTRAIL_URL, TESTRAIL_USER, TESTRAIL_API_KEY, TESTRAIL_RUN_ID } = process.env;

    if (!TESTRAIL_URL || !TESTRAIL_USER || !TESTRAIL_API_KEY || !TESTRAIL_RUN_ID) {
      const file = path.join('test-results', 'testrail-results.json');
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify({ results }, null, 2));
      console.log(`TestRail dry run: ${results.length} case results written to ${file}`);
      return;
    }

    const url = `${TESTRAIL_URL.replace(/\/$/, '')}/index.php?/api/v2/add_results_for_cases/${TESTRAIL_RUN_ID}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(`${TESTRAIL_USER}:${TESTRAIL_API_KEY}`).toString('base64')}`,
      },
      body: JSON.stringify({ results }),
    });
    if (!response.ok) {
      console.error(`TestRail: HTTP ${response.status} ${await response.text()}`);
      return;
    }
    console.log(`TestRail: ${results.length} case results sent to run R${TESTRAIL_RUN_ID}`);
  }
}
