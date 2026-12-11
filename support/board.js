import { expect } from '@playwright/test';

export async function signIn(page) {
  const { DEMO_USERNAME, DEMO_PASSWORD } = process.env;
  if (!DEMO_USERNAME || !DEMO_PASSWORD) {
    throw new Error('Set DEMO_USERNAME and DEMO_PASSWORD in .env using the evaluation brief.');
  }

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('Username', { exact: true }).fill(DEMO_USERNAME);
  await page.getByLabel('Password', { exact: true }).fill(DEMO_PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Logout', exact: true })).toBeVisible();
}

export async function openProject(page, project) {
  const projectName = page.getByRole('heading', { name: project, exact: true });
  await page.getByRole('navigation').getByRole('button').filter({ has: projectName }).click();
  await expect(page.getByRole('banner').getByRole('heading', { name: project, exact: true }))
    .toBeVisible();
}

export async function verifyTask(page, { column, task, tags }) {
  // The column heading includes a changing task count, e.g. "To Do (2)".
  const columnName = column.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const heading = page.getByRole('main').getByRole('heading', {
    level: 2, name: new RegExp(`^${columnName}\\s*\\(\\d+\\)$`)
  });
  await expect(heading).toBeVisible();

  // The board renders each column and card as the direct parent of its heading.
  const title = heading.locator('..').getByRole('heading', { level: 3, name: task, exact: true });
  await expect(title).toBeVisible();
  const card = title.locator('..');
  const badges = card.locator('span.rounded-full');
  await expect(badges).toHaveCount(tags.length);
  for (const tag of tags) {
    await expect(badges.and(card.getByText(tag, { exact: true }))).toBeVisible();
  }
}
