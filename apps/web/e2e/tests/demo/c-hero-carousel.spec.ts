import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo, verifierPageDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-hero-carousel';
const [PREMIER, DEUXIEME, TROISIEME] = [
  'Open national Tekken 8 : la finale à Cotonou',
  'La sélection Tekken dévoilée',
  'Assemblée générale : le règlement adopté',
];

const carrousel = (page: Page) => page.locator('.c-hero-carousel');
const titre = (page: Page) => carrousel(page).locator('.is-active h2');
const bouton = (page: Page, name: string) => carrousel(page).getByRole('button', { name, exact: true });
const onglet = (page: Page, rang: number) =>
  carrousel(page)
    .locator('.c-hero-carousel__onglet')
    .nth(rang - 1);
const large = (page: Page) => page.viewportSize()!.width >= 1024;

/** Ouvre un cas, horloge contrôlée, et attend les commandes. */
async function ouvrir(page: Page, cas = 'cinq'): Promise<void> {
  await page.clock.install();
  await page.goto(`${ADRESSE}?cas=${cas}`);
  await attendreHydratation(carrousel(page));
}

/** Sort la souris et le focus du carrousel. */
async function sortir(page: Page): Promise<void> {
  // Sur un lien hors du composant : un point fixe de l'écran peut être dedans, une fois la page défilée
  await page.getByRole('link', { name: 'Tous les composants' }).hover();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
}

/** Adresses des photos demandées par la page. */
function suivrePhotos(page: Page): string[] {
  const photos: string[] = [];
  page.on('request', (requete) => {
    const { pathname, search } = new URL(requete.url());
    if (/^\/(demo|accueil)\/[^/]+\.(svg|webp)$/.test(pathname)) photos.push(pathname + search);
  });
  return photos;
}

// Un test par cas : chacun charge sa page en FR puis en EN, et tient dans le délai commun
for (const cas of ['cinq', 'un', 'aucun', 'sans-photo', 'longs', 'sans-lien']) {
  test(`démonstration conforme : ${cas}`, async ({ page }, info) => {
    // « cinq » est le cas par défaut, à l'adresse du composant
    if (cas === 'cinq') await verifierDemo(page, info, 'c-hero-carousel');
    else await verifierPageDemo(page, info, `${ADRESSE}?cas=${cas}`, `c-hero-carousel-${cas}`);
  });
}

test('à l’ouverture, une seule photo est demandée ; la suivante juste avant d’être montrée', async ({ page }) => {
  const photos = suivrePhotos(page);
  await ouvrir(page);
  await page.waitForLoadState('networkidle');

  expect(photos).toHaveLength(1);

  await page.clock.runFor(5000);
  await expect.poll(() => photos.length).toBe(2);
  await expect(titre(page)).toHaveText(PREMIER);
});

test('à 375 px, la photo de présentation pèse 120 Ko au plus', async ({ page }, info) => {
  test.skip(info.project.name !== '375', 'budget du mobile');
  const attendue = page.waitForResponse(/\/accueil\/presentation-/);
  await page.goto(`${ADRESSE}?cas=aucun`);

  expect((await (await attendue).body()).length).toBeLessThanOrEqual(120 * 1024);
});

test('défile seul, puis tient la pause', async ({ page }) => {
  await ouvrir(page);

  await page.clock.runFor(6500);
  await expect(titre(page)).toHaveText(DEUXIEME);

  await bouton(page, 'Mettre en pause').click();
  await sortir(page);
  await page.clock.runFor(20000);
  await expect(titre(page)).toHaveText(DEUXIEME);
});

test('le survol suspend', async ({ page }) => {
  await ouvrir(page);

  await titre(page).hover();
  await page.clock.runFor(20000);
  await expect(titre(page)).toHaveText(PREMIER);

  await sortir(page);
  await page.clock.runFor(6500);
  await expect(titre(page)).toHaveText(DEUXIEME);
});

test('mouvement réduit : rien ne bouge, aucune animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ouvrir(page);

  await page.clock.runFor(20000);
  await expect(titre(page)).toHaveText(PREMIER);
  await expect(carrousel(page).locator('.c-bouton-pause')).toBeHidden();

  await onglet(page, 2).click();
  await expect(titre(page)).toHaveText(DEUXIEME);
  const animes = carrousel(page).locator('.is-active, .is-active *, .c-hero-carousel__barre');
  for (const element of await animes.all()) await expect(element).toHaveCSS('animation-name', 'none');
});

test('après un changement, le titre a l’animation de glitch, et aucune à l’ouverture', async ({ page }) => {
  await ouvrir(page);
  await expect(titre(page)).toHaveCSS('animation-name', 'none');

  await onglet(page, 2).click();

  await expect(titre(page)).toHaveCSS('animation-name', /glitch/);
});

