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
    await expect.poll(() => image.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  }
  await stabiliser(section);
  await section.screenshot({ path: `resultats/captures/${nom}.png` });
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
