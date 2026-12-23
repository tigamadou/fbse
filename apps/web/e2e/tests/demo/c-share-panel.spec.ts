import { test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

test('démonstration conforme', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-share-panel');
});