test('au clavier, on atteint onglets, flèches et pause, jamais un lien caché', async ({ page }) => {
  await ouvrir(page);
  await page.getByRole('link', { name: 'Sans lien' }).focus();

  const atteints: string[] = [];
  for (let pas = 0; pas < 20; pas += 1) {
    await page.keyboard.press('Tab');
    const nom = await page.evaluate(() => {
      const actif = document.activeElement;
      if (!actif?.closest('.c-hero-carousel')) return null;
      return actif.getAttribute('aria-label') ?? actif.textContent;
    });
    if (nom === null) break;
    atteints.push(nom);
  }

  expect(atteints).toEqual([
    'Lire l’article',
    'Toutes les actualités',
    '01 Compétition',
    '02 Sélection nationale',
    '03 Institution',
    '04 Communauté',
    '05 Compétition',
    'Mettre en pause',
    ...(large(page) ? ['Article précédent', 'Article suivant'] : []),
  ]);

  await onglet(page, 3).focus();
  await page.keyboard.press('Enter');
  await expect(titre(page)).toHaveText(TROISIEME);
});

test('zones tactiles de 44 px', async ({ page }) => {
  await ouvrir(page);
  const cibles = await carrousel(page).locator('a:visible, button:visible').all();

  expect(cibles.length).toBeGreaterThanOrEqual(8);
  expect(await zonesTropPetites(cibles)).toEqual([]);
});

test('le balayage laisse le zoom à deux doigts, et sans balayage rien n’est réservé', async ({ page }) => {
  await ouvrir(page);
  await expect(carrousel(page)).toHaveCSS('touch-action', 'pan-y pinch-zoom');

  for (const cas of ['un', 'aucun']) {
    await page.goto(`${ADRESSE}?cas=${cas}`);
    await expect(carrousel(page)).toHaveCSS('touch-action', 'auto');
  }
});

/** Couleur du trait de chaque segment (sous 1024 px) ou onglet. */
const traits = (page: Page) =>
  carrousel(page)
    .locator('.c-hero-carousel__onglet')
    .evaluateAll(
      (onglets, bureau) =>
        onglets.map((o) =>
          bureau ? getComputedStyle(o).borderTopColor : getComputedStyle(o, '::before').backgroundColor,
        ),
      large(page),
    );

test('en pause, le trait désigne encore l’article courant', async ({ page }) => {
  await ouvrir(page);
  await bouton(page, 'Mettre en pause').click();

  await onglet(page, 3).click();
  await expect(titre(page)).toHaveText(TROISIEME);

  // La barre, remontée et arrêtée, est vide : le trait seul désigne le segment
  const couleurs = await traits(page);
  const autres = couleurs.filter((_, rang) => rang !== 2);
  expect(new Set(autres).size).toBe(1);
  expect(couleurs[2]).not.toBe(autres[0]);
});

