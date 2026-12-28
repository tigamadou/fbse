import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-venue-header';
const exemple = (page: Page, cas = 'complet') => page.locator(`[data-cas="${cas}"] .c-venue-header`);
const itineraire = (page: Page, cas = 'complet') => exemple(page, cas).getByRole('link', { name: /^Itinéraire/ });
const partager = (page: Page) => exemple(page).getByRole('button', { name: 'Partager' });

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-venue-header');
});

test('aucune requête vers Google au chargement ; l’adresse vient des coordonnées, sinon du texte', async ({ page }) => {
  const versGoogle: string[] = [];
  page.on('request', (requete) => {
    if (new URL(requete.url()).hostname.endsWith('google.com')) versGoogle.push(requete.url());
  });
  await page.goto(ADRESSE, { waitUntil: 'networkidle' });

  await expect(itineraire(page)).toHaveAttribute(
    'href',
    'https://www.google.com/maps/dir/?api=1&destination=6.3604%2C2.4632',
  );
  const href = (await itineraire(page, 'long').getAttribute('href'))!;
  expect(new URL(href).searchParams.get('destination')).toMatch(/^Espace des joueurs.*, Porto-Novo, Bénin$/);
  expect(versGoogle).toEqual([]);
});

test('à 375 px, deux boutons de même largeur, d’au moins 44 px', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'mise en page mobile');
  await page.goto(ADRESSE);
  const gauche = (await itineraire(page).boundingBox())!;
  const droite = (await partager(page).boundingBox())!;

  expect(Math.abs(gauche.width - droite.width)).toBeLessThan(1);
  expect(droite.y).toBe(gauche.y);
  expect(await zonesTropPetites([itineraire(page), partager(page)])).toEqual([]);
});

test('à partir de 768 px, les actions sont à droite du nom, alignées en bas', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 768, 'mise en page large');
  await page.goto(ADRESSE);
  const texte = (await exemple(page).locator('.c-venue-header__texte').boundingBox())!;
  const actions = (await exemple(page).locator('.c-venue-header__actions').boundingBox())!;

  expect(actions.x).toBeGreaterThanOrEqual(texte.x + texte.width);
  expect(Math.abs(actions.y + actions.height - (texte.y + texte.height))).toBeLessThan(1);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('« Itinéraire » est un lien', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(itineraire(page)).toBeVisible();
    await expect(itineraire(page)).toHaveAttribute('target', '_blank');
  });
});
