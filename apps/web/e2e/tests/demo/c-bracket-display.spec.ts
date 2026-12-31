import { expect, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';

const ADRESSE = '/demo/composants/c-bracket-display';
const salle = (page: Page) => page.locator('.c-bracket-display');

async function ouvrir(page: Page, cas = '13', prefixe = ''): Promise<void> {
  await page.goto(`${prefixe}${ADRESSE}/plein?cas=${cas}`);
  await attendreHydratation(salle(page));
}

/** Les textes visibles trop petits, coupés ou hors de l'écran, sur l'écran affiché. */
const defauts = (page: Page) =>
  salle(page).evaluate((racine) => {
    const trouves: string[] = [];
    for (const element of Array.from(racine.querySelectorAll<HTMLElement>('*'))) {
      const texte = Array.from(element.childNodes)
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent!.trim())
        .join('');
      const boite = element.getBoundingClientRect();
      if (!texte || boite.width <= 1 || element.closest('.u-sr-only, svg') || getComputedStyle(element).opacity === '0')
        continue;
      // Arrondi au centième : une unité de conteneur donne 27,999999 px pour 28
      if (Math.round(parseFloat(getComputedStyle(element).fontSize) * 100) < 2800) trouves.push(`petit : ${texte}`);
      if (element.scrollWidth > element.clientWidth + 1 && getComputedStyle(element).display !== 'inline')
        trouves.push(`coupé : ${texte}`);
      if (boite.right > innerWidth + 1 || boite.bottom > innerHeight + 1) trouves.push(`hors écran : ${texte}`);
    }
    return trouves;
  });

/** Passe tous les écrans en revue. */
async function chaqueEcran(page: Page, controle: () => Promise<void>): Promise<void> {
  const compteur = page.locator('.c-bracket-display__compteur');
  const total = (await compteur.count()) ? Number((await compteur.textContent())!.split(' ').at(-1)) : 1;
  for (let i = 0; i < total; i += 1) {
    await controle();
    await page.keyboard.press('ArrowRight');
  }
}

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-bracket-display');
});

test('le plein écran à chaque largeur, sans débordement', async ({ page }, info) => {
  for (const [prefixe, langue] of [
    ['', 'fr'],
    ['/en', 'en'],
  ]) {
    await ouvrir(page, '13', prefixe);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.screenshot({ path: `resultats/captures/c-bracket-display-plein-${langue}-${info.project.name}.png` });
  }
});

