import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../../outils/accessibilite';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';

const ADRESSE = '/demo/composants/c-bracket-canvas';
const ROUGE = 'rgb(232, 17, 45)';

const cadre = (page: Page) => page.locator('.c-bracket-canvas__cadre');
const couche = (page: Page) => page.locator('.c-bracket-canvas__couche');
const bouton = (page: Page, numero: number) => page.locator(`button[data-numero="${numero}"]`);
const panneau = (page: Page) => page.locator('.c-bracket-canvas__panneau');
const transformation = (page: Page) => couche(page).evaluate((e) => (e as HTMLElement).style.transform);

async function ouvrir(page: Page, adresse = ADRESSE): Promise<void> {
  await page.goto(adresse);
  await attendreHydratation(cadre(page));
}

/** La source de la démonstration, avec le score du match 29 remplacé. */
async function servirScore(page: Page, score: [number, number]): Promise<void> {
  await page.route('**/c-bracket-canvas/source**', async (route) => {
    const donnees = await (await route.fetch()).json();
    donnees.matchs.find((m: { numero: number }) => m.numero === 29).score = score;
    await route.fulfill({ json: donnees });
  });
}

/** Les mentions d'un camp non affiché coupées, et leur nombre. */
const mentions = (page: Page, mention: string) =>
  page.getByText(mention, { exact: true }).evaluateAll((elements) => {
    const visibles = elements.filter((e) => e.getBoundingClientRect().width > 1 && !e.closest('.u-sr-only'));
    return {
      nombre: visibles.length,
      coupees: visibles.filter((e) => {
        const [boite, parent] = [e.getBoundingClientRect(), e.parentElement!.getBoundingClientRect()];
        return (
          e.scrollWidth > e.clientWidth + 1 ||
          (getComputedStyle(e).textOverflow === 'ellipsis' && getComputedStyle(e).overflow === 'hidden') ||
          boite.right > parent.right + 1 ||
          boite.bottom > parent.bottom + 1
        );
      }).length,
    };
  });

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-bracket-canvas');
});

