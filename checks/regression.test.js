import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from '@playwright/test';
import { verifyTask } from '../support/board.js';
import RedactInputs from '../support/redact-inputs.js';

test('board checks compare rendered text and reject incomplete case data', async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true });
  const row = { column: 'Review', task: 'Sample', tags: ['Feature'] };
  await page.setContent(`
    <main><section><h2>Review (1)</h2>
      <article><h3>Sample</h3><span class="rounded-full">Feature<i hidden>extra</i></span></article>
    </section></main>
  `);
  await verifyTask(page, row);
  await assert.rejects(verifyTask(page, { ...row, task: undefined }), /task title/);
  await page.locator('span').evaluate(badge => { badge.innerHTML = 'Feat<i hidden>ure</i>'; });
  await assert.rejects(verifyTask(page, row), /"Feat"/);
});

test('a failed fill keeps its diagnostic without the entered value', () => {
  const previous = process.env.DEMO_PASSWORD;
  const marker = 'offline-marker-482';
  process.env.DEMO_PASSWORD = marker;
  try {
    const reporter = new RedactInputs();
    const step = { category: 'pw:api', title: `Fill "${marker}" Password`, error: { message: marker } };
    const result = { errors: [{ message: 'Not editable', stack: marker, cause: { message: marker } }] };
    reporter.onStepBegin(null, result, step);
    reporter.onStepEnd(null, result, step);
    reporter.onTestEnd(null, result);
    assert.equal(step.title, 'Fill Password');
    assert.equal(result.errors[0].message, 'Not editable');
    assert.equal(JSON.stringify({ step, result }).includes(marker), false);
  } finally {
    if (previous === undefined) delete process.env.DEMO_PASSWORD;
    else process.env.DEMO_PASSWORD = previous;
  }
});
