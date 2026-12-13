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
  await expect(page.getByRole('banner').getByRole('heading', { name: project, exact: true })).toBeVisible();
}

export async function verifyTask(page, { column, task, tags }) {
  // Column headings include a live card count, for example "To Do (2)".
  const escapedColumn = column.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const columnHeading = page.getByRole('main').getByRole('heading', {
    level: 2, name: new RegExp(`^${escapedColumn}\\s*\\(\\d+\\)$`)
  });
  await expect(columnHeading).toBeVisible();

  // The column and card containers are the parents of their respective headings.
  const cardTitle = columnHeading.locator('..').getByRole('heading', { level: 3, name: task, exact: true });
  await expect(cardTitle).toBeVisible();
  const badges = cardTitle.locator('..').locator('span.rounded-full');
  await expect(badges).toHaveCount(tags.length);

  const expected = [...tags].sort();
  await expect.poll(async () => {
    const labels = await badges.filter({ visible: true }).allTextContents();
    return labels.map(label => label.trim()).sort();
  }, { message: `Check the visible tags on "${task}"` }).toEqual(expected);
}