test('les commandes tiennent de 320 à 375 px, et le compteur reste dès 360 px', async ({ page }, info) => {
  test.skip(info.project.name !== '375', 'largeurs de téléphone');
  await ouvrir(page);
  const compteur = carrousel(page).locator('.c-hero-carousel__compteur');

  for (const largeur of [375, 360, 320]) {
    await page.setViewportSize({ width: largeur, height: 640 });
    await expect(compteur).toBeVisible({ visible: largeur >= 360 });
    // 18 px ne tiennent pas sous 371 px : le compteur garde alors sa petite taille
    if (largeur >= 360) await expect(compteur).toHaveCSS('font-size', largeur >= 371 ? '18px' : '12px');

    const cibles = await carrousel(page).locator('.c-hero-carousel__commandes button:visible').all();
    expect(cibles).toHaveLength(6);
    // De gauche à droite : chaque élément visible finit avant le suivant, et la rangée reste dans les marges
    const boites = await Promise.all(
      [...cibles, ...(largeur >= 360 ? [compteur] : [])].map(async (c) => (await c.boundingBox())!),
    );
    boites.sort((a, b) => a.x - b.x);
    boites.slice(1).forEach((boite, rang) => {
      expect(boite.x).toBeGreaterThanOrEqual(boites[rang]!.x + boites[rang]!.width - 0.5);
    });
    expect(boites[0]!.x).toBeGreaterThanOrEqual(20);
    expect(boites.at(-1)!.x + boites.at(-1)!.width).toBeLessThanOrEqual(largeur - 20);
    expect(await zonesTropPetites(cibles)).toEqual([]);
    // Le texte du compteur tient dans sa boîte
    expect(await compteur.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
  }
});

test('le compteur se lit en 18 px', async ({ page }) => {
  await ouvrir(page);

  await expect(carrousel(page).locator('.c-hero-carousel__compteur')).toHaveCSS('font-size', '18px');
});

/** Place des commandes pour chaque valeur du compteur : débordement des segments, écarts et lignes du compteur. */
async function mesurerCommandes(page: Page) {
  const mesures = [];
  for (const rang of [1, 2, 3, 4, 5]) {
    await onglet(page, rang).click();
    await expect(carrousel(page).locator('.c-hero-carousel__compteur')).toHaveText(`0${rang} / 05`);
    mesures.push(
      await carrousel(page).evaluate((section) => {
        const element = (classe: string) => section.querySelector<HTMLElement>(`.${classe}`)!;
        const onglets = element('c-hero-carousel__onglets');
        const compteur = element('c-hero-carousel__compteur');
        const boite = compteur.getBoundingClientRect();
        const texte = document.createRange();
        texte.selectNodeContents(compteur);
        return {
          debordement: onglets.scrollWidth - onglets.clientWidth,
          avant: boite.left - onglets.lastElementChild!.getBoundingClientRect().right,
          apres: element('c-bouton-pause').getBoundingClientRect().left - boite.right,
          lignes: new Set(Array.from(texte.getClientRects(), ({ top }) => Math.round(top))).size,
          corps: getComputedStyle(compteur).fontSize,
        };
      }),
    );
  }
  return mesures;
}

for (const repli of [false, true]) {
  const police = repli ? 'la police de repli' : 'la police du site';

  test(`le compteur ne serre pas les segments, à chaque diapositive, avec ${police}`, async ({ page }, info) => {
    test.skip(info.project.name !== '375', 'largeurs de téléphone');
    // Sans Rajdhani, le texte passe à la police suivante, plus large
    if (repli) await page.route(/Rajdhani.*\.woff2$/, (route) => route.abort());
    await ouvrir(page);
    await page.evaluate(() => document.fonts.ready);

    for (const largeur of [375, 371, 370, 360]) {
      await page.setViewportSize({ width: largeur, height: 640 });
      for (const { debordement, avant, apres, lignes, corps } of await mesurerCommandes(page)) {
        expect(debordement, `${largeur} px`).toBe(0);
        // Écart de 4 px de part et d'autre, au demi-pixel près
        expect(avant, `${largeur} px`).toBeGreaterThanOrEqual(3.5);
        expect(apres, `${largeur} px`).toBeGreaterThanOrEqual(3.5);
        expect(corps, `${largeur} px`).toBe(largeur >= 371 ? '18px' : '12px');
        // En repli, le compteur peut passer à la ligne plutôt que de pousser les boutons
        if (!repli) expect(lignes, `${largeur} px`).toBe(1);
      }
    }
  });
}

/** Contraste (WCAG) entre le trait d'un segment et le fond juste au-dessus, relevés à l'écran. */
async function contrasteDuTrait(page: Page, segment: Locator): Promise<number> {
  const { x, y, width, height } = (await segment.boundingBox())!;
  // Sous 1024 px le trait est au milieu du segment, au-dessus il le borde en haut ; à droite, le voile est le plus clair
  const trait = large(page) ? y + 1 : y + height / 2;
  const bande = await page.screenshot({ clip: { x: x + width - 6, y: trait - 8, width: 1, height: 12 } });

  return page.evaluate(async (base64) => {
    const octets = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const image = await createImageBitmap(new Blob([octets], { type: 'image/png' }));
    const toile = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
    toile.drawImage(image, 0, 0);
    const { data } = toile.getImageData(0, 0, 1, image.height);
    const luminances = Array.from({ length: image.height }, (_, ligne) => {
      const [r, v, b] = [0, 1, 2].map((canal) => {
        const c = data[ligne * 4 + canal]! / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * v! + 0.0722 * b!;
    });
    // La première ligne est le fond, la plus claire est le trait
    return (Math.max(...luminances) + 0.05) / (luminances[0]! + 0.05);
  }, bande.toString('base64'));
}

for (const [fond, style] of [
  ['l’anthracite', '.c-hero-carousel .c-photo { visibility: hidden; }'],
  ['une photo blanche sous le voile', '.c-hero-carousel .c-photo { filter: brightness(0) invert(1); }'],
] as const) {
  test(`le trait d’un article non courant contraste à 3:1 au moins sur ${fond}`, async ({ page }) => {
    await ouvrir(page);
    await page.addStyleTag({ content: style });
    // « sortir » ramène la page sur son lien : les commandes reviennent à l'écran ensuite
    await sortir(page);
    await page.locator('.c-hero-carousel__commandes').scrollIntoViewIfNeeded();

    for (const rang of [2, 3, 4, 5]) {
      expect(await contrasteDuTrait(page, onglet(page, rang))).toBeGreaterThanOrEqual(3);
    }
  });
}

test('sous 1024 px, le trait de l’article courant est aussi plus épais, barre comprise', async ({ page }) => {
  test.skip(large(page), 'à partir de 1024 px les traits sont les bordures des onglets');
  await ouvrir(page);

  const epaisseurs = await carrousel(page)
    .locator('.c-hero-carousel__onglet')
    .evaluateAll((onglets) =>
      onglets.map((o) => {
        const { height, top } = getComputedStyle(o, '::before');
        // Épaisseur, puis milieu du trait dans le segment
        return [parseFloat(height), parseFloat(top) + parseFloat(height) / 2];
      }),
    );
  const barre = await carrousel(page)
    .locator('.c-hero-carousel__barre')
    .evaluate((e: HTMLElement) => {
      const { height, top } = getComputedStyle(e);
      return [parseFloat(height), parseFloat(top) + parseFloat(height) / 2];
    });

  expect(epaisseurs).toEqual([
    [4, 22],
    [2, 22],
    [2, 22],
    [2, 22],
    [2, 22],
  ]);
  expect(barre).toEqual([4, 22]);
});

test('la présentation montre un seul texte : le long à partir de 1024 px, le court en dessous', async ({ page }) => {
  await page.goto(`${ADRESSE}?cas=aucun`);
  const long = carrousel(page).locator('.c-hero-carousel__texte--long');
  const court = carrousel(page).locator('.c-hero-carousel__texte--court');
  const [montre, cache] = large(page) ? [long, court] : [court, long];

  await expect(montre).toBeVisible();
  // Présent mais masqué : « toBeHidden » seul accepterait un texte disparu
  await expect(cache).toHaveCount(1);
  await expect(cache).toBeHidden();
});

/** Hauteur en lignes, coupe et débordement de côté d'un texte. */
const mesurer = (texte: Locator) =>
  texte.evaluate((e) => {
    const { lineHeight, paddingTop } = getComputedStyle(e);
    // Hors la marge intérieure qui laisse leur place aux accents
    return {
      lignes: (e.clientHeight - parseFloat(paddingTop)) / parseFloat(lineHeight),
      // Au moins une demi-ligne cachée : avec l'interligne serré du titre, les jambages dépassent sans coupe
      coupe: e.scrollHeight - e.clientHeight > parseFloat(lineHeight) / 2,
      debordement: e.scrollWidth - e.clientWidth,
    };
  });

test('un texte long est coupé à trois lignes sans déborder', async ({ page }) => {
  await ouvrir(page, 'longs');
  await page.evaluate(() => document.fonts.ready);

  for (const texte of [titre(page), carrousel(page).locator('.is-active .c-hero-carousel__texte')]) {
    const { lignes, coupe, debordement } = await mesurer(texte);
    // « clientHeight » est arrondi au pixel
    expect(lignes).toBeGreaterThanOrEqual(2.95);
    expect(lignes).toBeLessThanOrEqual(3.05);
    expect(coupe).toBe(true);
    expect(debordement).toBe(0);
  }
});

test.describe('au doigt', () => {
  test.use({ hasTouch: true });

  test('pause puis reprendre relance le défilement', async ({ page }) => {
    await ouvrir(page);

    await bouton(page, 'Mettre en pause').tap();
    await bouton(page, 'Reprendre le défilement').tap();
    await expect(carrousel(page).locator('.c-hero-carousel__barre')).not.toHaveClass(/is-paused/);

    await page.clock.runFor(6500);
    await expect(titre(page)).toHaveText(DEUXIEME);
  });

  test('un balayage change d’image', async ({ page }) => {
    await ouvrir(page);
    await titre(page).scrollIntoViewIfNeeded();
    const { x, y, width, height } = (await titre(page).boundingBox())!;
    const session = await page.context().newCDPSession(page);
    const toucher = (type: 'touchStart' | 'touchMove' | 'touchEnd', part?: number) =>
      session.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: part === undefined ? [] : [{ x: x + width * part, y: y + height / 2 }],
      });
    const balayer = async (depart: number, arrivee: number) => {
      await toucher('touchStart', depart);
      for (const pas of [0.25, 0.5, 0.75, 1]) await toucher('touchMove', depart + (arrivee - depart) * pas);
      await toucher('touchEnd');
    };

    await balayer(0.8, 0.2);
    await expect(titre(page)).toHaveText(DEUXIEME);
    await balayer(0.2, 0.8);
    await expect(titre(page)).toHaveText(PREMIER);
  });
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('le premier article et ses liens sont là, sans bouton', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(titre(page)).toHaveText(PREMIER);
    await expect(carrousel(page).getByRole('link', { name: 'Lire l’article' })).toBeVisible();
    await expect(carrousel(page).getByRole('link', { name: 'Toutes les actualités' })).toBeVisible();
    await expect(carrousel(page).getByRole('button')).toHaveCount(0);
  });
});
