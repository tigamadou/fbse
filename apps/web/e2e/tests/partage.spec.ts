import { expect, type Locator, type Page, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import { verifierAccessibilite } from '../outils/accessibilite';
import { zonesTropPetites } from '../outils/zone-tactile';

// Par défaut, la bibliothèque télécharge son wasm d'un CDN
const wasm = createRequire(import.meta.url).resolve('zxing-wasm/reader/zxing_reader.wasm');
prepareZXingModule({ overrides: { wasmBinary: new Uint8Array(readFileSync(wasm)).buffer } });

const DEMO = '/demo/composants/c-share-panel';
const NOM = 'Open National Tekken 8 — Étape 3';

const bloc = (page: Page, cas = 'defaut') => page.locator(`[data-cas="${cas}"]`);
const declencheur = (page: Page, cas = 'defaut') => bloc(page, cas).locator('.c-share-panel__declencheur');
const dialogue = (page: Page) => page.getByRole('dialog');

/** Ouvre le panneau d'un cas, une fois la page hydratée, et attend la fin de l'animation d'entrée. */
async function ouvrir(page: Page, cas = 'defaut'): Promise<Locator> {
  await expect(declencheur(page, cas)).toHaveAttribute('aria-haspopup', 'dialog');
  await declencheur(page, cas).click();
  await expect(dialogue(page)).toBeVisible();
  await dialogue(page).evaluate(async (e) => {
    await Promise.all(e.getAnimations().map((a) => a.finished));
  });
  return dialogue(page);
}

const debordement = (cible: Locator) => cible.evaluate((e) => e.scrollWidth - e.clientWidth);

/** Presse-papiers du navigateur remplacé : absent sur « http://proxy », et illisible ailleurs sans permission. */
const simulerPressePapiers = (page: Page, accepte: boolean) =>
  page.addInitScript((oui) => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (texte: string) => {
          if (!oui) throw new Error('refus');
          (window as unknown as { copie: string }).copie = texte;
        },
      },
    });
  }, accepte);

test('ouvre le panneau ; Échap le ferme et rend le focus à « Partager »', async ({ page }) => {
  await page.goto(DEMO);
  const panneau = await ouvrir(page);

  await expect(panneau).toHaveAccessibleName('Partager');
  await expect(panneau).toHaveAccessibleDescription(NOM);
  await expect(panneau.getByRole('button', { name: 'Fermer' })).toBeFocused();
  await page.keyboard.press('Escape');

  await expect(dialogue(page)).toBeHidden();
  await expect(declencheur(page)).toBeFocused();
  expect(new URL(page.url()).pathname).toBe(DEMO);
});

for (const cas of ['defaut', 'inscription', 'long', 'sans-surtitre']) {
  test(`panneau ouvert, cas « ${cas} » : accessible et sans débordement, FR et EN`, async ({ page }, info) => {
    for (const [prefixe, langue] of [
      ['', 'fr'],
      ['/en', 'en'],
    ] as const) {
      await page.goto(`${prefixe}${DEMO}`);
      const panneau = await ouvrir(page, cas);

      await verifierAccessibilite(page);
      expect(await debordement(page.locator('html'))).toBe(0);
      expect(await debordement(panneau)).toBe(0);
      expect(await debordement(panneau.locator('.c-dialog__contenu'))).toBe(0);
      await page.screenshot({
        path: `resultats/captures/partage-${cas}-${langue}-${info.project.name}.png`,
        style: 'nextjs-portal { display: none }',
      });
    }
  });
}