test('aucun chevauchement de cartes, même texte agrandi', async ({ page }) => {
  const chevauchements = () =>
    page.locator('.c-bracket-canvas__carte').evaluateAll((cartes) => {
      const boites = cartes.map((c) => c.getBoundingClientRect());
      return boites.flatMap((a, i) =>
        boites
          .slice(i + 1)
          .filter((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom && b.top < a.bottom),
      ).length;
    });

  for (const cas of ['13', 'simple', 'masque']) {
    await ouvrir(page, `${ADRESSE}?cas=${cas}`);
    expect(await chevauchements(), cas).toBe(0);
  }
  await page.addStyleTag({ content: 'html { font-size: 200% }' });
  await expect.poll(chevauchements).toBe(0);
});

for (const [prefixe, mention] of [
  ['', 'Joueur non affiché'],
  ['/en', 'Player not shown'],
]) {
  test(`« ${mention} » se lit en entier : nœuds et panneau`, async ({ page }) => {
    await ouvrir(page, `${prefixe}${ADRESSE}?cas=masque`);
    const numeros = await page
      .locator('.c-bracket-canvas__noeud:has(.is-masque) button')
      .evaluateAll((boutons) => boutons.map((b) => Number((b as HTMLElement).dataset.numero)));
    expect(numeros.length).toBeGreaterThan(1);

    const noeuds = await mentions(page, mention);
    expect(noeuds.nombre).toBeGreaterThanOrEqual(numeros.length);
    expect(noeuds.coupees).toBe(0);

    for (const numero of numeros) {
      await bouton(page, numero).focus();
      await page.keyboard.press('Enter');
      const noms = panneau(page).locator('.c-bracket-canvas__nom', { hasText: mention });
      expect(await noms.count()).toBeGreaterThan(0);
      expect(await noms.evaluateAll((e) => e.filter((n) => n.scrollWidth > n.clientWidth).length)).toBe(0);
      await expect(panneau(page).locator('img, a[href*="/joueurs/kpakpato"]')).toHaveCount(0);
      await page.keyboard.press('Escape');
    }
  });
}

test.describe('à partir de 1024 px', () => {
  test.beforeEach(({ viewport }) => {
    test.skip(viewport!.width < 1024, 'le tableau n’est monté qu’à partir de 1024 px');
  });

  test('au clavier, de match en match ; le panneau, Échap rend le focus', async ({ page }, info) => {
    await ouvrir(page);
    await expect(page.locator('button[data-numero][tabindex="0"]')).toHaveCount(1);
    await bouton(page, 29).focus();

    await page.keyboard.press('ArrowLeft');
    const atteint = page.locator('button[data-numero]:focus');
    await expect(atteint).toBeInViewport({ ratio: 1 });
    // Chaque étape reste dans le cadre, hors de la mini-carte
    for (const touche of ['Home', 'ArrowLeft', 'ArrowLeft', 'End', 'ArrowRight', 'ArrowRight', 'End']) {
      await page.keyboard.press(touche);
      await expect(atteint).toBeInViewport({ ratio: 1 });
      await expect
        .poll(() =>
          atteint.evaluate((b) => {
            const [n, c] = [b, b.closest('.c-bracket-canvas__cadre')!].map((e) => e.getBoundingClientRect());
            const mini = document.querySelector('.c-bracket-canvas__mini')!.getBoundingClientRect();
            const dedans = n!.left >= c!.left && n!.right <= c!.right && n!.top >= c!.top && n!.bottom <= c!.bottom;
            const couvert =
              n!.left < mini.right && mini.left < n!.right && n!.top < mini.bottom && mini.top < n!.bottom;
            return dedans && !couvert;
          }),
        )
        .toBe(true);
    }

    const numero = await atteint.getAttribute('data-numero');
    await page.keyboard.press('Enter');
    await expect(panneau(page).locator('h2')).toBeFocused();
    // Le match choisi reste à l’écran, et le bouton de fermeture ne recouvre pas le contour du titre
    await expect
      .poll(() =>
        bouton(page, Number(numero)).evaluate((b) => {
          const [n, c] = [b, b.closest('.c-bracket-canvas__cadre')!].map((e) => e.getBoundingClientRect());
          return n!.left >= c!.left && n!.right <= c!.right;
        }),
      )
      .toBe(true);
    const [titre, fermeture] = await Promise.all(
      [panneau(page).locator('h2'), panneau(page).getByRole('button')].map((l) => l.boundingBox()),
    );
    expect(titre!.x + titre!.width + 4).toBeLessThanOrEqual(fermeture!.x);
    await verifierAccessibilite(page);
    await page.screenshot({ path: `resultats/captures/c-bracket-canvas-panneau-${info.project.name}.png` });
    await page.keyboard.press('Escape');
    await expect(panneau(page)).toHaveCount(0);
    await expect(bouton(page, Number(numero))).toBeFocused();
  });

  test('la tabulation suit l’ordre visuel : barre, tableau, sans piège', async ({ page }) => {
    await ouvrir(page);
    await page.getByRole('button', { name: 'Réduire' }).focus();

    for (const nom of ['Agrandir', 'Ajuster', 'Plein écran']) {
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: nom })).toBeFocused();
    }
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Mode affichage' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(bouton(page, 29)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(cadre(page).locator(':focus')).toHaveCount(0);
  });

  test('glisser déplace sans choisir, « Ajuster » montre tout', async ({ page }) => {
    await ouvrir(page, `${ADRESSE}?cas=128`);
    await cadre(page).scrollIntoViewIfNeeded();
    const boite = (await cadre(page).boundingBox())!;
    const avant = await transformation(page);

    await page.mouse.move(boite.x + boite.width / 2, boite.y + boite.height / 2);
    await page.mouse.down();
    await page.mouse.move(boite.x + boite.width / 2 - 200, boite.y + boite.height / 2 - 100, { steps: 5 });
    await page.mouse.up();
    expect(await transformation(page)).not.toBe(avant);
    await expect(panneau(page)).toHaveCount(0);

    await page.getByRole('button', { name: 'Ajuster' }).click();
    await expect
      .poll(async () => {
        const [c, t] = [(await cadre(page).boundingBox())!, (await couche(page).boundingBox())!];
        return t.x >= c.x && t.y >= c.y && t.x + t.width <= c.x + c.width + 1 && t.y + t.height <= c.y + c.height + 1;
      })
      .toBe(true);
  });

  test('la mini-carte ne rogne pas le trait de son cadre au bord du dessin', async ({ page }) => {
    await ouvrir(page);

    await expect(page.locator('.c-bracket-canvas__mini svg')).toHaveCSS('overflow', 'visible');
  });

  test('le direct se lit en rouge dans la mini-carte, et plus haut', async ({ page }) => {
    await ouvrir(page);
    const direct = page.locator('.c-bracket-canvas__repere.is-direct');

    await expect(direct).toHaveCSS('fill', ROUGE);
    const hauteur = async (l: ReturnType<Page['locator']>) => Number(await l.getAttribute('height'));
    expect(await hauteur(direct)).toBeGreaterThan(await hauteur(page.locator('.c-bracket-canvas__repere').first()));
  });

  test('un score reçu apparaît après 30 s', async ({ page }) => {
    await page.clock.install();
    await servirScore(page, [3, 1]);
    await ouvrir(page);
    await expect(bouton(page, 29)).not.toHaveAccessibleName(/3.*1,/);

    await page.clock.runFor(31_000);
    await expect(bouton(page, 29)).toHaveAccessibleName(/finale perdants, .+ 3, .+ 1, en direct/);
  });

  test('réseau coupé puis rétabli : affichage gardé puis repris', async ({ page, context }) => {
    await page.clock.install();
    await ouvrir(page);
    const nom = await bouton(page, 29).getAttribute('aria-label');

    await context.setOffline(true);
    await page.clock.runFor(31_000);
    await expect(page.getByText('Mise à jour interrompue')).toBeVisible();
    await expect(bouton(page, 29)).toHaveAttribute('aria-label', nom!);

    await servirScore(page, [3, 1]);
    await context.setOffline(false);
    await expect(page.getByText('Mise à jour interrompue')).toHaveCount(0);
    await expect(bouton(page, 29)).not.toHaveAttribute('aria-label', nom!);
  });

  test('mouvement réduit : aucune transition', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ouvrir(page);
    await page.getByRole('button', { name: 'Agrandir' }).click();

    await expect(couche(page)).toHaveClass(/is-anime/);
    await expect(couche(page)).toHaveCSS('transition-property', 'none');
  });
});

