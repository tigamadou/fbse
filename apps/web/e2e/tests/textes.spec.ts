// Page des textes officiels, avec les données de « make e2e-fixtures ». Seul le mot « Règlement » en est repris : les
// comptes et les titres viennent de l'API.
import { readFile } from 'node:fs/promises';
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

// Type local : le conteneur e2e ne voit pas src/
type Textes = {
  total: number;
  familles: { cle: string; total: number }[];
  documents: { famille: string; titre: string; format: 'PDF' | 'XLSX'; taille: number; adresse: string }[];
};

async function documents(request: APIRequestContext, requete = ''): Promise<Textes> {
  const reponse = await request.get(`/api/v1/federation/textes${requete}`);
  expect(reponse.status()).toBe(200);
  return reponse.json();
}

const premier = async (request: APIRequestContext, format: 'PDF' | 'XLSX') =>
  (await documents(request)).documents.find((document) => document.format === format)!;

test('le stockage force le téléchargement sous un nom lisible', async ({ request }) => {
  for (const format of ['PDF', 'XLSX'] as const) {
    const { adresse, taille } = await premier(request, format);
    expect(adresse).toMatch(/^\/media\//);

    const reponse = await request.get(adresse);

    expect(reponse.status()).toBe(200);
    const entetes = reponse.headers();
    expect(entetes['content-disposition']).toMatch(/^attachment; filename="?fbse-[a-z0-9-]+\.(pdf|xlsx)"?/);
    expect(entetes['content-security-policy']).toContain('sandbox');
    expect(entetes['x-content-type-options']).toBe('nosniff');
    const corps = await reponse.body();
    expect(corps.length).toBe(taille);
    expect(corps.toString('latin1').startsWith(format === 'PDF' ? '%PDF-' : 'PK')).toBe(true);
    if (format === 'PDF') expect(entetes['content-type']).toBe('application/pdf');
  }
});

test('le navigateur télécharge sans attribut download', async ({ page, request }) => {
  const { adresse } = await premier(request, 'PDF');
  await page.goto('/');

  const [telechargement] = await Promise.all([
    page.waitForEvent('download'),
    page.evaluate((a) => location.assign(a), adresse),
  ]);

  expect(telechargement.suggestedFilename()).toMatch(/^fbse-[a-z0-9-]+\.pdf$/);
  expect(new URL(page.url()).pathname).toBe('/');
  expect((await readFile(await telechargement.path())).toString('latin1').startsWith('%PDF-')).toBe(true);
});

const ADRESSE = '/federation/textes';
const liste = (page: Page) => page.locator('a.c-document-list__lien');
const titres = (page: Page) => page.locator('.c-document-list__titre').allInnerTexts();
const comptes = (page: Page) => page.locator('.c-document-list__compte').allInnerTexts();
const famille = (page: Page, nom: string) =>
  page.locator('.c-document-list__familles').getByRole('link', { name: new RegExp(`^${nom} \\d+$`) });
const total = (page: Page) => page.locator('.p-textes__total');
const champ = (page: Page) => page.getByRole('searchbox');
// Dans « main » : le serveur de développement ajoute son propre indicateur d'état
const annonce = (page: Page) => page.getByRole('main').getByRole('status');
const ecrit = (n: number) => `${n} ${n <= 1 ? 'document' : 'documents'}`;
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Clique le premier lien et contrôle le fichier reçu : nom lisible, taille exacte, page inchangée. */
async function telecharger(page: Page, request: APIRequestContext): Promise<void> {
  const lien = liste(page).first();
  const adresse = await lien.getAttribute('href');
  const { taille } = (await documents(request)).documents.find((document) => document.adresse === adresse)!;
  const avant = page.url();

  const [telechargement] = await Promise.all([page.waitForEvent('download'), lien.click()]);

  expect(telechargement.suggestedFilename()).toMatch(/^fbse-[a-z0-9-]+\.(pdf|xlsx)$/);
  expect((await readFile(await telechargement.path())).length).toBe(taille);
  expect(page.url()).toBe(avant);
}

for (const { adresse, langue } of [
  { adresse: ADRESSE, langue: 'fr' },
  { adresse: `/en${ADRESSE}`, langue: 'en' },
]) {
  test(`${adresse} : 200, accessible, sans débordement`, async ({ page, request }, info) => {
    const attendus = (await documents(request, `?langue=${langue}`)).total;

    const reponse = await page.goto(adresse);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(liste(page)).toHaveCount(attendus);
    await expect(total(page)).toHaveText(ecrit(attendus));
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({ path: `resultats/captures/textes-${langue}-${info.project.name}.png`, fullPage: true });
  });
}

test('les familles, la recherche et les lignes offrent 44 px', async ({ page }) => {
  await page.goto(ADRESSE);

  expect(
    await zonesTropPetites([
      champ(page),
      page.getByRole('search').getByRole('button'),
      // La première est toujours à l'écran ; les autres défilent sur une rangée
      page.locator('.c-document-list__filtre').first(),
      liste(page).first(),
      liste(page).last(),
    ]),
  ).toEqual([]);
});

test('un clic télécharge le texte, sous son nom lisible', async ({ page, request }) => {
  await page.goto(ADRESSE);

  await telecharger(page, request);
});

test('un filtre change la liste sans recharger', async ({ page, request }) => {
  const attendus = (await documents(request, '?famille=statuts')).total;
  await page.goto(ADRESSE);
  await attendreHydratation(famille(page, 'Statuts'));
  await page.evaluate(() => Object.assign(window, { marque: true }));
  const avant = await comptes(page);

  await famille(page, 'Statuts').click();

  await expect(page).toHaveURL(`${ADRESSE}?famille=statuts`);
  await expect(famille(page, 'Statuts')).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('.c-document-list h2')).toHaveCount(1);
  await expect(total(page)).toHaveText(ecrit(attendus));
  await expect(annonce(page)).toHaveText(ecrit(attendus));
  expect(await comptes(page)).toEqual(avant);
  expect(await page.evaluate(() => 'marque' in window)).toBe(true);
});

