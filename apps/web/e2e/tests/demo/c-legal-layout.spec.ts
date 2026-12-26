import { expect, type Page, test } from '@playwright/test';
import { verifierDemo, verifierPageDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-legal-layout';
const LONGUE = `${ADRESSE}?etat=longue`;

const petit = (page: Page) => page.viewportSize()!.width < 1024;
const resume = (page: Page) => page.locator('.c-legal-layout__resume');
/** Les entrées affichées : celles de la variante montrée à cette largeur. */
const entrees = (page: Page) => page.locator('.c-legal-layout__entree').filter({ visible: true });
const courantes = (page: Page) =>
  page.locator('.c-legal-layout__entree[aria-current="location"]').filter({ visible: true });
const bouton = (page: Page) => page.getByRole('button', { name: 'Imprimer ou enregistrer en PDF' });
const ouvrirSommaire = async (page: Page) => {
  if (petit(page)) await resume(page).click();
};

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-legal-layout');
});

test('chaque état : accessible, sans débordement, en FR et EN', async ({ page }, info) => {
  test.slow();
  for (const etat of ['validee', 'non-traduite', 'longue', 'article-unique']) {
    await verifierPageDemo(page, info, `${ADRESSE}?etat=${etat}`, `c-legal-layout-${etat}`);
  }
});

test('un seul sommaire annoncé, repliable sous 1024 px, fixe au-delà', async ({ page }) => {
  await page.goto(ADRESSE);
  await expect(page.getByRole('navigation', { name: 'Sommaire' })).toHaveCount(1);

  if (petit(page)) {
    await expect(resume(page)).toHaveText('Sommaire · 5 articles');
    await expect(entrees(page)).toHaveCount(0);
    await resume(page).click();
  } else {
    await expect(resume(page)).toBeHidden();
  }

  await expect(entrees(page)).toHaveCount(5);
});

test('le sommaire s’emploie au clavier', async ({ page }) => {
  await page.goto(ADRESSE);
  if (petit(page)) {
    await resume(page).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
  } else {
    await entrees(page).first().focus();
  }
  await page.keyboard.press('Tab');
  await expect(entrees(page).nth(1)).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/#accord-parental$/);
  await expect(page.locator('#accord-parental h2')).toBeInViewport();
});

test('une adresse avec ancre arrive sur l’article, titre visible', async ({ page }) => {
  await page.goto(`${LONGUE}#article-6`);
  const titre = page.locator('#article-6 h2');

  await expect(titre).toBeInViewport();
  const { y } = (await titre.boundingBox())!;
  expect(y).toBeGreaterThanOrEqual(0);
  expect(y).toBeLessThan(page.viewportSize()!.height / 3);
});

test('l’article en cours est marqué pendant la lecture', async ({ page }) => {
  await page.goto(LONGUE);
  await attendreHydratation(page.locator('.c-legal-layout__entree').first());
  await ouvrirSommaire(page);

  await page.locator('#article-6').evaluate((article) => article.scrollIntoView());
  await expect(courantes(page)).toHaveCount(1);
  await expect(courantes(page)).toHaveAttribute('href', '#article-6');

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(courantes(page)).toHaveCount(1);
  await expect(courantes(page)).toHaveAttribute('href', '#article-12');
});

test('à partir de 1024 px, le sommaire reste à l’écran', async ({ page }) => {
  test.skip(petit(page), 'grand écran seulement');
  await page.goto(LONGUE);

  await page.locator('.c-legal-layout__colonne').evaluate((colonne) => colonne.scrollIntoView({ block: 'end' }));

  await expect(page.locator('.c-legal-layout__sommaire')).toBeInViewport();
  await expect(page.locator('.c-legal-layout__sommaire-titre')).toBeInViewport();
});

test('cibles de 44 px', async ({ page }) => {
  await page.goto(ADRESSE);
  await expect(bouton(page)).toBeVisible();
  await ouvrirSommaire(page);

  expect(
    await zonesTropPetites([
      ...(await page.locator('.c-category-filter__lien').all()),
      ...(await entrees(page).all()),
      ...(petit(page) ? [resume(page)] : []),
      bouton(page),
      ...(await page.locator('.c-demo-legal__etat').all()),
    ]),
  ).toEqual([]);
});

