// Page « Partenaires », avec les données de « make e2e-fixtures ». Aucun nom ni total n'est figé.
import { expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { ADRESSES_DISPONIBLES } from '../outils/adresses';
import { attendreHydratation } from '../outils/hydratation';

const ADRESSE = '/partenaires';

const cartes = (page: Page) => page.locator('.c-partner-grid__carte');
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const { adresse, langue } of [
  { adresse: ADRESSE, langue: 'fr' },
  { adresse: `/en${ADRESSE}`, langue: 'en' },
]) {
  test(`${adresse} : 200, accessible, sans débordement`, async ({ page }, info) => {
    const reponse = await page.goto(adresse);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(cartes(page)).not.toHaveCount(0);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({
      path: `resultats/captures/partenaires-${langue}-${info.project.name}.png`,
      fullPage: true,
    });
  });
}

test('les quatre niveaux dans l’ordre', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(page.locator('.c-partner-grid h2')).toHaveText([
    'Tutelle et institutions',
    'Fédérations internationales',
    'Partenaires officiels',
    'Partenaires locaux',
  ]);
});

test('descriptions et « Site officiel » visibles à toutes les largeurs', async ({ page }) => {
  await page.goto(ADRESSE);

  for (const selecteur of ['.c-partner-grid__description', '.c-partner-grid__site']) {
    const textes = page.locator(selecteur);
    await expect(textes).not.toHaveCount(0);
    for (const texte of await textes.all()) await expect(texte).toBeVisible();
  }
  expect((await page.locator('main .l-container').boundingBox())!.width).toBeLessThanOrEqual(1440);
});

test('« Devenir partenaire » suit le registre', async ({ page }) => {
  await page.goto(ADRESSE);
  await expect(cartes(page)).not.toHaveCount(0);

  if (ADRESSES_DISPONIBLES.includes('/contact')) {
    await expect(page.getByRole('link', { name: 'Nous contacter' })).toHaveAttribute(
      'href',
      '/contact?objet=partenariat',
    );
  } else {
    await expect(page.locator('a[href*="objet=partenariat"]')).toHaveCount(0);
  }
});

test('aucun lien interne mort', async ({ page, request }) => {
  await page.goto(ADRESSE);
  await expect(cartes(page)).not.toHaveCount(0);
  const liens = await page.locator('main a[href^="/"]').evaluateAll((tous) => tous.map((a) => a.getAttribute('href')!));

  for (const lien of new Set(liens)) expect((await request.get(lien)).status(), lien).toBe(200);
});

test('sous /en, au plus une mention, présente si un texte porte lang="fr"', async ({ page }) => {
  await page.goto(`/en${ADRESSE}`);
  await expect(cartes(page)).not.toHaveCount(0);
  const marques = await page.locator('main [lang="fr"]').count();

  await expect(page.locator('.c-lang-notice')).toHaveCount(marques > 0 ? 1 : 0);
});

test('un partenaire au nom long ne sort pas de sa carte', async ({ page }) => {
  await page.goto(ADRESSE);
  await expect(cartes(page)).not.toHaveCount(0);
  const noms = page.locator('.c-partner-grid__nom');
  // Un texte changé avant l'hydratation diffère de celui du serveur : React remplacerait toute la page, nom long compris
  await attendreHydratation(noms.last());
  // Les données de démonstration n'ont pas de nom long : posé dans la page, le temps de mesurer la mise en page
  const nomLong = 'Anticonstitutionnellementesportivement00';
  await noms.evaluateAll((tous, texte) => {
    for (const nom of tous) nom.textContent = texte;
  }, nomLong);

  for (const carte of await cartes(page).all()) {
    expect(await carte.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
  }
  expect(await debordement(page)).toBe(0);
  // Les mesures ont bien porté sur le nom long
  expect(await noms.allTextContents()).toEqual(Array(await noms.count()).fill(nomLong));
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('niveaux et liens « Site officiel » présents', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.c-partner-grid h2')).toHaveCount(4);
    const liens = page.locator('a.c-partner-grid__carte');
    await expect(liens).not.toHaveCount(0);
    for (const lien of await liens.all()) {
      await expect(lien).toHaveAttribute('href', /^https?:\/\//);
      await expect(lien).toContainText('Site officiel');
    }
  });
});
