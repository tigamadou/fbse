import { expect, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-pagination';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-pagination');
});

test('version courte à 375, numéros à partir de 768', async ({ page }, info) => {
  await page.goto(`${ADRESSE}?page=4`);
  const exemple = page.getByTestId('adresse');
  const numero = exemple.locator('a[aria-label="Page 3"]');
  const court = exemple.getByText('Page 4 sur 963');

  if (info.project.name === '375') {
    await expect(court).toBeVisible();
    await expect(numero).toBeHidden();
  } else {
    await expect(numero).toBeVisible();
    await expect(court).toBeHidden();
  }
});

test('chaque case offre au moins 44 px au doigt', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await page.locator('.c-pagination a:visible').all();

  expect(liens.length).toBeGreaterThan(3);
  for (const lien of liens) {
    const boite = await lien.boundingBox();
    expect(boite?.height).toBeGreaterThanOrEqual(44);
    expect(boite?.width).toBeGreaterThanOrEqual(44);
  }
});

test('une page hors bornes marque la dernière', async ({ page }) => {
  await page.goto(`${ADRESSE}?page=9999`);

  await expect(page.getByTestId('adresse').locator('[aria-current="page"]')).toHaveAttribute('aria-label', 'Page 963');
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('« Page suivante » mène à page=2 et garde vue=liste', async ({ page }) => {
    await page.goto(`${ADRESSE}?vue=liste`);
    await page.getByTestId('adresse').getByRole('link', { name: 'Page suivante' }).click();

    await expect(page).toHaveURL(`${ADRESSE}?vue=liste&page=2`);
  });
});
