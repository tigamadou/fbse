import { expect, test } from '@playwright/test';
import { verifierPageDemo } from '../../outils/demo';

test('la page de mesure réunit habillage, formulaire et partage, en FR et en EN', async ({ page }, info) => {
  await verifierPageDemo(page, info, '/demo/mesure', 'mesure');

  await expect(page.locator('main')).toHaveCount(1);
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await expect(page.getByRole('main').locator('form').first()).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: 'Share' })).toBeVisible();
});
