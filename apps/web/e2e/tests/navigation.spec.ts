import { expect, test } from '@playwright/test';
import { ADRESSES_DISPONIBLES, adressesEnEchec } from '../outils/adresses';

test('le contrôle accepte une adresse servie, en FR et en EN', async ({ request }) => {
  expect(await adressesEnEchec(request, '/')).toEqual([]);
});

test('le contrôle rejette une adresse absente', async ({ request }) => {
  expect(await adressesEnEchec(request, '/adresse-absente')).toEqual([
    '/adresse-absente : 404',
    '/en/adresse-absente : 404',
  ]);
});

test('le contrôle rejette une adresse redirigée', async ({ request }) => {
  expect(await adressesEnEchec(request, '/fr')).toContain('/fr : 308');
});

test('toute adresse disponible répond 200, en FR et en EN', async ({ request }) => {
  const echecs: string[] = [];
  for (const chemin of ADRESSES_DISPONIBLES) echecs.push(...(await adressesEnEchec(request, chemin)));

  expect(echecs).toEqual([]);
});