test('le QR mesure 200 px en feuille, 240 px en modale, et se lit', async ({ page }) => {
  await page.goto(DEMO);
  const panneau = await ouvrir(page);
  const qr = panneau.locator('.c-qr');

  await expect(panneau.locator('.c-qr')).toHaveCount(1);
  expect((await qr.boundingBox())!.width).toBeCloseTo(page.viewportSize()!.width < 768 ? 200 : 240, 0);
  // Le badge de développement de Next, fixe en bas de fenêtre, peut recouvrir le code
  const image = await qr.screenshot({ style: 'nextjs-portal { display: none }' });
  const [resultat] = await readBarcodes(image, { formats: ['QRCode'], tryHarder: true });

  expect(resultat?.text).toMatch(/^https?:\/\/.+\/d\/otk3$/);
  await expect(panneau.getByRole('textbox', { name: 'Lien à partager' })).toHaveValue(
    resultat!.text.replace(/^https?:\/\//, ''),
  );
});

test('zones tactiles d’au moins 44 px', async ({ page }) => {
  await page.goto(DEMO);
  const panneau = await ouvrir(page);
  const cibles = await panneau.locator('a, button, input').all();

  expect(cibles).toHaveLength(11);
  for (const cible of cibles) {
    const { width, height } = (await cible.boundingBox())!;
    expect(Math.min(width, height), await cible.innerText()).toBeGreaterThanOrEqual(44);
  }
});

test('à 375 px, l’adresse d’un code de 16 caractères se lit sans faire défiler le champ', async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(DEMO);
  const panneau = await ouvrir(page, 'long');
  const champ = panneau.getByRole('textbox', { name: 'Lien à partager' });

  await expect(champ).toHaveValue(/\/d\/abcdefghij-12345$/);
  expect(await debordement(champ)).toBe(0);
  expect(await debordement(panneau)).toBe(0);
  expect(await debordement(panneau.locator('.c-dialog__contenu'))).toBe(0);
  await page.screenshot({
    path: `resultats/captures/partage-long-375-${info.project.name}.png`,
    style: 'nextjs-portal { display: none }',
  });
});

test('à 375 px, « Copier » reste à côté d’une adresse courte', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(DEMO);
  const panneau = await ouvrir(page);

  const champ = (await panneau.getByRole('textbox', { name: 'Lien à partager' }).boundingBox())!;
  const copier = (await panneau.getByRole('button', { name: 'Copier' }).boundingBox())!;

  expect(copier.y).toBeCloseTo(champ.y, 0);
});

test('sur un écran bas, le contenu défile jusqu’au plein écran', async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 600 });
  await page.goto(DEMO);
  const panneau = await ouvrir(page);
  const plein = panneau.getByRole('link', { name: 'Afficher en plein écran' });
  await expect(plein).not.toBeInViewport({ ratio: 1 });

  await plein.scrollIntoViewIfNeeded();

  await expect(plein).toBeInViewport({ ratio: 1 });
  await expect(panneau.getByRole('button', { name: 'Fermer' })).toBeInViewport({ ratio: 1 });
  await page.screenshot({
    path: `resultats/captures/partage-bas-${info.project.name}.png`,
    style: 'nextjs-portal { display: none }',
  });
});

test('copie l’adresse complète et l’annonce pendant 2 secondes', async ({ page }) => {
  await simulerPressePapiers(page, true);
  await page.clock.install();
  await page.goto(DEMO);
  const panneau = await ouvrir(page);

  await panneau.getByRole('button', { name: 'Copier' }).click();

  await expect(panneau.getByRole('button', { name: 'Copié' })).toBeVisible();
  await expect(panneau.getByRole('status')).toHaveText('Lien copié');
  expect(await page.evaluate(() => (window as unknown as { copie: string }).copie)).toMatch(/^https?:\/\/.+\/d\/otk3$/);
  await page.clock.runFor(2000);
  await expect(panneau.getByRole('button', { name: 'Copier' })).toBeVisible();
});

