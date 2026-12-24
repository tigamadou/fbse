import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../../outils/accessibilite';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-games-coverflow';
// Largeur du jeu actif à chaque largeur de référence
const ACTIF: Record<string, number> = { '375': 231, '768': 440, '1024': 600, '1440': 760, '1920': 760 };

const exemple = (page: Page, titre: string) =>
  page
    .locator('.c-demo__exemple')
    .filter({ has: page.getByRole('heading', { level: 2, name: titre, exact: true }) })
    .locator('.c-games-coverflow');

function elements(section: Locator) {
  const bouton = (name: string) => section.getByRole('button', { name, exact: true });
  const panneaux = section.locator('.c-games-coverflow__panneau');

  return {
    section,
    panneaux,
    actif: section.locator('.c-games-coverflow__panneau.is-actif'),
    nom: section.locator('.c-games-coverflow__panneau.is-actif h3'),
    scene: section.locator('.c-games-coverflow__scene'),
    point: (jeu: string) => bouton(`Afficher ${jeu}`),
    precedent: bouton('Jeu précédent'),
    suivant: bouton('Jeu suivant'),
    pause: bouton('Mettre le défilement en pause'),
    reprendre: bouton('Relancer le défilement'),
  };
}

/** Attend que le défilement coure, ou soit suspendu : sinon l'horloge avancerait avant que son minuteur soit posé. */
const enMarche = (section: Locator, court: boolean) => expect(section).toHaveAttribute('data-anime', String(court));

/** Ouvre la démonstration, horloge arrêtée (seul `runFor` l'avance), et rend les éléments de son premier exemple. */
async function ouvrir(page: Page) {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto(ADRESSE);
  const jeux = elements(exemple(page, 'Six jeux avec images'));
  await enMarche(jeux.section, true);
  return jeux;
}

/** Bords du texte d'un nom qui dépassent de son panneau, donc rognés. */
const depassements = (nom: Locator) =>
  nom.evaluate((e) => {
    const panneau = e.closest('.c-games-coverflow__panneau')!.getBoundingClientRect();
    // Les rectangles du texte lui-même : un mot insécable sort de sa boîte sans l'élargir
    const texte = document.createRange();
    texte.selectNodeContents(e);
    return Array.from(texte.getClientRects()).flatMap((ligne) =>
      (
        [
          ['gauche', panneau.left - ligne.left],
          ['droite', ligne.right - panneau.right],
          ['haut', panneau.top - ligne.top],
          ['bas', ligne.bottom - panneau.bottom],
        ] as const
      )
        // Un demi-pixel d'arrondi
        .filter(([, depasse]) => depasse > 0.5)
        .map(([bord, depasse]) => `${bord} : ${Math.round(depasse)} px`),
    );
  });

/** Sort la souris et le focus de la section. */
async function sortir(page: Page): Promise<void> {
  // La section va d'un bord à l'autre : le coin de l'écran n'est hors d'elle qu'en haut de la page
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.mouse.move(0, 0);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
}

/** Attend la fin des transitions. */
const stabiliser = (cible: Locator) =>
  cible.evaluate(async (e) => {
    await Promise.all(e.getAnimations({ subtree: true }).map((a) => a.finished));
  });

/** Capture la section, ses images chargées et ses transitions finies. */
async function capturer(section: Locator, nom: string): Promise<void> {
  await section.scrollIntoViewIfNeeded();
  for (const image of await section.locator('img').all()) {
    // Hors champ dans la rangée, une image différée ne se chargerait jamais
    await image.evaluate((i: HTMLImageElement) => (i.loading = 'eager'));
    await expect.poll(() => image.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  }
  await stabiliser(section);
  await section.screenshot({ path: `resultats/captures/${nom}.png` });
}

/** Contraste WCAG entre deux couleurs données en « rvb » de 0 à 255. */
function contraste(a: number[], b: number[]): number {
  const clarte = (c: number[]) =>
    c.slice(0, 3).reduce((somme, v, i) => {
      const x = v / 255;
      const lineaire = x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      return somme + lineaire * [0.2126, 0.7152, 0.0722][i]!;
    }, 0);
  const [sombre, clair] = [clarte(a), clarte(b)].sort((x, y) => x - y) as [number, number];
  return (clair + 0.05) / (sombre + 0.05);
}

const BLANC = [255, 255, 255];

/** Remplace les images de démonstration par un aplat blanc : le pire qu'on puisse mettre sous un texte clair. */
const imagesBlanches = (page: Page) =>
  page.route('**/demo/photo-*.svg', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675"><rect width="1200" height="675" fill="#fff"/></svg>',
    }),
  );

