import { test } from '@playwright/test';
import boardCases from '../data/board-cases.json' with { type: 'json' };
import { signIn, openProject, verifyTask } from '../support/board.js';

test.beforeEach('Sign in through the demo login form', async ({ page }) => {
  await signIn(page);
});

for (const scenario of boardCases) {
  const { project, column, task } = scenario;

  test(`${project} | ${column} | ${task}`, async ({ page }) => {
    await test.step(`Open the ${project} board`, () => openProject(page, project));
    await test.step(`Verify "${task}" and its tags in ${column}`, () => verifyTask(page, scenario));
  });
}
