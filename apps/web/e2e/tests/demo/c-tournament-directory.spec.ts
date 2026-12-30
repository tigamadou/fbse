import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-tournament-directory';

const lignes = (page: Page) => page.locator('.c-tournament-directory__ligne');
const dans = (ligne: Locator, element: string) => ligne.locator(`.c-tournament-directory__${element}`);
const largeur = (page: Page) => page.viewportSize()!.width;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-tournament-directory');
});

test('chaque ligne liée offre au moins 44 px, et le reste de la ligne mène aussi au tournoi', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = lignes(page).getByRole('link');

  expect(await zonesTropPetites(await liens.all())).toEqual([]);
  // « force » : le lien étendu à la ligne reçoit l'appui à la place du texte, c'est voulu
  await dans(lignes(page).first(), 'inscrits').click({ force: true });
  await expect(page).toHaveURL(`${ADRESSE}?tournoi=termine`);
});

test('au clavier, l’anneau de focus entoure la ligne', async ({ page }) => {
  await page.goto(ADRESSE);
  const lien = lignes(page).first().getByRole('link');
  await lien.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');

  await expect(lien).toBeFocused();
  expect(await lien.evaluate((a) => getComputedStyle(a, '::after').outlineStyle)).toBe('solid');
});

test('sous 768 px, le département et le format sont masqués et le statut est sous le nom', async ({ page }) => {
  test.skip(largeur(page) >= 768, 'Colonnes à partir de 768 px');
  await page.goto(ADRESSE);
  const ligne = lignes(page).nth(1);

  for (const element of ['departement', 'format']) await expect(dans(ligne, element)).toBeHidden();
  await expect(ligne.locator('.c-label')).toBeHidden();
  const nom = (await dans(ligne, 'nom').boundingBox())!;
  const statut = (await dans(ligne, 'statut').boundingBox())!;
  expect(statut.y).toBeGreaterThanOrEqual(nom.y + nom.height);
});

test('le nom des jeux reste dans l’arbre d’accessibilité à toutes les largeurs', async ({ page }) => {
  await page.goto(ADRESSE);
  const ligne = lignes(page).filter({ hasText: 'Grand week-end fictif' });

  expect(await ligne.ariaSnapshot()).toContain('Duel Arena, Foot Virtuel, Course Néon');
  // Écran 7b : sous 768 px, le nom ne se voit pas, seul le code reste
  const { width } = (await dans(ligne, 'jeux').boundingBox())!;
  if (largeur(page) < 768) expect(width).toBeLessThanOrEqual(1);
  else expect(width).toBeGreaterThan(1);
});

/** Pour chaque ligne : la place du lieu, sous le nom, et les mots coupés en deux. */
const lieux = (page: Page) =>
  lignes(page).evaluateAll((elements) =>
    elements.map((ligne) => {
      const boite = (element: string) => ligne.querySelector(`.c-tournament-directory__${element}`)!;
      const [nom, date, lieu] = ['nom', 'date', 'lieu'].map((element) => boite(element).getBoundingClientRect());
      const texte = boite('salle').firstChild!;
      // La coupure après un trait d’union est normale
      const coupes = [...texte.textContent!.matchAll(/[^\s-]+-?/g)].filter(({ 0: mot, index }) => {
        const etendue = document.createRange();
        etendue.setStart(texte, index);
        etendue.setEnd(texte, index + mot.length);
        return etendue.getClientRects().length > 1;
      });
      const ligneDeTexte = parseFloat(getComputedStyle(boite('lieu')).lineHeight);
      return {
        nom: boite('nom').textContent,
        largeur: Math.round(lieu!.width),
        // À côté de la date, sur une seule ligne ; sinon sur toute la largeur du texte
        aLAise:
          (Math.abs(lieu!.y - date!.y) < ligneDeTexte / 2 && lieu!.height < ligneDeTexte * 1.5) ||
          Math.abs(lieu!.width - nom!.width) <= 1,
        coupes: coupes.map(([mot]) => mot),
      };
    }),
  );

for (const [langue, prefixe] of [
  ['fr', ''],
  ['en', '/en'],
] as const) {
  test(`à 375 et 320 px, le lieu n’est pas comprimé à côté de la date, en ${langue}`, async ({ page }) => {
    test.skip(largeur(page) !== 375, 'La largeur est fixée par le test');
    await page.goto(`${prefixe}${ADRESSE}`);

    for (const width of [375, 320]) {
      await page.setViewportSize({ width, height: 800 });
      const mesures = await lieux(page);

      expect
        .soft(
          mesures.filter(({ aLAise, coupes }) => !aLAise || coupes.length > 0),
          `à ${width} px`,
        )
        .toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
      ).toBe(0);
    }
  });
}

