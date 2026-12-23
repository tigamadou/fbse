import { expect, test } from 'vitest';
import ErreurDuSite from '../../../(site)/error';
import Erreur from './error';

test('la page d’erreur est celle du site, et non une copie', () => {
  expect(Erreur).toBe(ErreurDuSite);
});
