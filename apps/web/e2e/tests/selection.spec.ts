// Fiche d'une sélection, avec les données de « make e2e-fixtures » (apps/api/apps/selections/demo.py). La page n'est
// liée par aucun menu : adresse directe.
import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

const COMPLETE = 'tekken-8-open';
const JEUNES = 'ea-fc-27-jeunes';
const FEMININE = 'clash-royale-feminin';
const SANS_PHOTO = 'ea-fc-27-open';
const ABSENTES = [
  {
    cas: 'inconnue',
    slug: 'selection-qui-n-existe-pas',
    statut: 404,
    titre: 'Cette page n’existe pas ou a été déplacée',
  },
  { cas: 'brouillon', slug: 'efootball-open', statut: 404, titre: 'Cette page n’existe pas ou a été déplacée' },
  { cas: 'retirée', slug: 'efootball-feminin', statut: 410, titre: "Ce contenu n'existe plus" },
];
const RETENU = /retenu|masqué|mineur|confidentiel|withheld|hidden|minor/i;
// Majeures, avec un nom enregistré, que leur sélection ne montre pas : leur coéquipière est mineure
const RETENUES = ['reine_cr', 'ablawa'];

const adresse = (slug = COMPLETE) => `/selections/${slug}`;
const boite = async (cible: Locator) => (await cible.boundingBox())!;
const joueurs = (page: Page) => page.locator('.p-selection__joueur');
const joueur = (page: Page, pseudo: string) => joueurs(page).filter({ has: page.getByText(pseudo, { exact: true }) });
const morceaux = (ligne: Locator) => ligne.locator('.p-selection__identite > span').allTextContents();
const nomsAffiches = (page: Page) => page.locator('.p-selection__nom-joueur');
const taille = (cible: Locator) => cible.evaluate((e) => Number.parseFloat(getComputedStyle(e).fontSize));
/** Les mots d'un élément qui ne tiennent pas en une seule boîte : coupés, ou pas affichés. */
const motsCoupes = (cible: Locator) =>
  cible.evaluate((element) => {
    const texte = element.firstChild!;
    const etendue = document.createRange();
    return [...texte.textContent!.matchAll(/\S+/g)].filter(({ 0: mot, index }) => {
      etendue.setStart(texte, index);
      etendue.setEnd(texte, index + mot.length);
      return etendue.getClientRects().length !== 1;
    }).length;
  });
const declencheur = (page: Page) => page.locator('.p-selection__partager .c-share-panel__declencheur');
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const ordonnees = async (cibles: Locator) =>
  new Set(await cibles.evaluateAll((elements) => elements.map((e) => Math.round(e.getBoundingClientRect().y))));

for (const { prefixe, langue } of [
  { prefixe: '', langue: 'fr' },
  { prefixe: '/en', langue: 'en' },
]) {
  test(`la fiche en ${langue} : 200, accessible, sans débordement`, async ({ page }, info) => {
    const reponse = await page.goto(`${prefixe}${adresse()}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toBeVisible();
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({
      path: `resultats/captures/selection-${langue}-${info.project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });
  });
}

test('tous les blocs de 26a sont là, à toutes les largeurs', async ({ page }) => {
  await page.goto(adresse());
  const tete = page.locator('.p-selection__tete');

  await expect(page.locator('h1')).toHaveText('Tekken 8 — Open');
  await expect(page.locator('.p-selection__photo img')).toBeVisible();
  await expect(tete).toContainText('Sélection nationale');
  await expect(tete).toContainText('Saison 2026–2027');
  await expect(tete).toContainText('4 joueurs · 1 remplaçant');
  await expect(tete).toContainText("Championnats d'Afrique de l'esport");
  await expect(joueurs(page)).toHaveCount(5);
  expect(await morceaux(joueur(page, 'Kpakpato'))).toEqual([
    'Kpakpato',
    'Rodrigue Ahouansou',
    'Titulaire · capitaine',
    '3 sélections · 2e national',
  ]);
  await expect(page.locator('.p-selection__membre')).toHaveCount(3);
  await expect(page.locator('.c-echeances__ligne')).toHaveCount(3);
  await expect(page.locator('.c-palmares__ligne')).toHaveCount(3);
  await expect(page.locator('.c-palmares__ligne').filter({ hasText: 'Ahouansou' })).toHaveCount(0);
  await expect(page.locator('.c-method-block__etape')).toHaveCount(3);
  for (const titre of ['Effectif', 'Staff', 'Calendrier international', 'Palmarès', 'Méthode de sélection']) {
    await expect(page.getByRole('heading', { level: 2, name: titre })).toBeVisible();
  }
  await expect(page.locator('.p-selection__effectif a')).toHaveCount(5);
});

