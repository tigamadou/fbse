import { expect, test } from '@playwright/test';

test('essai volontaire : ce test échoue', async ({ page }) => {
  await page.goto('/');
  expect(await page.title()).toBe('un titre qui n’existe pas');
});