test('à l’ouverture, le match en direct est dans le cadre', async ({ page }) => {
  for (const cas of ['13', '128', 'masque']) {
    await ouvrir(page, `${ADRESSE}?cas=${cas}`);
    await expect
      .poll(
        () =>
          page.locator('.c-bracket-canvas__noeud:has(.is-direct) button').evaluate((b) => {
            const [n, c] = [b, b.closest('.c-bracket-canvas__cadre')!].map((e) => e.getBoundingClientRect());
            return n!.left >= c!.left && n!.right <= c!.right && n!.top >= c!.top && n!.bottom <= c!.bottom;
          }),
        { message: cas },
      )
      .toBe(true);
  }
});

test('« Ajuster » montre chaque titre en entier', async ({ page }) => {
  await ouvrir(page, `${ADRESSE}?cas=masque`);
  await page.getByRole('button', { name: 'Ajuster' }).click();

  await expect
    .poll(() =>
      cadre(page).evaluate((c) => {
        const bord = c.getBoundingClientRect();
        return Array.from(c.querySelectorAll('.c-bracket-canvas__titre'))
          .filter((t) => t.textContent)
          .filter((t) => {
            const boite = t.getBoundingClientRect();
            return boite.left < bord.left + 1 || boite.right > bord.right - 1;
          })
          .map((t) => t.textContent);
      }),
    )
    .toEqual([]);
});

test('dans le panneau, le contour du titre ne recouvre rien, et les manches sont séparées', async ({ page }) => {
  await ouvrir(page);
  await bouton(page, 29).focus();
  await page.keyboard.press('Enter');

  const reference = (await panneau(page).locator('.c-bracket-canvas__reference').boundingBox())!;
  const titre = (await panneau(page).locator('h2').boundingBox())!;
  // Le contour est à 2 px du titre et en mesure 2
  expect(titre.y - 4).toBeGreaterThanOrEqual(reference.y + reference.height);
  await expect(panneau(page).locator('.c-bracket-canvas__detail')).toHaveCSS('border-top-width', '1px');
});
const style = (l: Locator) =>
  l.evaluate((e) => ({ graisse: Number(getComputedStyle(e).fontWeight), couleur: getComputedStyle(e).color }));