test('le bouton ouvre l’impression', async ({ page }) => {
  await page.addInitScript(() => {
    const fenetre = window as unknown as { impressions: number };
    fenetre.impressions = 0;
    window.print = () => void (fenetre.impressions += 1);
  });
  await page.goto(ADRESSE);

  await bouton(page).click();

  expect(await page.evaluate(() => (window as unknown as { impressions: number }).impressions)).toBe(1);
});

test('la place du bouton est réservée', async ({ page }) => {
  await page.goto(ADRESSE);
  const place = page.locator('.c-legal-layout__actions');

  await expect(place).toHaveCSS('min-height', '44px');
  await expect(bouton(page)).toBeVisible();
  expect((await place.boundingBox())!.height).toBe(44);
});

// Scripts annulés : la page reste celle du serveur, `scripting` toujours actif
for (const adresse of [ADRESSE, `/en${ADRESSE}`, LONGUE, `/en${LONGUE}`]) {
  test(`à l’hydratation, rien ne bouge autour du bouton d’impression : ${adresse}`, async ({ page }) => {
    const mesurer = async () => {
      await page.evaluate(() => document.fonts.ready);
      const boites = ['titre', 'maj', 'actions', petit(page) ? 'resume' : 'corps'].map(async (classe) => [
        classe,
        await page.locator(`.c-legal-layout__${classe}`).boundingBox(),
      ]);
      return Object.fromEntries(await Promise.all(boites));
    };
    const scripts = (url: URL) => url.pathname.endsWith('.js');

    let annules = 0;
    await page.route(scripts, (route) => {
      annules += 1;
      return route.abort();
    });
    await page.goto(adresse);
    // La mesure « avant » n'a de sens que sur la page non hydratée : des scripts annulés (sûr à tout instant), et le
    // gabarit encore là (une hydratation plus tardive échapperait à ce seul contrôle)
    expect(annules).toBeGreaterThan(0);
    await expect(page.locator('.c-legal-layout__place')).toHaveCount(1);
    const avant = await mesurer();

    await page.unroute(scripts);
    await page.goto(adresse);
    await attendreHydratation(page.locator('.c-legal-layout__entree').first());
    await expect(page.locator('.c-legal-layout__actions').getByRole('button')).toBeVisible();

    expect(await mesurer()).toEqual(avant);
  });
}

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('contenu, sélecteur et sommaire fonctionnent, sans bouton ni marque', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(page.locator('.c-legal-layout__titre-article')).toHaveCount(5);
    await expect(page.getByRole('navigation', { name: 'Documents légaux' }).getByRole('link')).toHaveCount(4);
    await ouvrirSommaire(page);
    await entrees(page).nth(2).click();
    await expect(page).toHaveURL(/#affichage-public$/);
    await expect(page.locator('#affichage-public h2')).toBeInViewport();
    await expect(page.getByRole('button', { name: 'Imprimer ou enregistrer en PDF' })).toHaveCount(0);
    // Ni place vide
    await expect(page.locator('.c-legal-layout__actions')).toBeHidden();
    await expect(page.locator('[aria-current="location"]')).toHaveCount(0);
  });
});

test('les titres du sommaire s’alignent, sous un numéro à un ou deux chiffres', async ({ page }) => {
  await page.goto(LONGUE);
  await ouvrirSommaire(page);
  // « evaluateAll » n'attend pas : une liste vide doit être dite comme telle
  await expect(entrees(page)).toHaveCount(12);

  const abscisses = await entrees(page).evaluateAll((liens) =>
    liens.map((lien) => Math.round(lien.lastElementChild!.getBoundingClientRect().x)),
  );
  expect(new Set(abscisses).size).toBe(1);
});

test('sous 1024 px, le sommaire et la colonne ont la même largeur', async ({ page }) => {
  test.skip(!petit(page), 'petit écran seulement');
  await page.goto(ADRESSE);

  const largeur = async (classe: string) => (await page.locator(`.c-legal-layout__${classe}`).boundingBox())!.width;
  expect(await largeur('sommaire')).toBe(await largeur('colonne'));
});

