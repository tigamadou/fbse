// Page « Bureau et organisation », avec les données de « make e2e-fixtures ». Aucun nom de personne n'est figé.
import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';

const ADRESSE = '/federation/bureau';

const membres = (page: Page) => page.locator('.c-member-card');
const commissions = (page: Page) => page.locator('.p-bureau__commission');
const ligues = (page: Page) => page.locator('.p-bureau__ligue');
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const boite = async (cible: Locator) => (await cible.boundingBox())!;
const colonnes = async (cibles: Locator) =>
  new Set(await cibles.evaluateAll((tous) => tous.map((e) => Math.round(e.getBoundingClientRect().x)))).size;

/** Les quatre blocs sont là, entiers et visibles. */
async function verifierContenu(page: Page): Promise<void> {
  const organigramme = page.locator('.c-org-chart');
  await expect(organigramme).toContainText('6 membres élus');
  await expect(organigramme).toContainText('2025–2029');
  await expect(organigramme).toContainText('12 départements');
  for (const [cibles, nombre] of [
    [membres(page), 6],
    [commissions(page), 3],
    [ligues(page), 12],
  ] as const) {
    await expect(cibles).toHaveCount(nombre);
    for (const cible of await cibles.all()) await expect(cible).toBeVisible();
  }
}

for (const { adresse, langue } of [
  { adresse: ADRESSE, langue: 'fr' },
  { adresse: `/en${ADRESSE}`, langue: 'en' },
]) {
  test(`${adresse} : 200, accessible, sans débordement`, async ({ page }, info) => {
    const reponse = await page.goto(adresse);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(membres(page)).toHaveCount(6);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({ path: `resultats/captures/bureau-${langue}-${info.project.name}.png`, fullPage: true });
  });
}

test('tout le contenu à toutes les largeurs', async ({ page }) => {
  await page.goto(ADRESSE);

  await verifierContenu(page);
  for (const detail of await page.locator('.c-org-chart__detail').all()) await expect(detail).toBeVisible();
});

test('ordre à l’écran', async ({ page }) => {
  await page.goto(ADRESSE);
  const haut = async (section: string) => (await boite(page.locator(`.p-bureau__${section}`))).y;
  const [bureau, lesCommissions, lesLigues] = [await haut('membres'), await haut('commissions'), await haut('ligues')];

  expect((await boite(page.locator('.c-org-chart'))).y).toBeLessThan(bureau);
  if (page.viewportSize()!.width < 768) {
    expect(bureau).toBeLessThan(lesLigues);
    expect(lesLigues).toBeLessThan(lesCommissions);
  } else {
    expect(bureau).toBeLessThan(lesCommissions);
    expect(lesCommissions).toBeLessThan(lesLigues);
  }
});

test('colonnes', async ({ page }) => {
  await page.goto(ADRESSE);
  const largeur = page.viewportSize()!.width;

  expect(await colonnes(membres(page))).toBe(largeur < 768 ? 1 : largeur < 1024 ? 2 : 3);
  expect(await colonnes(commissions(page))).toBe(largeur < 768 ? 1 : largeur < 1024 ? 2 : 3);
  expect(await colonnes(ligues(page))).toBe(largeur < 768 ? 1 : largeur < 1024 ? 2 : 4);
  expect((await boite(page.locator('main .l-container'))).width).toBeLessThanOrEqual(1440);
  expect((await boite(page.locator('.c-org-chart__branches'))).width).toBeLessThanOrEqual(1000);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('tout le contenu est lisible', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await verifierContenu(page);
  });
});

test('les blocs sont séparés du même écart, organigramme compris', async ({ page }) => {
  await page.goto(ADRESSE);
  const attendu = page.viewportSize()!.width < 768 ? 24 : 56;
  const bas = async (cible: string) => {
    const { y, height } = await boite(page.locator(cible));
    return y + height;
  };
  const haut = async (cible: string) => (await boite(page.locator(cible))).y;

  expect(Math.round((await haut('.p-bureau__membres')) - (await bas('.c-org-chart')))).toBe(attendu);
});

test('un responsable au nom long ne coupe pas le nom du département', async ({ page }) => {
  await page.goto(ADRESSE);
  await expect(ligues(page)).toHaveCount(12);
  // Un texte changé avant l'hydratation diffère de celui du serveur : React remplacerait toute la page, nom long compris
  await attendreHydratation(ligues(page).last());
  // Les données de démonstration n'ont pas de nom long : posé dans la page, le temps de mesurer la mise en page
  const nomLong = 'En création · Correspondant : Prénom-Composé Nom-de-Famille-Particulièrement-Long';
  const etats = page.locator('.p-bureau__etat');
  await etats.evaluateAll((tous, nom) => {
    for (const etat of tous) etat.textContent = nom;
  }, nomLong);

  // Une étendue de texte a un rectangle par ligne qu'elle occupe
  const lignes = await page.locator('.p-bureau__departement').evaluateAll((noms) =>
    noms.map((nom) => {
      const texte = document.createRange();
      texte.selectNodeContents(nom);
      return `${nom.textContent} : ${texte.getClientRects().length}`;
    }),
  );
  expect(lignes).toHaveLength(12);
  expect(lignes.filter((ligne) => !ligne.endsWith(' : 1'))).toEqual([]);
  expect(await debordement(page)).toBe(0);
  // Les mesures ont bien porté sur le nom long
  expect(await etats.allTextContents()).toEqual(Array(12).fill(nomLong));
});