/** Le gagnant se lit par la graisse, à couleur égale. */
async function plusGras(gagnant: Locator, perdant: Locator): Promise<void> {
  const [fort, faible] = [await style(gagnant), await style(perdant)];
  expect(fort.graisse).toBeGreaterThan(faible.graisse);
  expect(fort.couleur).toBe(faible.couleur);
}

test('dans le panneau, le gagnant se lit par la graisse, jamais par la couleur', async ({ page }) => {
  await ouvrir(page);

  // Le match 2, terminé, gagné par le premier camp
  await bouton(page, 2).focus();
  await page.keyboard.press('Enter');
  const camps = panneau(page).locator('.c-bracket-canvas__camp');
  await expect(camps.first()).toContainText('Vainqueur');
  for (const partie of ['.c-bracket-canvas__nom', '.c-bracket-canvas__score']) {
    await plusGras(camps.first().locator(partie), camps.last().locator(partie));
  }
  await page.keyboard.press('Escape');

  // La première manche du match 29, gagnée par le premier camp
  await bouton(page, 29).focus();
  await page.keyboard.press('Enter');
  const cellules = panneau(page).locator('tbody tr').first().locator('td');
  await expect(cellules).toHaveCount(3);
  await plusGras(cellules.nth(1), cellules.nth(2));
});

test('un en-tête qui passe à deux lignes, puis revient : le match regardé ne bouge pas', async ({ page }) => {
  await ouvrir(page, `${ADRESSE}?cas=128`);
  await cadre(page).scrollIntoViewIfNeeded();
  const boite = (await cadre(page).boundingBox())!;
  const y = boite.y + boite.height / 3;
  // Le lecteur part vers les premiers tours, où les matchs sont serrés, loin sous le haut du tableau
  for (let i = 0; i < 4; i += 1) {
    await page.mouse.move(boite.x + 4, y);
    await page.mouse.down();
    await page.mouse.move(boite.x + boite.width - 4, y, { steps: 5 });
    await page.mouse.up();
  }
  const numero = await cadre(page).evaluate((c) => {
    const bord = c.getBoundingClientRect();
    const ecart = (b: Element) => {
      const n = b.getBoundingClientRect();
      return Math.hypot(n.x + n.width / 2 - bord.x - bord.width / 2, n.y + n.height / 2 - bord.y - bord.height / 2);
    };
    const boutons = Array.from(c.querySelectorAll('button[data-numero]')).sort((a, b) => ecart(a) - ecart(b));
    return Number(boutons[0]!.getAttribute('data-numero'));
  });
  // Amené au milieu du cadre : c'est lui que le lecteur regarde
  const centreDe = async () => (await bouton(page, numero).boundingBox())!;
  const vise = await centreDe();
  await page.mouse.move(boite.x + boite.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(
    boite.x + boite.width - vise.x - vise.width / 2 + boite.x,
    y + boite.y + boite.height / 2 - vise.y - vise.height / 2,
    {
      steps: 5,
    },
  );
  await page.mouse.up();
  await expect(bouton(page, numero)).toBeInViewport({ ratio: 1 });
  const haut = async () => (await bouton(page, numero).boundingBox())!.y;
  const rang = () => bouton(page, numero).evaluate((b) => parseFloat(b.parentElement!.style.top));
  const [place, pas] = [await haut(), await rang()];
  // La carte la plus haute du tableau, loin du regard, gagne une ligne
  const entete = page.locator('.c-bracket-canvas__noeud:has(.is-direct) .c-bracket-match__entete');

  await entete.evaluate((e) => ((e as HTMLElement).style.minHeight = '60px'));
  await expect.poll(rang).toBeGreaterThan(pas);
  expect(Math.abs((await haut()) - place)).toBeLessThan(1);
  await expect(bouton(page, numero)).toBeInViewport({ ratio: 1 });

  await entete.evaluate((e) => ((e as HTMLElement).style.minHeight = ''));
  await expect.poll(rang).toBe(pas);
  expect(Math.abs((await haut()) - place)).toBeLessThan(1);
});