test('en anglais, « Copied » ne change ni la largeur ni la place du bouton', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await simulerPressePapiers(page, true);
  await page.clock.install();
  await page.goto(`/en${DEMO}`);
  const panneau = await ouvrir(page);
  const bouton = panneau.locator('.c-share-panel__copier');
  const champ = panneau.getByRole('textbox', { name: 'Link to share' });

  // La plus longue adresse à côté de laquelle le bouton tient encore : c’est là qu’il sautait
  await champ.evaluate((saisie) => {
    const copier = saisie.nextElementSibling as HTMLElement;
    for (let longueur = 40; longueur > 0; longueur -= 1) {
      saisie.style.setProperty('--c-share-panel-longueur', String(longueur));
      if (copier.offsetTop === (saisie as HTMLElement).offsetTop) break;
    }
  });
  const avant = (await bouton.boundingBox())!;
  expect(avant.y).toBeCloseTo((await champ.boundingBox())!.y, 0);

  await panneau.getByRole('button', { name: 'Copy', exact: true }).click();

  await expect(panneau.getByRole('button', { name: 'Copied', exact: true })).toBeVisible();
  await expect(panneau.getByRole('status')).toHaveText('Link copied');
  expect(await bouton.boundingBox()).toEqual(avant);
  await page.clock.runFor(2000);
  await expect(panneau.getByRole('button', { name: 'Copy', exact: true })).toBeVisible();
  expect(await bouton.boundingBox()).toEqual(avant);
});

for (const [nom, preparer] of [
  ['refusée', (page: Page) => simulerPressePapiers(page, false)],
  // Hors contexte sûr, « http://proxy » n'a pas de presse-papiers : aucun script
  ['sans presse-papiers', async () => {}],
] as const) {
  test(`copie ${nom} : l’adresse complète est sélectionnée`, async ({ page }) => {
    await preparer(page);
    await page.goto(DEMO);
    const panneau = await ouvrir(page);

    await panneau.getByRole('button', { name: 'Copier' }).click();

    const champ = panneau.getByRole('textbox', { name: 'Lien à partager' });
    await expect(champ).toBeFocused();
    await expect(champ).toHaveValue(/^https?:\/\/.+\/d\/otk3$/);
    expect(
      await champ.evaluate((e: HTMLInputElement) => [e.selectionStart, e.selectionEnd === e.value.length]),
    ).toEqual([0, true]);
    await expect(panneau.getByRole('status')).toHaveText('Copie impossible : le lien est sélectionné');
  });
}

test('les canaux visent l’adresse courte, sans aucune requête vers un autre hôte', async ({ page, baseURL }) => {
  const ailleurs: string[] = [];
  page.on('request', (requete) => {
    const { protocol, host } = new URL(requete.url());
    if (protocol.startsWith('http') && host !== new URL(baseURL!).host) ailleurs.push(requete.url());
  });
  await page.goto(DEMO);
  const panneau = await ouvrir(page);
  // Ici pour observer les requêtes émises, pas pour l'hydratation, déjà acquise par « ouvrir »
  await page.waitForLoadState('networkidle');

  for (const nom of ['WhatsApp', 'Facebook', 'X', 'Telegram', 'Email']) {
    await expect(panneau.getByRole('link', { name: nom, exact: true })).toHaveAttribute('href', /%2Fd%2Fotk3/);
  }
  expect(ailleurs).toEqual([]);
});

test('les deux fichiers se téléchargent', async ({ page }) => {
  await page.goto(DEMO);
  const panneau = await ouvrir(page);

  for (const format of ['PNG', 'SVG']) {
    const attendu = page.waitForEvent('download');
    await panneau.getByRole('link', { name: format }).click();

    expect((await attendu).suggestedFilename()).toBe(`fbse-d-otk3.${format.toLowerCase()}`);
  }
  await expect(panneau).toBeVisible();
});

test('déclencheur compact : « ⋯ » sous 1280 px, QR à partir de 1280 px, 44 px, ouvre le panneau', async ({ page }) => {
  await page.goto(DEMO);
  const lien = declencheur(page, 'compact');
  const options = lien.locator('.c-share-panel__options');
  const qr = lien.locator('.c-share-panel__qr-icone');
  const large = page.viewportSize()!.width >= 1280;

  await expect(lien).toHaveAccessibleName('Autres options de partage et QR code');
  await expect(large ? qr : options).toBeVisible();
  await expect(large ? options : qr).toBeHidden();
  const { width, height } = (await lien.boundingBox())!;
  expect([width, height]).toEqual([44, 44]);

  const panneau = await ouvrir(page, 'compact');
  await expect(panneau).toHaveAccessibleName("Partager l'article");
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('« Partager » mène à la page plein écran', async ({ page }) => {
    await page.goto(DEMO);

    await declencheur(page).click();

    await expect(page).toHaveURL(/\/qr\/d\/otk3$/);
    await expect(page.getByRole('heading', { level: 1, name: NOM })).toBeVisible();
    await expect(page.locator('.c-qr')).toBeVisible();
  });
});

