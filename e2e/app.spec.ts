import { expect, test } from '@playwright/test';

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.getByLabel('Username').fill('fanyn');
  await page.getByLabel('Password').fill('heslo123');
  await page.getByRole('button', { name: 'Log In' }).click();
  await expect(page.getByRole('heading', { name: 'Races' })).toBeVisible();
}

test('rejects a wrong password', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill('fanyn');
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Log In' }).click();
  await expect(page.getByRole('alert')).toContainText('Invalid username or password');
});

test('registers for an upcoming race', async ({ page }) => {
  await login(page);
  await page.getByRole('link', { name: 'Oblastní žebříček 5', exact: true }).click();
  await page.getByRole('button', { name: 'Register' }).click();
  await expect(page.getByText('You are registered in category')).toBeVisible();
});

test('shows ranked results of a past race', async ({ page }) => {
  await login(page);
  await page.getByRole('button', { name: 'Past' }).click();
  await page.getByRole('link', { name: 'Oblastní žebříček 1', exact: true }).click();
  await expect(page.getByRole('cell', { name: '45:12' })).toBeVisible();
});

test('protected pages redirect to login', async ({ page }) => {
  await page.goto('/profile');
  await expect(page).toHaveURL(/\/login/);
});