test.describe('à 1920 × 1080', () => {
  test.beforeEach(({ viewport }) => {
    test.skip(viewport!.width !== 1920, 'la taille du vidéoprojecteur');
  });

  for (const cas of ['13', '128', 'masque', 'poules', 'simple']) {
    test(`cas ${cas} : ni défilement, ni texte sous 28 px, ni coupure`, async ({ page }, info) => {
      for (const prefixe of ['', '/en']) {
        await ouvrir(page, cas, prefixe);
        await page.keyboard.press(' ');
        const taille = await page.evaluate(() => [
          document.documentElement.scrollWidth,
          document.documentElement.scrollHeight,
        ]);
        expect(taille).toEqual([1920, 1080]);
        await chaqueEcran(page, async () => expect(await defauts(page)).toEqual([]));
        await page.screenshot({
          path: `resultats/captures/c-bracket-display-${cas}${prefixe.slice(1)}-${info.project.name}.png`,
        });
      }
    });
  }

  test('tableau de 128 : les noms de douze caractères sont entiers, le direct est visible', async ({ page }) => {
    await ouvrir(page, '128');

    await expect(page.locator('.c-bracket-display__direct')).toBeInViewport({ ratio: 1 });
    const noms = page.locator('.c-bracket-display__vedettes .c-bracket-match__nom');
    await expect(noms.first()).toBeInViewport({ ratio: 1 });
    await expect(noms.first()).toHaveCSS('font-size', '44px');
    const long = page.locator('.c-bracket-match__nom', { hasText: 'Champion_001' }).first();
    expect(await long.evaluate((n) => n.scrollWidth <= n.clientWidth)).toBe(true);
  });

  for (const [prefixe, mention] of [
    ['', 'Joueur non affiché'],
    ['/en', 'Player not shown'],
  ]) {
    test(`« ${mention} » se lit en entier dans les nœuds et les classements`, async ({ page }) => {
      for (const cas of ['masque', 'poules']) {
        await ouvrir(page, cas, prefixe);
        const noms = salle(page).getByText(mention, { exact: true }).filter({ visible: true });
        await expect(noms.first()).toBeVisible();
        expect(await noms.evaluateAll((e) => e.filter((n) => n.scrollWidth > n.clientWidth + 1).length)).toBe(0);
      }
    });
  }

  test('un score reçu apparaît, le QR est là', async ({ page }) => {
    await page.clock.install();
    await page.route('**/c-bracket-display/source**', async (route) => {
      const donnees = await (await route.fetch()).json();
      donnees.matchs.find((m: { numero: number }) => m.numero === 29).score = [3, 1];
      await route.fulfill({ json: donnees });
    });
    await ouvrir(page);
    const scores = page.locator('.c-bracket-display__vedettes .c-bracket-match__score');
    await expect(scores).toHaveText(['2', '1']);

    await page.clock.runFor(31_000);
    await expect(scores).toHaveText(['3', '1']);
    await expect(page.locator('.c-bracket-display .c-qr')).toBeInViewport({ ratio: 1 });
    await expect(page.getByText('Suivez le bracket sur votre téléphone')).toBeVisible();
  });

  test('le bouton « Pause » se voit au focus', async ({ page }) => {
    await ouvrir(page);
    const bouton = page.getByRole('button', { name: 'Pause' });
    await expect(bouton).toHaveCSS('opacity', '0');

    await page.keyboard.press('Tab');
    await expect(bouton).toBeFocused();
    await expect(bouton).toHaveCSS('opacity', '1');
  });
});

// WCAG 2.2.2 : des écrans qui changent seuls se mettent en pause au doigt et à la souris, pas seulement au clavier
test.describe('« Pause » à portée', () => {
  const pause = (page: Page) => page.getByRole('button', { name: 'Pause' });

  test('sous 768 px, toujours visible', async ({ page, viewport }) => {
    test.skip(viewport!.width >= 768, 'largeurs de téléphone');
    await ouvrir(page);

    await expect(pause(page)).toHaveCSS('opacity', '1');
    await pause(page).click();
    await expect(page.getByRole('button', { name: 'Reprendre' })).toBeVisible();
  });

  test('à partir de 768 px, discret puis visible au survol', async ({ page, viewport }) => {
    test.skip(viewport!.width < 768, 'écran de salle et ordinateur');
    await ouvrir(page);
    await expect(pause(page)).toHaveCSS('opacity', '0');

    await salle(page).hover();
    await expect(pause(page)).toHaveCSS('opacity', '1');
  });

  test.describe('sur écran tactile', () => {
    test.use({ hasTouch: true, isMobile: true });

    test('visible sans survol ni focus', async ({ page }) => {
      await ouvrir(page);

      await expect(pause(page)).toHaveCSS('opacity', '1');
      await pause(page).tap();
      await expect(page.getByRole('button', { name: 'Reprendre' })).toBeVisible();
    });
  });
});

test('à partir de 768 px, « Reprendre » reste visible sans survol ni focus', async ({ page, viewport }) => {
  test.skip(viewport!.width < 768, 'sous 768 px, le bouton est toujours visible');
  await ouvrir(page);
  await expect(page.getByRole('button', { name: 'Pause' })).toHaveCSS('opacity', '0');

  await page.keyboard.press(' ');
  const reprendre = page.getByRole('button', { name: 'Reprendre' });
  await expect(reprendre).not.toBeFocused();
  await expect(reprendre).toHaveCSS('opacity', '1');
});