/** Texte du QR affiché dans le panneau. */
async function lireQr(panneau: Locator): Promise<string> {
  const image = await panneau.locator('.c-qr').screenshot({ style: 'nextjs-portal { display: none }' });
  const [resultat] = await readBarcodes(image, { formats: ['QRCode'], tryHarder: true });
  return resultat?.text ?? '';
}

const option = (panneau: Locator, nom: string) => panneau.locator('.c-share-panel__option', { hasText: nom });

test('le choix change le QR, l’adresse, le téléchargement et le plein écran', async ({ page }) => {
  await page.goto(DEMO);
  const panneau = await ouvrir(page, 'choix');
  const champ = panneau.getByRole('textbox', { name: 'Lien à partager' });
  const envois = panneau.getByRole('list', { name: 'Envoyer par' }).getByRole('link');
  const plein = panneau.getByRole('link', { name: 'Afficher en plein écran' });

  for (const [nom, chemin, fichier] of [
    ['WhatsApp', '/d/otk3/wa', 'fbse-d-otk3-wa.png'],
    ['Fiche', '/d/otk3', 'fbse-d-otk3.png'],
    ['WhatsApp', '/d/otk3/wa', 'fbse-d-otk3-wa.png'],
  ] as const) {
    await option(panneau, nom).click();
    await expect(panneau.getByRole('radio', { name: nom })).toBeChecked();

    const lu = await lireQr(panneau);
    expect(new URL(lu).pathname).toBe(chemin);
    await expect(champ).toHaveValue(lu.replace(/^https?:\/\//, ''));
    await expect(plein).toHaveAttribute('href', `/qr${chemin}`);
    for (const envoi of await envois.all()) {
      const href = (await envoi.getAttribute('href'))!;
      expect(new RegExp(`${encodeURIComponent(chemin)}(?!%2F)`).test(href), href).toBe(true);
    }
    const attendu = page.waitForEvent('download');
    await panneau.getByRole('link', { name: 'PNG' }).click();
    expect((await attendu).suggestedFilename()).toBe(fichier);
  }

  await plein.click();
  await expect(page).toHaveURL(/\/qr\/d\/otk3\/wa$/);
  await expect(page.getByRole('heading', { level: 1, name: NOM })).toBeVisible();
});

test('au clavier : les flèches changent le choix, le focus est visible', async ({ page }) => {
  await page.goto(DEMO);
  const panneau = await ouvrir(page, 'choix');

  // « Fermer », puis le contenu qui défile, puis le choix : un seul arrêt pour le groupe
  await page.keyboard.press('Tab');
  await expect(panneau.locator('.c-dialog__contenu')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(panneau.getByRole('radio', { name: 'Fiche' })).toBeFocused();
  await page.keyboard.press('ArrowRight');

  const suivant = panneau.getByRole('radio', { name: 'WhatsApp' });
  await expect(suivant).toBeFocused();
  await expect(suivant).toBeChecked();
  await expect(option(panneau, 'WhatsApp')).toHaveCSS('outline-style', 'solid');
  await expect(option(panneau, 'Fiche')).toHaveCSS('outline-style', 'none');
  await expect(panneau.getByRole('textbox', { name: 'Lien à partager' })).toHaveValue(/\/d\/otk3\/wa$/);
});

/** Tabule jusqu'à la cible : bornée, pour échouer clairement si elle n'est pas dans le parcours. */
async function tabulerJusqua(page: Page, touche: 'Tab' | 'Shift+Tab', cible: Locator) {
  for (let pas = 0; pas < 20; pas += 1) {
    await page.keyboard.press(touche);
    if (await cible.evaluate((e) => e === document.activeElement)) return;
  }
  await expect(cible).toBeFocused();
}

for (const [width, height] of [
  [375, 667],
  [667, 375],
  [1440, 700],
] as const) {
  test(`à ${width} × ${height}, l’option qui reprend le focus revient à l’écran`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(DEMO);
    const panneau = await ouvrir(page, 'choix-complet');
    const fiche = panneau.getByRole('radio', { name: 'Fiche' });

    await tabulerJusqua(page, 'Tab', panneau.getByRole('link', { name: 'Afficher en plein écran' }));
    await expect(option(panneau, 'Fiche')).not.toBeInViewport();
    await tabulerJusqua(page, 'Shift+Tab', fiche);

    await expect(option(panneau, 'Fiche')).toBeInViewport({ ratio: 1 });
  });
}

/** Couleur réellement peinte en un point : « getComputedStyle » ne dit rien des couleurs forcées. */
async function couleurPeinte(page: Page, x: number, y: number): Promise<number[]> {
  const png = await page.screenshot({ clip: { x, y, width: 1, height: 1 }, style: 'nextjs-portal { display: none }' });
  return page.evaluate(async (donnees) => {
    const image = new Image();
    image.src = `data:image/png;base64,${donnees}`;
    await image.decode();
    const toile = document.createElement('canvas').getContext('2d')!;
    toile.drawImage(image, 0, 0);
    return Array.from(toile.getImageData(0, 0, 1, 1).data.slice(0, 3));
  }, png.toString('base64'));
}

const ecart = (a: number[], b: number[]) => a.reduce((somme, canal, i) => somme + Math.abs(canal - b[i]!), 0);

test('en couleurs forcées, l’option cochée et son focus se voient', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', colorScheme: 'dark' });
  await page.goto(DEMO);
  const panneau = await ouvrir(page, 'choix');
  const boite = async (nom: string) => (await option(panneau, nom).boundingBox())!;
  // Dans l'option, à gauche du libellé
  const fond = async (nom: string) => {
    const { x, y, height } = await boite(nom);
    return couleurPeinte(page, x + 6, y + height / 2);
  };

  expect(ecart(await fond('Fiche'), await fond('WhatsApp'))).toBeGreaterThan(100);
  expect(await fond('Discord')).toEqual(await fond('WhatsApp'));

  await tabulerJusqua(page, 'Tab', panneau.getByRole('radio', { name: 'Fiche' }));
  await page.keyboard.press('ArrowRight');
  await expect(panneau.getByRole('radio', { name: 'WhatsApp' })).toBeChecked();

  // Le contour du focus, à 3 px de l'option : un contour resté à l'encre du site serait invisible sur un thème sombre
  const { x, y, height } = await boite('WhatsApp');
  const milieu = y + height / 2;
  expect(ecart(await couleurPeinte(page, x - 3, milieu), await couleurPeinte(page, x - 6, milieu))).toBeGreaterThan(
    300,
  );
});

for (const cas of ['choix', 'choix-complet']) {
  test(`panneau à choix, cas « ${cas} » : accessible et sans débordement, FR et EN`, async ({ page }, info) => {
    for (const [prefixe, langue] of [
      ['', 'fr'],
      ['/en', 'en'],
    ] as const) {
      await page.goto(`${prefixe}${DEMO}`);
      const panneau = await ouvrir(page, cas);

      await verifierAccessibilite(page);
      expect(await debordement(page.locator('html'))).toBe(0);
      expect(await debordement(panneau)).toBe(0);
      expect(await debordement(panneau.locator('.c-dialog__contenu'))).toBe(0);
      await page.screenshot({
        path: `resultats/captures/partage-${cas}-${langue}-${info.project.name}.png`,
        style: 'nextjs-portal { display: none }',
      });
    }
  });
}

test('chaque option mesure au moins 44 px', async ({ page }) => {
  await page.goto(DEMO);
  const panneau = await ouvrir(page, 'choix-complet');

  await expect(panneau.getByRole('radio')).toHaveCount(7);
  expect(await zonesTropPetites(await panneau.locator('.c-share-panel__option').all())).toEqual([]);
});

test('sur les autres pages, aucun choix', async ({ page }) => {
  await page.goto('/jeux/tekken-8');
  const bouton = page.locator('.c-game-header__actions .c-share-panel__declencheur');
  await expect(bouton).toHaveAttribute('aria-haspopup', 'dialog');
  await bouton.click();

  await expect(dialogue(page)).toBeVisible();
  await expect(dialogue(page).getByRole('radio')).toHaveCount(0);
});

test.describe('choix sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('« Partager » mène au plein écran de la fiche', async ({ page }) => {
    await page.goto(DEMO);

    await declencheur(page, 'choix').click();

    await expect(page).toHaveURL(/\/qr\/d\/otk3$/);
  });
});

