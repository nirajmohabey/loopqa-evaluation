import { expect } from '@playwright/test';

export async function signIn(page) {
  const { DEMO_USERNAME, DEMO_PASSWORD } = process.env;
  if (!DEMO_USERNAME || !DEMO_PASSWORD) {
    throw new Error('Set DEMO_USERNAME and DEMO_PASSWORD in .env using the assessment brief.');
  }

  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
  } catch (error) {
    if (!error.message.includes('net::ERR_')) throw error;
    throw new Error(
      'Could not reach the demo login page. No board was opened. ' +
      'Check the demo URL in your browser and use a trusted network that allows it.',
      { cause: error }
    );
  }
  await page.getByLabel('Username', { exact: true }).fill(DEMO_USERNAME);
  await page.getByLabel('Password', { exact: true }).fill(DEMO_PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Logout', exact: true })).toBeVisible();
}

export async function openProject(page, project) {
  const name = page.getByRole('heading', { name: project, exact: true });
  const navigation = page.getByRole('navigation');
  await navigation.getByRole('button').filter({ has: name }).click();
  const active = page.getByRole('banner').getByRole('heading', { name: project, exact: true });
  await expect(active).toBeVisible();
  await expect(active).toHaveText(project, { useInnerText: true });
}

export async function verifyTask(page, { column, task, tags }) {
  if (!task?.trim() || !column?.trim() || !Array.isArray(tags)) {
    throw new Error('Each board case needs a task title, column and array of tags.');
  }
  // Column headings include a live card count, for example "To Do (2)".
  const escapedColumn = column.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const columnName = new RegExp(`^${escapedColumn}\\s*\\(\\d+\\)$`);
  const columnHeading = page.getByRole('main').getByRole('heading', {
    level: 2, name: columnName
  });
  await expect(columnHeading).toBeVisible();
  await expect(columnHeading).toHaveText(columnName, { useInnerText: true });

  // The column and card containers are the parents of their respective headings.
  const cardTitle = columnHeading.locator('..').getByRole('heading', { level: 3, name: task, exact: true });
  await expect(cardTitle).toBeVisible();
  await expect(cardTitle).toHaveText(task, { useInnerText: true });
  const badges = cardTitle.locator('..').locator('span.rounded-full');
  await expect(badges).toHaveCount(tags.length);

  const expected = [...tags].sort();
  await expect.poll(async () => {
    return badges.filter({ visible: true }).evaluateAll(elements => elements
      .filter(badge => badge.checkVisibility({ opacityProperty: true }))
      .map(badge => badge.innerText.trim()).sort());
  }, { message: `Check the visible tags on "${task}"` }).toEqual(expected);
}
