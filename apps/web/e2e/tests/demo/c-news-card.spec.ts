import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-news-card';
const cartes = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-news-card`);

async function cliquerLaPhoto(page: Page): Promise<void> {
  await page.goto(ADRESSE);
  const media = cartes(page, 'accueil').first().locator('.c-news-card__media');
  await media.scrollIntoViewIfNeeded();
  const boite = (await media.boundingBox())!;
  await page.mouse.click(boite.x + boite.width / 2, boite.y + boite.height / 2);
}

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-news-card');
});

test('la variante ligne devient une carte à partir de 768 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = cartes(page, 'ligne').first();
  const media = (await carte.locator('.c-news-card__media').boundingBox())!;
  const titre = (await carte.locator('.c-news-card__titre').boundingBox())!;

  if (page.viewportSize()!.width < 768) {
    expect(media.x + media.width).toBeLessThanOrEqual(titre.x);
    expect(media.width).toBeCloseTo(media.height, 0);
    await expect(carte.locator('.c-news-card__chapo')).toBeHidden();
  } else {
    expect(titre.y).toBeGreaterThanOrEqual(media.y + media.height);
    await expect(carte.locator('.c-news-card__chapo')).toBeVisible();
  }
});

test('un clic sur la photo suit le lien', async ({ page }) => {
  await cliquerLaPhoto(page);

  await expect(page).toHaveURL(/#actualite$/);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('un clic sur la photo suit le lien', async ({ page }) => {
    await cliquerLaPhoto(page);

    await expect(page).toHaveURL(/#actualite$/);
  });
});

test('le survol agrandit la photo, avec lien seulement', async ({ page }) => {
  await page.goto(ADRESSE);
  const avecLien = cartes(page, 'accueil').first();
  await expect(avecLien.locator('.c-photo')).toHaveCSS('transform', 'none');
  await avecLien.hover();
  await expect(avecLien.locator('.c-photo')).not.toHaveCSS('transform', 'none');

  const sansLien = cartes(page, 'accueil').nth(1);
  await sansLien.hover();
  await expect(sansLien.locator('.c-photo')).toHaveCSS('transform', 'none');
});

test('mouvement réduit : la photo ne bouge pas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ADRESSE);
  const carte = cartes(page, 'accueil').first();
  await carte.hover();

  await expect(carte.locator('.c-photo')).toHaveCSS('transform', 'none');
});

test('au clavier, le focus entoure la carte', async ({ page }) => {
  await page.goto(ADRESSE);
  // Le premier arrêt est le retour à la liste, le second la première carte
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const lien = page.locator('.c-news-card__lien').first();

  await expect(lien).toBeFocused();
  expect(await lien.evaluate((element) => getComputedStyle(element, '::after').outlineStyle)).toBe('solid');
});

test('un titre très long ne déborde pas', async ({ page }) => {
  await page.goto(ADRESSE);

  const debordements = await page
    .locator('.c-news-card')
    .evaluateAll((tout) => tout.filter((carte) => carte.scrollWidth > carte.clientWidth).length);

  expect(debordements).toBe(0);
});

for (const cas of ['accueil', 'liste', 'ligne', 'liee']) {
  test(`au clavier, l’anneau de focus est peint autour de la carte (${cas})`, async ({ page }) => {
    await page.goto(ADRESSE);
    // Après une touche, le focus posé par le test reste « visible »
    await page.keyboard.press('Tab');
    const carte = cartes(page, cas).first();
    const lien = carte.locator('.c-news-card__lien');
    await lien.focus();
    const { x, y, height } = (await carte.boundingBox())!;
    // Une bande hors de la carte, à sa gauche : un anneau rogné n'y laisse rien
    const bande = { x: x - 3, y: y + height / 2 - 10, width: 2, height: 20 };
    const avec = await page.screenshot({ clip: bande });
    await lien.blur();

    expect(avec.equals(await page.screenshot({ clip: bande }))).toBe(false);
  });
}

test('la catégorie n’est en capitales que sur la carte d’accueil', async ({ page }) => {
  await page.goto(ADRESSE);
  const categorie = (cas: string) => cartes(page, cas).first().locator('.c-news-card__categorie');

  await expect(categorie('accueil')).toHaveCSS('text-transform', 'uppercase');
  await expect(categorie('accueil')).toHaveCSS('font-family', /^Rajdhani/);
  for (const cas of ['liste', 'ligne', 'liee']) {
    await expect(categorie(cas)).toHaveCSS('text-transform', 'none');
    await expect(categorie(cas)).toHaveCSS('font-family', /^Geist/);
    await expect(categorie(cas)).toHaveCSS('font-weight', '500');
  }
});

test('la catégorie est encadrée comme « liste » ; « · » ne précède la date que sans cadre', async ({ page }) => {
  await page.goto(ADRESSE);
  const large = page.viewportSize()!.width >= 768;

  for (const [cas, encadree] of [
    ['liste', true],
    ['ligne', large],
    ['liee', false],
  ] as const) {
    const carte = cartes(page, cas).first();
    const categorie = carte.locator('.c-news-card__categorie');
    await expect(categorie, cas).toHaveCSS('border-top-width', encadree ? '1px' : '0px');
    await expect(categorie, cas).toHaveCSS('border-top-left-radius', encadree ? '4px' : '0px');
    await expect(categorie, cas).toHaveCSS('padding', encadree ? '4px 8px' : '0px');
    // Le texte rendu : un séparateur masqué n'y figure pas
    await expect(carte.locator('.c-news-card__date'), cas).toHaveText(encadree ? /^[^·]/ : /^· /, {
      useInnerText: true,
    });
  }
});

test('« · » a le même espace de part et d’autre', async ({ page }) => {
  await page.goto(ADRESSE);
  await page.evaluate(() => document.fonts.ready);
  // « ligne » ne montre le point qu'en mobile
  const cas = page.viewportSize()!.width < 768 ? ['ligne', 'liee'] : ['liee'];

  for (const variante of cas) {
    const [avant, apres] = await cartes(page, variante)
      .first()
      .locator('.c-news-card__meta')
      .evaluate((meta) => {
        // Bords du texte lui-même, espaces exclues
        const bords = (noeud: Node, debut = 0, fin = noeud.textContent!.length) => {
          const etendue = document.createRange();
          etendue.setStart(noeud, debut);
          etendue.setEnd(noeud, fin);
          return etendue.getBoundingClientRect();
        };
        const categorie = bords(meta.querySelector('.c-news-card__categorie')!.firstChild!);
        const point = bords(meta.querySelector('.c-news-card__separateur')!.firstChild!, 0, 1);
        const date = bords(meta.querySelector('time')!.firstChild!);
        return [point.left - categorie.right, date.left - point.right];
      });

    expect(avant, variante).toBeGreaterThan(0);
    expect(Math.abs(avant! - apres!), variante).toBeLessThanOrEqual(0.5);
  }
});
