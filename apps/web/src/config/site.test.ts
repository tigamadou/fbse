import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { SITE, adresseSite, estProduction } from './site';

beforeEach(() => {
  vi.stubEnv('FBSE_ENV', undefined);
  vi.stubEnv('SITE_URL', undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test('est en production sans FBSE_ENV', () => {
  expect(estProduction()).toBe(true);
});

test.each([
  ['production', true],
  ['', true],
  ['local', false],
])('FBSE_ENV=« %s » : production %s', (valeur, attendu) => {
  vi.stubEnv('FBSE_ENV', valeur);

  expect(estProduction()).toBe(attendu);
});

test('les valeurs sont relues à chaque appel', () => {
  vi.stubEnv('FBSE_ENV', 'local');
  vi.stubEnv('SITE_URL', 'http://localhost:3400');
  expect([estProduction(), adresseSite()]).toEqual([false, 'http://localhost:3400']);

  vi.stubEnv('FBSE_ENV', 'production');
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  expect([estProduction(), adresseSite()]).toEqual([true, 'https://fbse.bj']);
});

test("l'adresse du site n'a pas de barre finale", () => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj/');

  expect(adresseSite()).toBe('https://fbse.bj');
});

test('échoue sans SITE_URL', () => {
  expect(() => adresseSite()).toThrow("Variable d'environnement SITE_URL absente");
});

test("l'adresse de secours est écrite dans le code, sans appel à l'API", () => {
  expect(SITE.courrielSecours).toBe('contact@fbse.bj');
});

test("aucun réseau sans adresse n'en invente une", () => {
  expect(SITE.reseaux).toEqual([
    { cle: 'facebook', nom: 'Facebook', sigle: 'FB', adresse: null },
    { cle: 'x', nom: 'X', sigle: 'X', adresse: null },
    { cle: 'instagram', nom: 'Instagram', sigle: 'IG', adresse: null },
    { cle: 'tiktok', nom: 'TikTok', sigle: 'TT', adresse: null },
  ]);
});
