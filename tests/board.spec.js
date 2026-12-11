import { test } from '@playwright/test';
import cases from '../data/board-cases.json' with { type: 'json' };
import { openProject, signIn, verifyTask } from '../support/board.js';

test.beforeEach(async ({ page }) => {
  await test.step('Sign in to the demo', () => signIn(page));
});

for (const scenario of cases) {
  const { project, column, task } = scenario;
  test(`${project} | ${column} | ${task}`, async ({ page }) => {
    await test.step(`Open ${project}`, () => openProject(page, project));
    await test.step(`Check the card and its tags in ${column}`, () => verifyTask(page, scenario));
  });
}