test('« reglement » trouve « Règlement », et le filtre garde la recherche', async ({ page }) => {
  await page.goto(ADRESSE);
  await attendreHydratation(champ(page));
  const avant = await comptes(page);

  await champ(page).fill('reglement');
  await champ(page).press('Enter');

  await expect(page).toHaveURL(`${ADRESSE}?q=reglement`);
  await expect(annonce(page)).not.toBeEmpty();
  const trouves = await titres(page);
  expect(trouves.length).toBeGreaterThan(0);
  for (const titre of trouves) expect(titre.toLowerCase()).toContain('règlement');
  await expect(total(page)).toHaveText(ecrit(trouves.length));
  expect(await comptes(page)).toEqual(avant);

  await famille(page, 'Règlement intérieur').click();

  await expect(page).toHaveURL(`${ADRESSE}?famille=reglement-interieur&q=reglement`);
  await expect(page.locator('.c-document-list h2')).toHaveText(['Règlement intérieur']);
});

test('aucun résultat : état vide, puis effacer', async ({ page, request }) => {
  const attendus = (await documents(request)).total;
  await page.goto(`${ADRESSE}?q=zzzzqx`);
  const action = page.getByRole('link', { name: 'Effacer le filtre et la recherche' });
  await attendreHydratation(action);

  await expect(liste(page)).toHaveCount(0);
  await expect(champ(page)).toHaveValue('zzzzqx');
  await action.click();

  await expect(page).toHaveURL(ADRESSE);
  await expect(liste(page)).toHaveCount(attendus);
  await expect(champ(page)).toHaveValue('');
});

for (const { adresse, langue } of [
  { adresse: ADRESSE, langue: 'fr' },
  { adresse: `/en${ADRESSE}`, langue: 'en' },
]) {
  test(`état vide en ${langue} : chaque mot suggéré trouve un texte`, async ({ page, request }) => {
    await page.goto(`${adresse}?q=zzzzqx`);
    const explication = await page.locator('.c-empty-state__explication').innerText();
    const mots = [...explication.matchAll(/[«“]\s*(.+?)\s*[»”]/g)].map(([, mot]) => mot!);

    expect(mots).toHaveLength(3);
    for (const mot of mots) {
      const { total } = await documents(request, `?langue=${langue}&q=${encodeURIComponent(mot)}`);
      expect(total, mot).toBeGreaterThan(0);
    }
  });
}

test('sous /en, aucune ligne d’informations ne commence par « · »', async ({ page }) => {
  await page.goto(`/en${ADRESSE}`);
  const infos = page.locator('.c-document-list__infos');
  await expect(infos.first()).toBeAttached();

  const { orphelins, passages, separateurs } = await infos.evaluateAll((blocs) => {
    const orphelins: string[] = [];
    let passages = 0;
    let separateurs = 0;
    const point = (e: Element, pseudo: string) => getComputedStyle(e, pseudo).content.includes('·');
    for (const bloc of blocs) {
      Array.from(bloc.children).forEach((element, rang) => {
        if (point(element, '::before') || point(element, '::after')) separateurs += 1;
        const precedent = bloc.children[rang - 1];
        if (!precedent || element.getBoundingClientRect().top <= precedent.getBoundingClientRect().top + 2) return;
        passages += 1;
        if (point(element, '::before')) orphelins.push(element.textContent!);
      });
    }
    return { orphelins, passages, separateurs };
  });

  expect(orphelins).toEqual([]);
  // À partir de 1024 px, les informations sont en colonnes, sans séparateur
  const largeur = page.viewportSize()!.width;
  if (largeur >= 1024) expect(separateurs).toBe(0);
  else expect(separateurs).toBeGreaterThan(0);
  // Sans passage à la ligne à 375 px, le cas ne serait pas éprouvé
  if (largeur === 375) expect(passages).toBeGreaterThan(0);
});

test('paramètres inconnus ignorés', async ({ page, request }) => {
  const attendus = (await documents(request)).total;

  const reponse = await page.goto(`${ADRESSE}?famille=xx&q=`);

  expect(reponse?.status()).toBe(200);
  await expect(liste(page)).toHaveCount(attendus);
});

test('aucun lien vers une page absente', async ({ page, request }) => {
  await page.goto(ADRESSE);
  const liens = await page.locator('main a[href]').evaluateAll((tous) => tous.map((a) => a.getAttribute('href')!));

  expect(liens.length).toBeGreaterThan(0);
  for (const lien of new Set(liens)) {
    expect((await request.get(lien)).status(), lien).toBe(200);
  }
});

test('la route d’état répond 204', async ({ request }) => {
  expect((await request.get('/api/v1/etats/federation/textes')).status()).toBe(204);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('filtre, recherche et téléchargement fonctionnent', async ({ page, request }) => {
    await page.goto(ADRESSE);
    await famille(page, 'Règlement sportif et annexes').click();
    await expect(page).toHaveURL(`${ADRESSE}?famille=reglement-sportif`);

    await champ(page).fill('reglement');
    await page.getByRole('search').getByRole('button', { name: 'Rechercher' }).click();

    await expect(page).toHaveURL(`${ADRESSE}?famille=reglement-sportif&q=reglement`);
    await expect(liste(page)).not.toHaveCount(0);
    await telecharger(page, request);
  });
});
