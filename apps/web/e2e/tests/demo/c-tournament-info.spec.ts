import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-tournament-info';
const exemple = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-tournament-info`);
const itineraire = (page: Page) => exemple(page).getByRole('link', { name: /^Itinéraire/ });

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-tournament-info');
});

test('aucune requête vers Google au chargement ; « Itinéraire » offre 44 px', async ({ page }) => {
  const versGoogle: string[] = [];
  page.on('request', (requete) => {
    if (new URL(requete.url()).hostname.endsWith('google.com')) versGoogle.push(requete.url());
  });
  await page.goto(ADRESSE, { waitUntil: 'networkidle' });

  await expect(itineraire(page)).toHaveAttribute('target', '_blank');
  expect(await zonesTropPetites([itineraire(page)])).toEqual([]);
  expect(versGoogle).toEqual([]);
});

test('le libellé est au-dessus de la valeur sous 768 px, à sa gauche au-delà', async ({ page }) => {
  await page.goto(ADRESSE);
  const libelle = (await exemple(page, 'long').locator('dt').first().boundingBox())!;
  const valeur = (await exemple(page, 'long').locator('dd').first().boundingBox())!;

  if (page.viewportSize()!.width < 768) expect(valeur.y).toBeGreaterThanOrEqual(libelle.y + libelle.height);
  else expect(valeur.x).toBeGreaterThanOrEqual(libelle.x + libelle.width);
});
