import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-result-feed';
const fil = (page: Page, cas = 'liens') => page.locator(`[data-cas="${cas}"] .c-result-feed`);
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Chaque mot tient sur une ligne, dans sa boîte et dans l'écran : le texte se lit en entier. */
const entier = (element: Locator) =>
  element.evaluate((e) => {
    const noeud = e.firstChild!;
    const colonne = e.parentElement!.getBoundingClientRect();
    return [...noeud.textContent!.matchAll(/\S+/g)].every(({ 0: mot, index }) => {
      const etendue = document.createRange();
      etendue.setStart(noeud, index);
      etendue.setEnd(noeud, index + mot.length);
      const rects = Array.from(etendue.getClientRects());
      return rects.length === 1 && rects[0]!.left >= colonne.left && rects[0]!.right <= colonne.right + 0.5;
    });
  });

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-result-feed');
});

for (const [prefixe, texte] of [
  ['', 'Joueur non affiché'],
  ['/en', 'Player not shown'],
] as const) {
  test(`« ${texte} » se lit en entier, à 320 px comme ailleurs`, async ({ page }, info) => {
    for (const largeur of [320, Number(info.project.name)]) {
      await page.setViewportSize({ width: largeur, height: 800 });
      await page.goto(`${prefixe}${ADRESSE}`);
      const noms = fil(page).locator('.c-result-feed__nom-camp--masque');
      await expect(noms).toHaveText([texte, texte, texte, texte, texte]);
      for (const nom of await noms.all()) expect(await entier(nom)).toBe(true);
      expect(await debordement(page)).toBe(0);
      const rangs = await fil(page)
        .locator('.c-result-feed__rang')
        .evaluateAll((r) => r.filter((e) => e.scrollWidth > e.clientWidth || e.getClientRects().length !== 1).length);
      expect(rangs).toBe(0);
    }
  });
}

test('la ligne d’informations ne se montre qu’à partir de 1024 px, la place toujours', async ({ page }, info) => {
  await page.goto(ADRESSE);
  const meta = fil(page).locator('.c-result-feed__meta').first();
  const largeur = (await meta.boundingBox())!.width;

  if (Number(info.project.name) < 1024) expect(largeur).toBeLessThanOrEqual(1);
  else expect(largeur).toBeGreaterThan(100);
  await expect(fil(page).locator('.c-result-feed__rang [aria-hidden]').first()).toBeVisible();
  // Le nom du jeu reste lu, montré ou non
  await expect(fil(page).getByRole('article').first()).toContainText('Tekken 8');
});

test('à partir de 1024 px les podiums sont alignés', async ({ page }, info) => {
  await page.goto(ADRESSE);
  const gauches = await fil(page)
    .locator('.c-result-feed__podium')
    .evaluateAll((p) => p.map((e) => Math.round(e.getBoundingClientRect().x)));

  expect(new Set(gauches).size).toBe(1);
  const nom = (await fil(page).locator('.c-result-feed__nom').first().boundingBox())!;
  if (Number(info.project.name) >= 1024) expect(gauches[0]).toBeGreaterThan(nom.x + nom.width - 1);
  else expect(gauches[0]).toBeLessThanOrEqual(nom.x + 1);
});

test('le vainqueur se lit par la graisse, dans la couleur des autres', async ({ page }) => {
  await page.goto(ADRESSE);
  const noms = fil(page).getByRole('article').first().locator('.c-result-feed__noms');

  await expect(noms.first()).toHaveCSS('font-weight', '700');
  await expect(noms.nth(1)).toHaveCSS('font-weight', '400');
  expect(await noms.first().evaluate((e) => getComputedStyle(e).color)).toBe(
    await noms.nth(1).evaluate((e) => getComputedStyle(e).color),
  );
});

test('au clavier, chaque ligne est amenée à l’écran, entourée, et libre de l’intitulé collant', async ({ page }) => {
  await page.goto(ADRESSE);
  const liens = await fil(page).getByRole('link').all();
  expect(liens).toHaveLength(6);

  const controler = async (lien: Locator) => {
    await expect(lien).toBeFocused();
    await expect(lien).toBeInViewport();
    const etat = await lien.evaluate((a) => {
      const { x, y, height } = a.getBoundingClientRect();
      return {
        contour: getComputedStyle(a, '::after').outlineStyle,
        libre: a.contains(document.elementFromPoint(x + 2, y + height / 2)),
      };
    });
    expect(etat).toEqual({ contour: 'solid', libre: true });
  };

  await liens[0]!.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await controler(liens[0]!);
  for (const lien of liens.slice(1)) {
    await page.keyboard.press('Tab');
    await controler(lien);
  }
  // En remontant aussi : l'intitulé collant est au-dessus
  for (const lien of liens.slice(0, -1).reverse()) {
    await page.keyboard.press('Shift+Tab');
    await controler(lien);
  }
});

test('toute la ligne est cliquable', async ({ page }) => {
  await page.goto(ADRESSE);
  const ligne = fil(page).getByRole('article').first();
  const podium = ligne.locator('.c-result-feed__podium');
  await podium.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await podium.boundingBox())!;
  // Au point, comme un doigt : le lien étiré couvre le podium, et le reçoit à sa place
  await page.mouse.click(x + width / 2, y + height / 2);

  await expect(page).toHaveURL(`${ADRESSE}#open-national`);
});

