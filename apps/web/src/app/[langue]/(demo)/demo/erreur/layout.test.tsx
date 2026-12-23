import { expect, test } from 'vitest';
import MiseEnPageDuSite, { dynamic as regleDuSite } from '../../../(site)/layout';
import MiseEnPage, { dynamic } from './layout';

test('la mise en page est celle du site, et non une copie', () => {
  expect(MiseEnPage).toBe(MiseEnPageDuSite);
  expect(dynamic).toBe(regleDuSite);
});