test('préfixe s : l’invitation de la page du QR, en FR et en EN', async ({ page }) => {
  for (const [prefixe, invitation] of [
    ['', 'Scannez pour voir la sélection'],
    ['/en', 'Scan to view the national team'],
  ] as const) {
    await page.goto(`${prefixe}/qr/s/tk8`);

    await expect(page.getByText(invitation)).toBeVisible();
  }
});

test('la page d’un jeu : « Partager le jeu », le QR mène au lien court', async ({ page }) => {
  for (const { prefixe, titre, invitation } of [
    { prefixe: '', titre: 'Partager le jeu', invitation: 'Scannez pour voir le jeu' },
    { prefixe: '/en', titre: 'Share the game', invitation: 'Scan to view the game' },
  ]) {
    await page.goto(`${prefixe}/jeux/tekken-8`);
    const bouton = page.locator('.c-game-header__actions .c-share-panel__declencheur');
    await expect(bouton).toHaveAttribute('aria-haspopup', 'dialog');
    await bouton.click();
    const panneau = dialogue(page);
    await expect(panneau).toHaveAccessibleName(titre);
    await panneau.evaluate(async (e) => {
      await Promise.all(e.getAnimations().map((a) => a.finished));
    });

    const image = await panneau.locator('.c-qr').screenshot({ style: 'nextjs-portal { display: none }' });
    const [resultat] = await readBarcodes(image, { formats: ['QRCode'], tryHarder: true });
    expect(resultat?.text).toMatch(/\/g\/tk8$/);

    await page.goto(`${prefixe}/qr/g/tk8`);
    await expect(page.getByText(invitation)).toBeVisible();
  }
});