test('l’intitulé du jour colle en haut de l’écran', async ({ page }) => {
  await page.goto(ADRESSE);
  const jour = fil(page).locator('.c-result-feed__jour').first();
  await jour
    .getByRole('article')
    .nth(1)
    .evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().y + scrollY - 20));

  expect((await jour.locator('.c-result-feed__entete').boundingBox())!.y).toBe(0);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les tournois restent des liens', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(fil(page).getByRole('link', { name: 'Open National Tekken 8 — Étape 2' })).toHaveAttribute(
      'href',
      '#open-national',
    );
    await expect(fil(page, 'sans-liens').getByRole('link')).toHaveCount(0);
  });
});

test('dans un podium les noms sont alignés, la pastille sur leur première ligne', async ({ page }, info) => {
  for (const largeur of [320, Number(info.project.name)]) {
    await page.setViewportSize({ width: largeur, height: 800 });
    for (const prefixe of ['', '/en']) {
      await page.goto(`${prefixe}${ADRESSE}`);
      const podiums = await fil(page)
        .locator('.c-result-feed__podium')
        .evaluateAll((listes) =>
          listes.map((liste) => ({
            gauches: new Set(
              Array.from(liste.querySelectorAll('.c-result-feed__noms'), (n) =>
                Math.round(n.getBoundingClientRect().x),
              ),
            ).size,
            pastilles: Array.from(liste.children).every((place) => {
              const noms = place.querySelector('.c-result-feed__noms')!;
              const ligne = parseFloat(getComputedStyle(noms).lineHeight);
              const { y, height } = place.querySelector('.c-result-feed__pastille')!.getBoundingClientRect();
              const centre = y + height / 2 - noms.getBoundingClientRect().y;
              return centre > 0 && centre < ligne;
            }),
          })),
        );
      for (const podium of podiums) expect(podium).toEqual({ gauches: 1, pastilles: true });
    }
  }
});

test('sous 1024 px, le podium est détaché du nom du tournoi', async ({ page }, info) => {
  await page.goto(ADRESSE);

  await expect(fil(page).locator('.c-result-feed__podium').first()).toHaveCSS(
    'margin-top',
    Number(info.project.name) < 1024 ? '8px' : '0px',
  );
});

test('sans « subgrid », pastille, place et nom restent sur une ligne', async ({ page }, info) => {
  // Un navigateur qui ne le connaît pas : la valeur devient inconnue dans les feuilles servies, « @supports » compris
  let remplacements = 0;
  await page.route(/\.css(\?|$)/, async (route) => {
    const reponse = await route.fetch();
    const feuille = await reponse.text();
    remplacements += feuille.split('subgrid').length - 1;
    await route.fulfill({ response: reponse, body: feuille.replaceAll('subgrid', 'inconnu') });
  });

  for (const largeur of [320, Number(info.project.name)]) {
    await page.setViewportSize({ width: largeur, height: 800 });
    await page.goto(`/en${ADRESSE}`);
    const places = await fil(page)
      .locator('.c-result-feed__place')
      .evaluateAll((lignes) =>
        lignes.map((ligne) => {
          const boite = (classe: string) => ligne.querySelector(classe)!.getBoundingClientRect();
          const [pastille, rang, noms] = [
            boite('.c-result-feed__pastille'),
            boite('.c-result-feed__rang'),
            boite('.c-result-feed__noms'),
          ];
          return (
            pastille.right <= rang.left && rang.right <= noms.left && rang.top < noms.bottom && noms.top < rang.bottom
          );
        }),
      );
    expect(places.length).toBeGreaterThan(0);
    expect(places.filter((enLigne) => !enLigne)).toEqual([]);
  }
  expect(remplacements).toBeGreaterThan(0);
});

test('la case du jeu est à l’aplomb de la date, et le contour du focus ne la touche pas', async ({ page }, info) => {
  for (const largeur of [320, Number(info.project.name)]) {
    await page.setViewportSize({ width: largeur, height: 800 });
    await page.goto(ADRESSE);
    const jour = fil(page).locator('.c-result-feed__jour').first();
    const date = (await jour.locator('.c-result-feed__date').boundingBox())!;
    const code = (await jour.locator('.c-result-feed__code').first().boundingBox())!;
    expect(Math.abs(code.x - date.x)).toBeLessThan(1);

    const lien = jour.getByRole('link').first();
    await lien.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(lien).toBeFocused();
    // Le contour, rentré, occupe les premiers pixels de la zone du lien
    const ecart = await lien.evaluate((a) => {
      const contour = getComputedStyle(a, '::after');
      const ligne = a.closest('article')!;
      const bord = ligne.getBoundingClientRect().left + parseFloat(contour.left) + parseFloat(contour.outlineWidth);
      return ligne.querySelector('.c-result-feed__code')!.getBoundingClientRect().left - bord;
    });
    expect(ecart).toBeGreaterThanOrEqual(4);
    expect(await debordement(page)).toBe(0);
  }
});