test('à partir de 768 px, le jour et le mois les plus longs tiennent sur une ligne', async ({ page }) => {
  test.skip(largeur(page) < 768, 'Colonne de date à partir de 768 px');
  await page.goto(ADRESSE);
  await attendreHydratation(page.locator('main'));
  // Toutes les abréviations des deux langues : les dates de la planche ne les montrent pas toutes
  const coupees = await lignes(page)
    .first()
    .evaluate((ligne) => {
      const [semaine, mois] = ['semaine', 'mois'].map((nom) => ligne.querySelector(`.c-tournament-directory__${nom}`)!);
      const noms = (locale: string, options: Intl.DateTimeFormatOptions, nombre: number) =>
        Array.from({ length: nombre }, (_, rang) =>
          new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options }).format(
            new Date(Date.UTC(2001, options.month ? rang : 0, options.month ? 1 : rang + 1)),
          ),
        );
      return ['fr-FR', 'en-GB'].flatMap((locale) =>
        noms(locale, { weekday: 'short' }, 7).flatMap((jour) =>
          noms(locale, { month: 'short' }, 12).flatMap((nom) => {
            semaine!.textContent = jour;
            mois!.textContent = nom;
            // Sinon le point qui les sépare ouvre une ligne
            return semaine!.getBoundingClientRect().y === mois!.getBoundingClientRect().y ? [] : [`${jour} ${nom}`];
          }),
        ),
      );
    });
  expect(coupees).toEqual([]);
});

for (const [langue, prefixe, liaison] of [
  ['fr-FR', '', 'au'],
  ['en-GB', '/en', 'to'],
] as const) {
  test(`à partir de 768 px, l’année a sa ligne et la date de fin tient sur une seule, en ${langue}`, async ({
    page,
  }) => {
    test.skip(largeur(page) < 768, 'Colonne de date à partir de 768 px');
    await page.goto(`${prefixe}${ADRESSE}`);
    await attendreHydratation(page.locator('main'));

    // Les dates de la planche sont d’une année lointaine : toutes la portent
    const unJour = lignes(page).first();
    const plusieursJours = lignes(page).filter({ has: page.locator('.c-tournament-directory__fin') });
    await expect(plusieursJours).toHaveCount(1);
    for (const ligne of [unJour, plusieursJours]) {
      const mois = (await dans(ligne, 'mois').boundingBox())!;
      const annee = (await dans(ligne, 'annee').boundingBox())!;
      // Voulu à toutes les dates, et non au hasard de la longueur du mois
      expect(annee.y).toBeGreaterThanOrEqual(mois.y + mois.height - 1);
    }

    const coupees = await dans(plusieursJours, 'fin').evaluate(
      (fin, [locale, mot]) => {
        const texte = fin.querySelector('time')!;
        const hauteurDeLigne = parseFloat(getComputedStyle(fin).lineHeight);
        return Array.from({ length: 12 }, (_, mois) =>
          new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'short' }).format(
            new Date(Date.UTC(2001, mois, 28)),
          ),
        ).filter((date) => {
          texte.textContent = `${mot} ${date}`;
          return Math.round(fin.getBoundingClientRect().height / hauteurDeLigne) !== 1;
        });
      },
      [langue, liaison] as const,
    );
    expect(coupees).toEqual([]);
  });
}

test('à partir de 1024 px, les colonnes sont alignées d’une ligne à l’autre', async ({ page }) => {
  test.skip(largeur(page) < 1024, 'Une rangée de colonnes à partir de 1024 px');
  await page.goto(ADRESSE);

  for (const element of ['date', 'code', 'nom', 'lieu', 'inscrits', 'statut']) {
    const bords = await dans(page.locator('.c-tournament-directory'), element).evaluateAll((cellules) =>
      cellules.map((cellule) => Math.round(cellule.getBoundingClientRect().x)),
    );
    expect(new Set(bords).size, element).toBe(1);
  }
});

test('à partir de 1024 px, la flèche n’est posée que sur les lignes liées', async ({ page }) => {
  test.skip(largeur(page) < 1024, 'Flèche à partir de 1024 px');
  await page.goto(ADRESSE);

  const rangees = await lignes(page).evaluateAll((elements) =>
    elements.map((element) => {
      const apres = getComputedStyle(element, '::after');
      return { liee: element.querySelector('a') !== null, fleche: apres.display !== 'none' && apres.content === '"→"' };
    }),
  );

  expect(rangees.filter(({ liee }) => !liee)).toHaveLength(1);
  expect(rangees.map(({ fleche }) => fleche)).toEqual(rangees.map(({ liee }) => liee));
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les liens sont là, sauf pour le tournoi sans page', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(lignes(page).getByRole('link')).toHaveCount((await lignes(page).count()) - 1);
  });
});
