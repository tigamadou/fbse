import { afterEach, expect, test, vi } from 'vitest';
import { adresseComplete, cheminQr, sansSchema } from './adresses';

afterEach(() => {
  vi.unstubAllEnvs();
});

const LIEN = { prefixe: 't', code: 'otk3' };

test.each([
  ['https://fbse.bj', 'https://fbse.bj/t/otk3', 'fbse.bj/t/otk3'],
  ['http://localhost:3410', 'http://localhost:3410/t/otk3', 'localhost:3410/t/otk3'],
])('adresse complète depuis SITE_URL (%s), affichée sans le schéma', (site, complete, affichee) => {
  vi.stubEnv('SITE_URL', site);

  expect(adresseComplete(LIEN)).toBe(complete);
  expect(sansSchema(adresseComplete(LIEN))).toBe(affichee);
});

test('le chemin du QR', () => {
  expect(cheminQr(LIEN)).toBe('/qr/t/otk3');
});

test('le service est la troisième partie', () => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  const lien = { prefixe: 'k', code: 'tkc', service: { cle: 'wa' } };

  expect(adresseComplete(lien)).toBe('https://fbse.bj/k/tkc/wa');
  expect(cheminQr(lien)).toBe('/qr/k/tkc/wa');
});