for (const prefixe of ['', '/en']) {
  test(`l’effectif mène aux profils, sauf pour les joueurs retenus (${prefixe || '/fr'})`, async ({
    page,
    request,
  }) => {
    for (const { slug, retenus } of [
      { slug: COMPLETE, retenus: false },
      { slug: JEUNES, retenus: true },
      { slug: FEMININE, retenus: true },
    ]) {
      const { effectif } = await (await request.get(`/api/v1/selections/${slug}?langue=fr`)).json();
      expect(effectif.length).toBeGreaterThan(0);
      for (const membre of effectif as { joueur: string | null }[]) {
        expect(membre.joueur === null, slug).toBe(retenus);
      }

      await page.goto(`${prefixe}${adresse(slug)}`);
      await expect(joueurs(page)).toHaveCount(effectif.length);
      const liens = page.locator('.p-selection__effectif a');
      const attendus = retenus
        ? []
        : (effectif as { joueur: string }[]).map(({ joueur }) => `${prefixe}/joueurs/${joueur}`);
      expect(await liens.evaluateAll((tous) => tous.map((a) => a.getAttribute('href')))).toEqual(attendus);
      for (const href of attendus) {
        expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
      }
      // Chaque lien ouvert garde sa zone tactile de 44 × 44 px, sans débordement
      await page.evaluate(() => document.fonts.ready);
      expect(await zonesTropPetites(await liens.all()), slug).toEqual([]);
      expect(await debordement(page)).toBe(0);
    }
  });
}

