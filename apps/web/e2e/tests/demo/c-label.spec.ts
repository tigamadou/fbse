import { test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-label');
});