/** Couleurs des pixels d'une capture, aux points demandés (relatifs à la zone capturée). */
async function pixels(page: Page, zone: { x: number; y: number; width: number; height: number }, points: number[][]) {
  const image = (await page.screenshot({ clip: zone })).toString('base64');
  return page.evaluate(
    async ({ image, points }) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${image}`)).blob());
      const toile = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')!;
      toile.drawImage(bitmap, 0, 0);
      return points.map(([x, y]) => Array.from(toile.getImageData(x!, y!, 1, 1).data));
    },
    { image, points },
  );
}

test('démonstration conforme', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-games-coverflow');
});

test('le jeu actif est au centre, plus large que ses voisins', async ({ page }, info) => {
  const { section, scene, actif, panneaux } = await ouvrir(page);
  await actif.scrollIntoViewIfNeeded();
  await stabiliser(section);
  const cadre = (await scene.boundingBox())!;
  const centre = (await actif.boundingBox())!;

  expect(Math.abs(centre.x + centre.width / 2 - (cadre.x + cadre.width / 2))).toBeLessThanOrEqual(1);
  expect(centre.width).toBeCloseTo(ACTIF[info.project.name], 0);
  for (const voisin of [panneaux.nth(1), panneaux.nth(5)]) {
    expect((await voisin.boundingBox())!.width).toBeLessThan(centre.width / 2);
  }
  await capturer(section, `c-games-coverflow-perspective-${info.project.name}`);
});

test("avance après 3,8 s et s'arrête au survol, au focus et par le bouton", async ({ page }) => {
  const { section, nom, pause, reprendre } = await ouvrir(page);
  const avancer = async (jeu: string) => {
    await enMarche(section, true);
    await page.clock.runFor(3800);
    await expect(nom).toHaveText(jeu);
  };
  const rester = async (jeu: string) => {
    await enMarche(section, false);
    await page.clock.runFor(20000);
    await expect(nom).toHaveText(jeu);
  };

  await avancer('Jeu Bravo');

  await section.hover();
  await rester('Jeu Bravo');
  await sortir(page);
  await avancer('Jeu Charlie');

  await pause.focus();
  await rester('Jeu Charlie');
  await sortir(page);
  await avancer('Jeu Delta');

  await pause.click();
  await sortir(page);
  await rester('Jeu Delta');
  await reprendre.click();
  await sortir(page);
  await avancer('Jeu Echo');
});

test('le repère suit le jeu actif, même défilement suspendu', async ({ page }) => {
  const { section, point, suivant, pause } = await ouvrir(page);
  const repere = (cible: Locator) => cible.evaluate((e) => getComputedStyle(e, '::before').backgroundColor);
  await pause.click();
  await enMarche(section, false);

  await suivant.click();

  await expect(point('Jeu Bravo')).toHaveAttribute('aria-current', 'true');
  await expect(point('Jeu Bravo')).toBeVisible();
  await expect(section.locator('[aria-current]')).toHaveCount(1);
  expect(await repere(point('Jeu Bravo'))).not.toBe(await repere(point('Jeu Alpha')));
});

test('une rangée déplacée avant le JavaScript ne décentre pas la perspective', async ({ page }) => {
  let liberer = () => {};
  const retenue = new Promise<void>((suite) => (liberer = suite));
  await page.route(/\.js(\?|$)/, async (route) => {
    await retenue;
    await route.continue();
  });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto(ADRESSE, { waitUntil: 'commit' });
  const { section, scene, actif } = elements(exemple(page, 'Six jeux avec images'));

  // La rangée du serveur défile : le visiteur la déplace avant que la page ne prenne la main
  await expect(scene).toHaveCSS('overflow-x', 'auto');
  await scene.evaluate((e) => (e.scrollLeft = 300));
  expect(await scene.evaluate((e) => e.scrollLeft)).toBeGreaterThan(0);
  liberer();
  await enMarche(section, true);
  await stabiliser(section);

  const cadre = (await scene.boundingBox())!;
  const centre = (await actif.boundingBox())!;
  expect(Math.abs(centre.x + centre.width / 2 - (cadre.x + cadre.width / 2))).toBeLessThanOrEqual(1);
  // Ni la scène ni la section, que les fonds débordent, ne se laissent plus déplacer
  for (const cible of [scene, section]) {
    expect(await cible.evaluate((e) => ((e.scrollLeft = 50), e.scrollLeft))).toBe(0);
  }
});

test('les points inactifs gardent 3:1 sur le fond le plus clair possible', async ({ page }) => {
  const { section, point } = await ouvrir(page);
  const repere = (cible: Locator) =>
    cible.evaluate((e) => {
      const style = getComputedStyle(e, '::before');
      return { couleur: style.backgroundColor.match(/[\d.]+/g)!.map(Number), hauteur: parseFloat(style.height) };
    });
  const aplat = await section.evaluate((e) =>
    getComputedStyle(e)
      .backgroundColor.match(/[\d.]+/g)!
      .map(Number),
  );
  // Image blanche, assombrie à 45 % par le filtre du fond, sous la partie la plus claire du voile (20 % de #0e0e0e)
  const pire = Array(3).fill(Math.round(255 * 0.45 * 0.8 + 14 * 0.2));
  const inactif = await repere(point('Jeu Bravo'));

  for (const fond of [aplat, pire]) expect(contraste(inactif.couleur, fond)).toBeGreaterThanOrEqual(3);
  // Le point courant se distingue aussi par sa forme, pas seulement par sa couleur
  expect((await repere(point('Jeu Alpha'))).hauteur).toBeGreaterThan(inactif.hauteur);
});

test("sur une image blanche, le code et l'anneau de focus restent lisibles", async ({ page }) => {
  await imagesBlanches(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ADRESSE);
  const { section, panneaux } = elements(exemple(page, 'Six jeux avec images'));
  await attendreHydratation(section);
  const panneau = panneaux.first();
  const lien = panneau.getByRole('link');
  await panneau.scrollIntoViewIfNeeded();
  await expect.poll(() => panneau.locator('img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);

  // Le fond du code, texte effacé : son pixel le plus bas est le moins assombri
  const code = panneau.locator('.c-games-coverflow__code');
  const boite = (await code.boundingBox())!;
  await code.evaluate((e) => (e.style.color = 'transparent'));
  for (const fond of await pixels(page, boite, [
    [1, 1],
    [1, Math.floor(boite.height) - 1],
  ])) {
    expect(contraste(BLANC, fond)).toBeGreaterThanOrEqual(4.5);
  }

  // De part et d'autre de l'anneau blanc, un liseré sombre
  await lien.focus();
  const bord = (await lien.boundingBox())!;
  const haut = { x: Math.round(bord.x + bord.width / 2), y: Math.round(bord.y), width: 4, height: 12 };
  const [dehors, anneau, dedans] = await pixels(page, haut, [
    [1, 0],
    [1, 3],
    [1, 5],
  ]);
  expect(contraste(anneau!, dehors!)).toBeGreaterThanOrEqual(3);
  expect(contraste(anneau!, dedans!)).toBeGreaterThanOrEqual(3);
});

test('côte à côte, les images ne sont pas agrandies', async ({ page }) => {
  await page.goto(ADRESSE);

  for (const titre of ['Deux jeux', 'Un seul jeu']) {
    const images = exemple(page, titre).locator('img');
    for (const image of await images.all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((i: HTMLImageElement) => i.complete && i.currentSrc !== '')).toBe(true);
      const { demandee, affichee } = await image.evaluate((i: HTMLImageElement) => ({
        demandee: Number(i.currentSrc.match(/-(\d+)\.svg$/)![1]),
        // Recadrée pour couvrir le panneau, une image 16:9 est au moins aussi large que sa hauteur ne l'exige
        affichee: Math.max(i.clientWidth, (i.clientHeight * 16) / 9),
      }));
      expect(demandee).toBeGreaterThanOrEqual(Math.min(affichee, 1200));
    }
  }
});

test('tout se fait au clavier', async ({ page }) => {
  const { section, nom, point, precedent, suivant, pause, reprendre } = await ouvrir(page);
  const tab = async (cible: Locator) => {
    await page.keyboard.press('Tab');
    await expect(cible).toBeFocused();
  };

  // Le premier arrêt est le retour à la liste
  await page.keyboard.press('Tab');
  await tab(point('Jeu Alpha'));
  for (const jeu of ['Jeu Bravo', 'Jeu Charlie', 'Jeu Delta', 'Jeu Echo', 'Jeu Foxtrot']) await tab(point(jeu));
  await page.keyboard.press('Enter');
  await expect(nom).toHaveText('Jeu Foxtrot');
  await tab(precedent);
  await tab(suivant);
  await page.keyboard.press('Enter');
  await expect(nom).toHaveText('Jeu Alpha');
  await tab(pause);
  await page.keyboard.press('Enter');
  await expect(reprendre).toBeFocused();
  // Aucun panneau latéral entre les commandes et le lien du jeu actif
  await tab(section.getByRole('link', { name: 'Voir la page Jeu Alpha' }));
  await page.keyboard.press('Tab');
  expect(await section.evaluate((e) => e.contains(document.activeElement))).toBe(false);
});

test.describe('au doigt', () => {
  test.use({ hasTouch: true });

  test('la scène laisse le zoom à deux doigts et le défilement vertical', async ({ page }) => {
    const { scene } = await ouvrir(page);

    await expect(scene).toHaveCSS('touch-action', 'pan-y pinch-zoom');
  });

  test('un balayage au doigt change de jeu', async ({ page }) => {
    const { scene, nom } = await ouvrir(page);
    await scene.scrollIntoViewIfNeeded();
    const cadre = (await scene.boundingBox())!;
    const [x, y] = [cadre.x + cadre.width / 2, cadre.y + cadre.height / 2];
    const session = await page.context().newCDPSession(page);
    const glisser = async (dx: number) => {
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (const part of [0.5, 1]) {
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * part, y }] });
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };

    await glisser(-100);
    await expect(nom).toHaveText('Jeu Bravo');
    await glisser(100);
    await expect(nom).toHaveText('Jeu Alpha');
  });
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('tous les jeux sont dans une rangée qui défile', async ({ page }) => {
    await page.goto(ADRESSE);
    const { section, panneaux, scene } = elements(exemple(page, 'Six jeux avec images'));

    await expect(section).toHaveClass(/is-rangee/);
    await expect(section.getByRole('heading', { level: 3 })).toHaveCount(6);
    await expect(section.getByRole('button')).toHaveCount(0);
    await expect(scene).toHaveAttribute('tabindex', '0');
    await panneaux.last().scrollIntoViewIfNeeded();
    await expect(panneaux.last()).toBeInViewport();
  });
});

test('en mouvement réduit, rangée immobile', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: 0 });
  await page.goto(ADRESSE);
  const { section, actif } = elements(exemple(page, 'Six jeux avec images'));
  await attendreHydratation(section);

  await page.clock.runFor(10000);

  await expect(section).toHaveClass(/is-rangee/);
  await expect(actif).toHaveCount(0);
  await expect(section.getByRole('button')).toHaveCount(0);
  await verifierAccessibilite(page);
  await capturer(section, `c-games-coverflow-rangee-${info.project.name}`);
});

test('la souris incline le panneau actif', async ({ page }) => {
  const { section, actif } = await ouvrir(page);
  await actif.scrollIntoViewIfNeeded();
  await stabiliser(section);

  await actif.hover({ position: { x: 20, y: 20 } });
  await expect(actif).toHaveClass(/is-incline/);
  await sortir(page);
  await expect(actif).not.toHaveClass(/is-incline/);
});

test("commandes d'au moins 44 px", async ({ page }) => {
  const { point, precedent, suivant, pause } = await ouvrir(page);
  const points = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot'].map((jeu) => point(`Jeu ${jeu}`));

  expect(await zonesTropPetites([...points, precedent, suivant, pause])).toEqual([]);
});

test('un ou deux jeux restent côte à côte sans déborder', async ({ page }, info) => {
  await page.goto(ADRESSE);
  const largeur = await page.evaluate(() => document.documentElement.clientWidth);

  for (const [titre, nombre] of [
    ['Deux jeux', 2],
    ['Un seul jeu', 1],
  ] as const) {
    const { section, panneaux } = elements(exemple(page, titre));
    await expect(panneaux).toHaveCount(nombre);
    await section.scrollIntoViewIfNeeded();
    const boites = await Promise.all((await panneaux.all()).map(async (p) => (await p.boundingBox())!));

    expect(new Set(boites.map((b) => b.y)).size).toBe(1);
    for (const boite of boites) {
      expect(boite.x).toBeGreaterThanOrEqual(0);
      expect(boite.x + boite.width).toBeLessThanOrEqual(largeur);
    }
    await expect(section.getByRole('button')).toHaveCount(0);
  }
  await capturer(exemple(page, 'Deux jeux'), `c-games-coverflow-deux-${info.project.name}`);
});

for (const { langue, prefixe, exempleLongs, afficher } of [
  { langue: 'fr', prefixe: '', exempleLongs: 'Noms longs', afficher: 'Afficher' },
  { langue: 'en', prefixe: '/en', exempleLongs: 'Long names', afficher: 'Show' },
]) {
  test(`un nom long tient entièrement dans le panneau actif (${langue})`, async ({ page }) => {
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.goto(`${prefixe}${ADRESSE}`);
    const { section, actif, nom } = elements(exemple(page, exempleLongs));
    await enMarche(section, true);
    await page.evaluate(() => document.fonts.ready);

    for (const jeu of [
      'Jeu Alpha des Championnats Nationaux par Équipes',
      'Jeu Interdisciplinaritecompetitive',
      'Jeu Charlie : la Grande Ligue des Associations',
    ]) {
      await section.getByRole('button', { name: `${afficher} ${jeu}`, exact: true }).click();
      await expect(nom).toHaveText(jeu);
      await stabiliser(section);

      await expect(actif).toHaveCount(1);
      // Un nom masqué n'a aucun rectangle, donc aucun dépassement
      await expect(nom).toBeVisible();
      expect(await depassements(nom), jeu).toEqual([]);
    }
  });
}

test('un code long tient sur une ligne dans un panneau latéral', async ({ page }) => {
  const { section, scene, panneaux } = await ouvrir(page);
  await page.evaluate(() => document.fonts.ready);
  // Le voisin de droite du jeu actif
  const code = panneaux.nth(1).locator('.c-games-coverflow__code');
  await code.scrollIntoViewIfNeeded();
  await stabiliser(section);

  await expect(code).toHaveText('MLBB');
  const lignes = await code.evaluate((e) => {
    const texte = document.createRange();
    texte.selectNodeContents(e);
    return texte.getClientRects().length;
  });
  expect(lignes).toBe(1);
  expect(await depassements(code)).toEqual([]);
  // Le panneau dépasse de la scène, qui le rogne : le code doit rester en deçà
  const [boite, cadre] = [(await code.boundingBox())!, (await scene.boundingBox())!];
  expect(boite.x + boite.width).toBeLessThanOrEqual(cadre.x + cadre.width);
});

test('un clic sur un panneau latéral met son jeu au centre', async ({ page }) => {
  const { section, actif, nom, panneaux } = await ouvrir(page);
  await actif.scrollIntoViewIfNeeded();

  // Le voisin de droite, puis celui de gauche : le jeu qu'on vient de quitter
  for (const [rang, jeu] of [
    [1, 'Jeu Bravo'],
    [0, 'Jeu Alpha'],
  ] as const) {
    await stabiliser(section);
    // Un vrai clic : il échoue si le bouton est recouvert ou hors de la scène
    await panneaux.nth(rang).locator('.c-games-coverflow__choisir').click();
    await expect(nom).toHaveText(jeu);
  }
});

test('le nom du jeu actif est à 36 px des bords du panneau, 18 px en mobile', async ({ page }) => {
  const { section, actif, nom } = await ouvrir(page);
  await actif.scrollIntoViewIfNeeded();
  await stabiliser(section);
  const retrait = page.viewportSize()!.width < 768 ? 18 : 36;
  const panneau = (await actif.boundingBox())!;
  const boite = (await nom.boundingBox())!;

  expect(boite.x - panneau.x).toBeCloseTo(retrait, 0);
  expect(panneau.y + panneau.height - (boite.y + boite.height)).toBeCloseTo(retrait, 0);
});

// La démonstration n'a pas les vrais noms : ils sont lus sur l'accueil, avec les données de « make e2e-fixtures »
test('aucun nom de jeu n’est coupé au milieu d’un mot', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('.c-games-coverflow');
  await attendreHydratation(section);
  await page.evaluate(() => document.fonts.ready);
  const { nom, pause } = elements(section);
  await pause.click();
  const points = section.locator('.c-games-coverflow__point');
  await expect(points).toHaveCount(6);

  const noms: string[] = [];
  const coupes: string[] = [];
  for (const point of await points.all()) {
    await point.click();
    await expect(point).toHaveAttribute('aria-current', 'true');
    await stabiliser(section);
    noms.push((await nom.textContent())!);
    coupes.push(
      ...(await nom.evaluate((e) => {
        const texte = e.firstChild as Text;
        return Array.from(texte.data.matchAll(/\S+/g)).flatMap((mot) => {
          const etendue = document.createRange();
          etendue.setStart(texte, mot.index);
          etendue.setEnd(texte, mot.index + mot[0].length);
          return etendue.getClientRects().length > 1 ? [mot[0]] : [];
        });
      })),
    );
  }

  // Le plus long des mots : sans lui, le test ne garderait rien
  expect(noms).toContain('eFootball');
  expect(coupes).toEqual([]);
});