test('à l’écran, ni sigle ni adresse imprimée', async ({ page }) => {
  await page.goto(ADRESSE);

  await expect(page.locator('.c-legal-layout__sigle')).toBeHidden();
  await expect(page.locator('.c-legal-layout__adresse')).toBeHidden();
});

test.describe('à l’impression', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ media: 'print' });
  });

  const gabarit = (page: Page, classe: string) => page.locator(`.c-legal-layout__${classe}`);

  test('la feuille porte le sigle, le titre, la version, la date, le bandeau et l’adresse', async ({ page }, info) => {
    for (const prefixe of ['', '/en']) {
      await page.goto(`${prefixe}${ADRESSE}`);
      for (const classe of ['sigle', 'titre', 'maj', 'provisoire', 'adresse']) {
        await expect(gabarit(page, classe), classe).toBeVisible();
      }
      await expect(gabarit(page, 'sigle')).toHaveText('FBSE');
      await expect(gabarit(page, 'maj')).toContainText('version 0.1');
      await expect(gabarit(page, 'adresse')).toHaveText(`https://fbse.bj${prefixe}/protection-des-mineurs`);
      await page.screenshot({
        path: `resultats/captures/c-legal-layout-impression${prefixe.replace('/', '-')}-${info.project.name}.png`,
        fullPage: true,
      });
    }

    await page.goto(`${ADRESSE}?etat=validee`);
    await expect(gabarit(page, 'titre')).toBeVisible();
    await expect(gabarit(page, 'provisoire')).toHaveCount(0);
  });

  test('ni habillage, ni sélecteur, ni sommaire, ni bouton', async ({ page }) => {
    await page.goto(ADRESSE);
    await attendreHydratation(page.locator('.c-legal-layout__entree').first());

    for (const selecteur of [
      '.c-site-header',
      '.c-site-footer',
      '.c-skip-link',
      '.c-breadcrumb',
      '.c-category-filter',
      '.c-legal-layout__sommaire',
      '.c-legal-layout__actions',
      '.c-legal-layout__contact',
      '.c-demo-legal__etats',
    ]) {
      await expect(page.locator(selecteur), selecteur).toBeHidden();
    }
    await expect(gabarit(page, 'introduction')).toBeVisible();
    await expect(gabarit(page, 'article').filter({ visible: true })).toHaveCount(5);
  });

  test('la date s’imprime sous le titre, à sa marge', async ({ page }) => {
    await page.goto(ADRESSE);
    const titre = (await gabarit(page, 'titre').boundingBox())!;
    const date = (await gabarit(page, 'maj').boundingBox())!;

    expect(date.x).toBe(titre.x);
    expect(date.y).toBeGreaterThanOrEqual(titre.y + titre.height);
  });

  test('les mentions de langue s’impriment', async ({ page }) => {
    await page.goto(`/en${ADRESSE}`);
    await expect(gabarit(page, 'traduction')).toBeVisible();

    await page.goto(`/en${ADRESSE}?etat=non-traduite`);
    await expect(page.locator('.c-lang-notice')).toBeVisible();
  });

  test('un titre d’article n’est pas laissé seul en bas de page', async ({ page }) => {
    await page.goto(LONGUE);
    const style = (selecteur: string, propriete: 'breakAfter' | 'breakBefore') =>
      page.locator(selecteur).evaluateAll((tous, cle) => tous.map((e) => getComputedStyle(e)[cle]), propriete);

    expect(await style('.c-legal-layout__titre-article', 'breakAfter')).toEqual(Array(12).fill('avoid'));
    expect(await style('.c-legal-layout__article .c-article-body > :first-child', 'breakBefore')).toEqual(
      Array(12).fill('avoid'),
    );
  });

  test('une page ordinaire du site s’imprime sans en-tête ni pied de page', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('.c-site-header')).toBeHidden();
    await expect(page.locator('.c-site-footer')).toBeHidden();
    await expect(page.locator('main')).toBeVisible();
  });
});