for (const { nom, adresse, entete, court, plein, titres } of [
  {
    nom: 'le profil d’un joueur',
    adresse: '/joueurs/kpakpato',
    entete: '.c-profile-header__actions',
    court: /\/j\/kpakpato$/,
    plein: '/qr/j/kpakpato',
    titres: ['Partager ce profil', 'Share this profile'],
  },
  {
    nom: 'la page d’une team',
    adresse: '/teams/cotonou-titans',
    entete: '.c-team-header__actions',
    court: /\/e\/ctn$/,
    plein: '/qr/e/ctn',
    titres: ['Partager la team', 'Share the team'],
  },
]) {
  test(`depuis ${nom} : le panneau, son QR et le plein écran, en FR et en EN`, async ({ page }) => {
    for (const [rang, prefixe] of ['', '/en'].entries()) {
      await page.goto(`${prefixe}${adresse}`);
      const bouton = page.locator(`${entete} .c-share-panel__declencheur`);
      await expect(bouton).toHaveAttribute('aria-haspopup', 'dialog');
      await bouton.click();
      const panneau = dialogue(page);
      await expect(panneau).toHaveAccessibleName(titres[rang]!);
      await panneau.evaluate(async (e) => {
        await Promise.all(e.getAnimations().map((a) => a.finished));
      });

      const image = await panneau.locator('.c-qr').screenshot({ style: 'nextjs-portal { display: none }' });
      const [resultat] = await readBarcodes(image, { formats: ['QRCode'], tryHarder: true });
      expect(resultat?.text).toMatch(court);

      await panneau.locator(`a[href="${prefixe}${plein}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${prefixe}${plein}$`));
      await expect(page.locator('.c-qr')).toBeVisible();
    }
  });
}
