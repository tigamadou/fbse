import { test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

test('démonstration de c-404', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-404');
});