for (const { prefixe, langue } of [
  { prefixe: '', langue: 'fr' },
  { prefixe: '/en', langue: 'en' },
]) {
  test(`effectif affichable : les noms de l’API sous les pseudos (${langue})`, async ({ page, request }) => {
    const { effectif } = (await (await request.get(`/api/v1/selections/${COMPLETE}?langue=${langue}`)).json()) as {
      effectif: { pseudo: string; nom: string | null }[];
    };
    const noms = effectif.flatMap(({ nom }) => (nom === null ? [] : [nom]));
    expect(noms.length).toBeGreaterThan(0);

    await page.goto(`${prefixe}${adresse()}`);

    expect(await nomsAffiches(page).allTextContents()).toEqual(noms);
    expect(await page.locator('.p-selection__profil').allTextContents()).toEqual(effectif.map(({ pseudo }) => pseudo));
    for (const ligne of await joueurs(page)
      .filter({ has: nomsAffiches(page) })
      .all()) {
      const [pseudo, nom] = [ligne.locator('.p-selection__pseudo'), ligne.locator('.p-selection__nom-joueur')];
      expect((await boite(nom)).y).toBeGreaterThan((await boite(pseudo)).y);
      expect(await taille(nom)).toBeLessThan(await taille(pseudo));
    }
  });

  test(`un joueur retenu : aucun nom, HTML brut compris (${langue})`, async ({ page, request }) => {
    const noms: string[] = [];
    for (const slug of RETENUES) {
      const { nom } = await (await request.get(`/api/v1/joueurs/${slug}?langue=${langue}`)).json();
      // Sans nom publié sur leur profil, le contrôle qui suit ne prouverait rien
      expect(nom, slug).toEqual(expect.stringContaining(' '));
      noms.push(nom as string, (nom as string).split(' ').at(-1)!);
    }
    const { effectif } = await (await request.get(`/api/v1/selections/${FEMININE}?langue=${langue}`)).json();
    expect(effectif.map(({ nom }: { nom: string | null }) => nom)).toEqual([null, null, null]);

    const html = await (await request.get(`${prefixe}${adresse(FEMININE)}`)).text();
    for (const interdit of [...noms, 'nom-joueur']) expect(html).not.toContain(interdit);

    await page.goto(`${prefixe}${adresse(FEMININE)}`);
    await expect(joueurs(page)).toHaveCount(effectif.length);
    await expect(nomsAffiches(page)).toHaveCount(0);
    await page.screenshot({
      path: `resultats/captures/selection-sans-nom-${langue}-${test.info().project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });
  });

  test(`la sélection Jeunes : aucun nom (${langue})`, async ({ page, request }) => {
    const { effectif } = await (await request.get(`/api/v1/selections/${JEUNES}?langue=${langue}`)).json();
    expect(effectif.map(({ nom }: { nom: string | null }) => nom)).toEqual([null, null, null]);

    expect(await (await request.get(`${prefixe}${adresse(JEUNES)}`)).text()).not.toContain('nom-joueur');

    await page.goto(`${prefixe}${adresse(JEUNES)}`);
    await expect(joueurs(page)).toHaveCount(effectif.length);
    await expect(nomsAffiches(page)).toHaveCount(0);
  });
}

test('le nom suit le pseudo de près, sous un lien qui garde sa zone tactile', async ({ page }) => {
  await page.goto(adresse());
  await page.evaluate(() => document.fonts.ready);
  const lignes = await joueurs(page)
    .filter({ has: nomsAffiches(page) })
    .all();
  expect(lignes.length).toBeGreaterThan(0);

  for (const ligne of lignes) {
    // Du bas du texte du lien, et non de sa zone de 44 px, au haut du nom
    const ecart = await ligne.evaluate((element) => {
      const texte = document.createRange();
      texte.selectNodeContents(element.querySelector('.p-selection__profil')!);
      const nom = element.querySelector('.p-selection__nom-joueur')!;
      return nom.getBoundingClientRect().top - texte.getBoundingClientRect().bottom;
    });
    expect(ecart).toBeLessThanOrEqual(4);
  }
});

test('les pseudos restent alignés d’une carte à l’autre, avec ou sans nom', async ({ page }) => {
  // Sous 1024 px, les cartes passent sur plusieurs rangées
  test.skip(page.viewportSize()!.width < 1024, 'une seule rangée de cartes à partir de 1024 px');
  await page.goto(adresse());
  await page.evaluate(() => document.fonts.ready);
  const avecNom = joueurs(page).filter({ has: nomsAffiches(page) });
  const sansNom = joueurs(page).filter({ hasNot: nomsAffiches(page) });
  // Sans les deux sortes de lignes, l'alignement ne prouverait rien
  expect(await avecNom.count()).toBeGreaterThan(0);
  expect(await sansNom.count()).toBeGreaterThan(0);
  expect((await ordonnees(joueurs(page))).size).toBe(1);
  const profils = page.locator('.p-selection__profil');
  await expect(profils).toHaveCount(await joueurs(page).count());

  // Le bas du texte de chaque lien, et non celui de sa zone de 44 px
  const bas = await profils.evaluateAll((liens) =>
    liens.map((lien) => {
      const texte = document.createRange();
      texte.selectNodeContents(lien);
      return texte.getBoundingClientRect().bottom;
    }),
  );

  expect(Math.max(...bas) - Math.min(...bas), bas.join(' / ')).toBeLessThanOrEqual(1);
});

test('sous 768 px, le haut de l’avatar est en face du haut du pseudo, avec ou sans nom', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'des cartes à partir de 768 px');
  await page.goto(adresse());
  await page.evaluate(() => document.fonts.ready);
  const liees = joueurs(page).filter({ has: page.locator('.p-selection__profil') });
  // Les deux sortes de lignes avec lien
  expect(await liees.filter({ has: nomsAffiches(page) }).count()).toBeGreaterThan(0);
  expect(await liees.filter({ hasNot: nomsAffiches(page) }).count()).toBeGreaterThan(0);

  const ecarts = await liees.evaluateAll((lignes) =>
    lignes.map((ligne) => {
      const texte = document.createRange();
      texte.selectNodeContents(ligne.querySelector('.p-selection__profil')!);
      const avatar = ligne.querySelector('.p-selection__avatar')!;
      return Math.abs(avatar.getBoundingClientRect().top - texte.getBoundingClientRect().top);
    }),
  );

  expect(Math.max(...ecarts), ecarts.join(' / ')).toBeLessThanOrEqual(4);
});

test('l’avatar reste centré sur une ligne sans lien, et à sa place dans les cartes', async ({ page }) => {
  const cartes = page.viewportSize()!.width >= 768;
  await page.goto(adresse(cartes ? COMPLETE : JEUNES));
  const [ligne, avatar] = [joueurs(page).first(), page.locator('.p-selection__avatar').first()];
  const [cadre, rond] = [await boite(ligne), await boite(avatar)];

  if (cartes) {
    // En haut de la carte, sous son seul espacement
    expect(rond.y - cadre.y).toBeLessThanOrEqual(18);
  } else {
    // Au filet bas près
    expect(Math.abs(rond.y + rond.height / 2 - (cadre.y + cadre.height / 2))).toBeLessThanOrEqual(1);
  }
});

test('un nom de joueur très long reste dans sa carte', async ({ page }, info) => {
  await page.goto(adresse());
  const premier = nomsAffiches(page).first();
  const dernier = nomsAffiches(page).last();
  const long = 'Marie Ahouéfa Bernadette Houénoukpo Akplogan Dossou Gbènoukpo';
  const sansEspace = 'NomSansEspace'.repeat(8);
  await attendreHydratation(premier);

  await premier.evaluate((e, nom) => (e.textContent = nom), long);
  await dernier.evaluate((e, nom) => (e.textContent = nom), sansEspace);

  expect(await debordement(page)).toBe(0);
  for (const nom of [premier, dernier]) {
    const [texte, carte] = [await boite(nom), await boite(nom.locator('xpath=ancestor::li'))];
    expect(texte.x).toBeGreaterThanOrEqual(carte.x);
    expect(texte.x + texte.width).toBeLessThanOrEqual(carte.x + carte.width);
    expect(texte.y + texte.height).toBeLessThanOrEqual(carte.y + carte.height);
  }
  expect(await motsCoupes(premier)).toBe(0);
  expect(await premier.textContent()).toBe(long);
  expect(await dernier.textContent()).toBe(sansEspace);
  await page.screenshot({
    path: `resultats/captures/selection-nom-long-${info.project.name}.png`,
    fullPage: true,
    style: 'nextjs-portal { display: none }',
  });
});

test('mise en page selon la largeur', async ({ page }) => {
  await page.goto(adresse());
  const largeur = page.viewportSize()!.width;
  const fil = page.locator('.p-selection > .c-breadcrumb');
  const photo = await boite(page.locator('.p-selection__photo img'));
  const colonnes = page.locator('.p-selection__colonnes > section');

  await expect(colonnes).toHaveCount(3);
  expect(photo.width).toBeCloseTo(Math.min(largeur, 1440), 0);
  expect(photo.width / photo.height).toBeCloseTo(largeur < 768 ? 2 : 36 / 7, 1);
  if (largeur < 768) {
    await expect(fil).toBeHidden();
    await expect(page.locator('.p-selection__pays')).toBeHidden();
    expect((await boite(declencheur(page))).width).toBeCloseTo(largeur - 40, 0);
    expect((await ordonnees(joueurs(page))).size).toBe(5);
  } else {
    await expect(fil).toBeVisible();
    await expect(page.locator('.p-selection__pays')).toBeVisible();
    const [titre, bouton] = [await boite(page.locator('h1')), await boite(declencheur(page))];
    expect(bouton.x).toBeGreaterThan(titre.x + titre.width);
  }
  if (largeur >= 1024) {
    expect((await ordonnees(colonnes)).size).toBe(1);
    expect((await ordonnees(joueurs(page))).size).toBe(1);
  } else {
    expect((await ordonnees(colonnes)).size).toBe(3);
  }
});

test('un nom long se coupe entre les mots, sans débordement', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(adresse());
  const cibles = ['.p-selection__pseudo', '.p-selection__nom', '.p-selection__titre', '.p-selection__info'];
  const nomLong = 'Représentation nationale interdépartementale extraordinairement nombreuse';
  const sansEspace = 'PseudoSansEspace'.repeat(5);
  const dernierPseudo = page.locator('.p-selection__pseudo').last();
  // Un texte changé avant l'hydratation diffère de celui du serveur : React remplacerait toute la page, nom long compris
  await attendreHydratation(dernierPseudo);

  for (const selecteur of cibles) {
    const cible = page.locator(selecteur).first();
    await cible.evaluate((element, nom) => (element.textContent = nom), nomLong);
    const coupes = await motsCoupes(cible);
    expect(coupes, selecteur).toBe(0);
  }
  await dernierPseudo.evaluate((e, pseudo) => (e.textContent = pseudo), sansEspace);
  expect(await debordement(page)).toBe(0);
  // Les mesures ont bien porté sur les textes longs
  for (const selecteur of cibles) expect(await page.locator(selecteur).first().textContent()).toBe(nomLong);
  expect(await dernierPseudo.textContent()).toBe(sansEspace);
});

test('« Partager » ouvre le panneau, le QR mène au lien court, Échap rend le focus', async ({ page }) => {
  await page.goto(adresse());
  await attendreHydratation(declencheur(page));
  expect(await zonesTropPetites([declencheur(page)])).toEqual([]);

  await declencheur(page).click();

  const panneau = page.getByRole('dialog', { name: 'Partager la sélection' });
  await expect(panneau).toBeVisible();
  await expect(panneau.locator('.c-qr')).toHaveAttribute('aria-label', /\/s\/tk8$/);
  await expect(panneau.getByRole('textbox', { name: 'Lien à partager' })).toHaveValue(/\/s\/tk8$/);
  await page.keyboard.press('Escape');
  await expect(panneau).toBeHidden();
  await expect(declencheur(page)).toBeFocused();
});

test('le lien court mène à la fiche', async ({ page }) => {
  await page.goto('/s/tk8');

  await expect(page).toHaveURL(adresse());
  await expect(page.locator('h1')).toHaveText('Tekken 8 — Open');
});

test('la sélection Jeunes : pseudos et statut seuls', async ({ page }) => {
  await page.goto(adresse(JEUNES));
  const effectif = page.locator('.p-selection__effectif');

  await expect(joueurs(page)).toHaveCount(3);
  for (const ligne of await joueurs(page).all()) {
    expect((await morceaux(ligne))[1]).toBe('Titulaire');
    expect(await morceaux(ligne)).toHaveLength(2);
  }
  await expect(effectif.locator('img')).toHaveCount(0);
  expect(await effectif.textContent()).not.toMatch(/capitaine|sélection|national/i);
  await expect(page.locator('main img')).toHaveCount(0);
  expect(await page.locator('main').textContent()).not.toMatch(RETENU);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/partage\/defaut\.jpg$/);
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', 'EA FC 27 — Jeunes');
  await verifierAccessibilite(page);
  expect(await debordement(page)).toBe(0);
});

test('équipe avec une mineure : sa ligne n’a que pseudo et statut, et rien ne l’explique', async ({ page }) => {
  await page.goto(adresse(FEMININE));

  expect(await morceaux(joueur(page, 'Lys'))).toEqual(['Lys', 'Titulaire']);
  await expect(joueur(page, 'Lys').locator('img')).toHaveCount(0);
  await expect(page.locator('.p-selection__photo')).toHaveCount(0);
  expect(await page.locator('main').textContent()).not.toMatch(RETENU);

  await page.goto(`/en${adresse(FEMININE)}`);
  await expect(page.getByText('Available in French only')).toHaveCount(1);
  await expect(page.locator('.p-selection__infos [lang="fr"]')).toHaveText('Tournoi féminin continental');
  expect(await page.locator('main').textContent()).not.toMatch(RETENU);
});

// Les deux fiches où la démonstration retient une photo d'équipe ; Dossou_FC a aussi un portrait et un résultat
const AVEC_MINEURS = [
  {
    slug: JEUNES,
    titres: { fr: 'EA FC 27 — Jeunes', en: 'EA FC 27 — Youth' },
    pseudos: /Dossou_FC|Mini_Striker|Kiki229/,
  },
  {
    slug: FEMININE,
    titres: { fr: 'Clash Royale — Féminin', en: 'Clash Royale — Women' },
    pseudos: /Reine_CR|Ablawa|\bLys\b/,
  },
];

for (const { slug, titres, pseudos } of AVEC_MINEURS) {
  for (const { prefixe, langue } of [
    { prefixe: '', langue: 'fr' as const },
    { prefixe: '/en', langue: 'en' as const },
  ]) {
    test(`mineurs, ${slug} en ${langue} : ni photo, ni pseudo dans les aperçus, ni explication`, async ({ page }) => {
      await page.goto(`${prefixe}${adresse(slug)}`);
      // La page reprise par le client, pas seulement le rendu du serveur
      await attendreHydratation(declencheur(page));
      const contenu = (selecteur: string) => page.locator(selecteur).getAttribute('content');
      const main = page.locator('main');

      await expect(page.locator('h1')).toHaveText(titres[langue]);
      await expect(joueurs(page)).toHaveCount(3);
      expect(await contenu('meta[property="og:image"]')).toMatch(/\/partage\/defaut\.jpg$/);
      expect(await contenu('meta[name="twitter:image"]')).toMatch(/\/partage\/defaut\.jpg$/);
      expect(await contenu('meta[property="og:image:alt"]')).toBe(titres[langue]);
      for (const balise of ['name="description"', 'property="og:description"']) {
        expect(await contenu(`meta[${balise}]`), balise).toContain(titres[langue]);
      }
      // Toutes les balises et le titre du document, pas seulement les descriptions
      const apercus = await page
        .locator('meta[content]')
        .evaluateAll((balises) => balises.map((b) => b.getAttribute('content')).join('\n'));
      expect(`${await page.title()}\n${apercus}`).not.toMatch(pseudos);
      expect(apercus).not.toMatch(RETENU);
      await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(0);

      await expect(page.locator('.p-selection__photo')).toHaveCount(0);
      // Aucun portrait n'est publiable sur ces deux fiches : la seule image possible serait retenue
      await expect(main.locator('img, picture')).toHaveCount(0);
      const libelles = await main
        .locator('[alt], [aria-label], [title]')
        .evaluateAll((elements) =>
          elements.flatMap((e) => ['alt', 'aria-label', 'title'].map((nom) => e.getAttribute(nom) ?? '')).join('\n'),
        );
      expect(libelles).not.toMatch(/photo/i);
      expect(`${await main.textContent()}\n${libelles}`).not.toMatch(RETENU);

      if (slug === JEUNES) {
        // Le résultat est bien publié, sans le nom de son joueur
        const palmares = page.locator('.c-palmares__ligne');
        await expect(palmares).toHaveCount(1);
        await expect(palmares).toContainText('EA FC');
        expect(await palmares.textContent()).not.toMatch(pseudos);
      }
    });
  }
}

test('sans photo d’équipe : aucun cadre en tête, aucun débordement', async ({ page }) => {
  await page.goto(adresse(SANS_PHOTO));

  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.p-selection__photo')).toHaveCount(0);
  expect(await debordement(page)).toBe(0);
});

for (const { cas, slug, statut } of ABSENTES) {
  test(`sélection ${cas} : ${statut}`, async ({ request }) => {
    expect((await request.get(adresse(slug))).status()).toBe(statut);
  });
}

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const { cas, slug, statut, titre } of ABSENTES) {
    test(`sélection ${cas} : titre et en-tête visibles`, async ({ page }) => {
      const reponse = await page.goto(adresse(slug));

      expect(reponse?.status()).toBe(statut);
      await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();
      await expect(page.getByRole('banner')).toBeVisible();
    });
  }

  test('la fiche se lit, et « Partager » mène à la page du QR', async ({ page }) => {
    await page.goto(adresse());

    await expect(page.locator('h1')).toHaveText('Tekken 8 — Open');
    await expect(joueurs(page)).toHaveCount(5);
    await expect(page.locator('.c-method-block')).toBeVisible();
    await declencheur(page).click();

    await expect(page).toHaveURL('/qr/s/tk8');
    await expect(page.locator('.c-qr')).toBeVisible();
  });
});

for (const agent of ['WhatsApp/2.23.20.0', 'facebookexternalhit/1.1', 'Twitterbot/1.0']) {
  test(`balises d’aperçu dans <head> pour ${agent}`, async ({ request }) => {
    const reponse = await request.get(adresse(), { headers: { 'User-Agent': agent } });
    const tete = (await reponse.text()).split('</head>')[0]!;
    const balise = (nom: string) => new RegExp(`<meta (?:property|name)="${nom}" content="([^"]*)"`).exec(tete)?.[1];

    expect(balise('og:title')).toContain('Tekken 8');
    expect(balise('og:description')).toContain('saison 2026–2027');
    expect(balise('og:description')).not.toMatch(/Zangbéto|Kpakpato|Ayaba|Mawuena|Sèna|Ahouansou/);
    expect(balise('og:image')).toMatch(/^https?:\/\//);
    expect(balise('twitter:card')).toBe('summary_large_image');
    expect(balise('article:published_time')).toBeUndefined();
  });
}
