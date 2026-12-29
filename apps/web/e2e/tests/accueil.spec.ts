// Accueil, avec les données de « make e2e-fixtures ». Aucun titre d'article n'est figé : ils sont lus par l'API.
import { type APIRequestContext, expect, type Locator, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';

type Image = { adresse: string; declinaisons: { adresse: string }[] } | null;
type Donnees = {
  carrousel: { titre: string }[];
  actualites: { titre: string; image: Image }[];
  tournois: { image: Image }[];
  partenaires: unknown[];
};

const PAGES = [
  {
    adresse: '/',
    langue: 'fr',
    nom: 'Fédération Béninoise des Sports Électroniques',
    capture: 'accueil',
    tout: 'Toutes les actualités',
    sections: [
      'Actualités',
      'Les chiffres clés',
      'Compétitions à venir',
      'Les jeux officiels',
      'Pourquoi nous rejoindre',
      'Trouver une communauté',
      'Associations affiliées',
      'Nos partenaires',
    ],
  },
  {
    adresse: '/en',
    langue: 'en',
    nom: 'Benin Esports Federation',
    capture: 'accueil-en',
    tout: 'All news',
    sections: [
      'News',
      'Key figures',
      'Upcoming competitions',
      'The official games',
      'Why join us',
      'Find a community',
      'Affiliated associations',
      'Our partners',
    ],
  },
];

const actualites = (page: Page) => page.locator('.p-accueil__actualites');
const titresDesSections = (page: Page) => page.locator('main h2:not(.c-hero-carousel h2)');
const textes = async (cibles: Locator) => (await cibles.allTextContents()).map((texte) => texte.trim());
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const boite = async (cible: Locator) => (await cible.boundingBox())!;

/** Fait passer toute la page à l'écran : images différées chargées et chiffres arrivés à leur valeur. */
async function parcourir(page: Page): Promise<void> {
  // Les observateurs des photos en attente ne sont posés qu'à l'hydratation : défiler avant laisserait des cartes dépassées
  await attendreHydratation(page.locator('.c-photo__attente').last());
  const { height } = page.viewportSize()!;
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += height / 2) {
    // Deux images de rendu : les observateurs d'entrée dans l'écran sont passés avant le saut suivant
    await page.evaluate(async (position) => {
      window.scrollTo(0, position);
      await new Promise((fin) => requestAnimationFrame(() => requestAnimationFrame(fin)));
    }, y);
  }
  // Les rangées à faire défiler en mobile : leurs cartes hors de l'écran n'y entrent que de côté
  for (const rangee of await page.locator('.p-accueil__rail').all()) {
    await rangee.scrollIntoViewIfNeeded();
    await rangee.evaluate(async (element) => {
      for (let x = 0; x < element.scrollWidth; x += element.clientWidth / 2) {
        element.scrollLeft = x;
        await new Promise((fin) => requestAnimationFrame(() => requestAnimationFrame(fin)));
      }
      element.scrollLeft = 0;
    });
  }
  await expect(page.locator('.c-photo__attente')).toHaveCount(0);
  await page.waitForFunction(() =>
    Array.from(document.images).every((image) => image.loading !== 'lazy' || image.complete),
  );
  for (const tuile of await page.locator('.c-stat-tile').all()) {
    await tuile.scrollIntoViewIfNeeded();
    const finale = (await tuile.locator('.u-sr-only').textContent())!;
    await expect(tuile.locator('[aria-hidden="true"]')).toHaveText(finale);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

for (const { adresse, langue, nom, capture, tout, sections } of PAGES) {
  test.describe(adresse, () => {
    test('les sections s’affichent dans l’ordre', async ({ page }) => {
      const reponse = await page.goto(adresse);

      expect(reponse?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', langue);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(nom);
      expect(await textes(titresDesSections(page))).toEqual(sections);
      const hauts = await titresDesSections(page).evaluateAll((titres) =>
        titres.map((titre) => titre.getBoundingClientRect().top),
      );
      expect(hauts).toEqual([...hauts].sort((a, b) => a - b));
    });

    test('ni débordement ni contenu au-delà de 1440 px', async ({ page }, info) => {
      await page.goto(adresse);
      await parcourir(page);

      expect(await debordement(page)).toBe(0);
      const largeurs = await page
        .locator('main .l-container')
        .evaluateAll((blocs) => blocs.map((bloc) => bloc.getBoundingClientRect().width));
      expect(largeurs.length).toBeGreaterThan(7);
      expect(Math.max(...largeurs)).toBeLessThanOrEqual(1440);
      await page.screenshot({ path: `resultats/captures/${capture}-${info.project.name}.png`, fullPage: true });
    });

    test('WCAG 2.1 AA, en mouvement réduit', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(adresse);

      await verifierAccessibilite(page);
    });

    test('WCAG 2.1 AA, défilements en pause', async ({ page }) => {
      await page.goto(adresse);
      for (const zone of ['.c-hero-carousel', '.c-games-coverflow']) {
        const pause = page.locator(`${zone} .c-bouton-pause`);
        await attendreHydratation(pause);
        await pause.click();
      }

      await verifierAccessibilite(page);
    });

    test('les articles en vedette sont dans le carrousel, pas dans les actualités', async ({ page, request }) => {
      const donnees: Donnees = await (await request.get(`/api/v1/accueil?langue=${langue}`)).json();
      expect(donnees.carrousel).toHaveLength(5);
      expect(donnees.actualites).toHaveLength(6);

      await page.goto(adresse);

      const vedettes = donnees.carrousel.map((article) => article.titre);
      expect(await textes(page.locator('.c-hero-carousel h2'))).toEqual(vedettes);
      const cartes = await textes(actualites(page).locator('h3'));
      expect(cartes).toEqual(donnees.actualites.map((article) => article.titre));
      expect(cartes.filter((titre) => vedettes.includes(titre))).toEqual([]);
    });

    test('les articles mènent à leur fiche', async ({ page, request }) => {
      await page.goto(adresse);

      const liste = `${adresse === '/' ? '' : adresse}/actualites`;
      await expect(actualites(page).getByRole('link', { name: tout })).toHaveAttribute('href', liste);
      await expect(actualites(page).locator(`h3 a[href^="${liste}/"]`)).toHaveCount(6);
      const liens = await page
        .locator(`main a[href^="${liste}"]`)
        .evaluateAll((ancres) => ancres.map((ancre) => ancre.getAttribute('href')!));
      for (const lien of new Set(liens)) {
        expect((await request.get(lien, { maxRedirects: 0 })).status(), lien).toBe(200);
      }
    });
  });
}

for (const { adresse, langue } of PAGES) {
  const prefixe = adresse === '/' ? '' : adresse;

  test.describe(`${adresse} et la fédération`, () => {
    for (const { section, objet } of [
      { section: 'associations', objet: 'affiliation' },
      { section: 'partenaires', objet: 'partenariat' },
    ]) {
      test(`le bouton de la section ${section} préremplit l’objet du contact`, async ({ page }) => {
        await page.goto(adresse);
        const cible = `${prefixe}/contact?objet=${objet}`;
        // La section des associations porte aussi le lien vers son annuaire : le bouton se vise par son objet
        const lien = page.locator(`.p-accueil__${section} .p-accueil__action a[href*="?objet="]`);
        await expect(lien).toHaveAttribute('href', cible);

        await lien.click();

        await expect(page).toHaveURL(cible);
        await expect(page.locator('select[name="objet"]')).toHaveValue(objet);
      });
    }

    test('la section « Pourquoi nous rejoindre » mène à la présentation', async ({ page }) => {
      await page.goto(adresse);

      const lien = page.locator(`.p-accueil__rejoindre a[href="${prefixe}/federation"]`);
      await expect(lien).toHaveCount(1);
      // En mobile, la maquette ne montre que le bouton d’adhésion : « En savoir plus » paraît à partir de 1024 px
      await expect(lien).toBeVisible({ visible: page.viewportSize()!.width >= 1024 });
    });

    test('les quatorze partenaires sont tous là', async ({ page, request }) => {
      const donnees: Donnees = await (await request.get(`/api/v1/accueil?langue=${langue}`)).json();
      expect(donnees.partenaires).toHaveLength(14);

      await page.goto(adresse);

      await expect(page.locator('.p-accueil__partenaires .c-logo-row > li')).toHaveCount(14);
    });
  });
}

test('les joueurs et les teams des chiffres clés sont ceux de la base', async ({ page, request }) => {
  const donnees: { chiffres: { cle: string; valeur: number }[] } = await (await request.get('/api/v1/accueil')).json();
  const valeurs = Object.fromEntries(donnees.chiffres.map(({ cle, valeur }) => [cle, valeur]));
  // Ceux de la démonstration : les joueurs affichables et toutes les teams
  expect([valeurs.joueurs, valeurs.teams]).toEqual([115, 19]);

  await page.goto('/');

  // Les deux premières tuiles ; leur texte final est celui lu par les lecteurs d'écran
  const finales = page.locator('.c-stat-tile .u-sr-only');
  await expect(finales.nth(0)).toHaveText('115');
  await expect(finales.nth(1)).toHaveText('19');
});

test('chaque carte de communauté dit ses jeux et sa ville', async ({ page, request }) => {
  for (const { adresse, langue } of PAGES) {
    const donnees: { communautes: { jeux: string[]; ville: string | null }[] } = await (
      await request.get(`/api/v1/accueil?langue=${langue}`)
    ).json();
    const multijeux = langue === 'fr' ? 'Multi-jeux' : 'Multi-game';
    const nationale = langue === 'fr' ? 'Nationale' : 'National';
    // Ceux de la démonstration : les deux plus grandes sont nationales, et l'une des quatre a trois jeux
    expect(donnees.communautes.map(({ ville }) => ville === null)).toEqual([true, true, false, false]);
    expect(donnees.communautes.some(({ jeux }) => jeux.length >= 3)).toBe(true);
    const lignes = donnees.communautes.map(({ jeux, ville }) =>
      [jeux.length >= 3 ? multijeux : jeux.join(' · '), ville ?? nationale].join(' · '),
    );

    await page.goto(adresse);

    await expect(page.locator('.p-accueil__communautes .c-community-card__lieu')).toHaveText(lignes);
    expect(await debordement(page)).toBe(0);
  }
});

test('une carte de communauté garde entier un sigle de six lettres larges', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const pastilles = page.locator('.p-accueil__communautes .c-community-card__sigle');
  const mesurer = (pastille: Locator) =>
    pastille.evaluate((element) => {
      const plage = document.createRange();
      plage.selectNodeContents(element);
      const { width, height } = element.getBoundingClientRect();
      return {
        largeur: width,
        hauteur: height,
        // L'intérieur de la bordure
        place: element.clientWidth,
        texte: plage.getBoundingClientRect().width,
        lignes: new Set(Array.from(plage.getClientRects()).map(({ top }) => Math.round(top))).size,
      };
    });
  // Un sigle courant garde la pastille ronde
  const courant = await mesurer(pastilles.first());
  expect(courant.largeur, JSON.stringify(courant)).toBe(courant.hauteur);

  // La démonstration n'a pas de sigle aussi large : il est posé sur une carte de la page
  await pastilles.first().evaluate((element) => (element.textContent = 'MMMMMM'));

  const long = await mesurer(pastilles.first());
  expect(long.lignes, JSON.stringify(long)).toBe(1);
  expect(long.texte, JSON.stringify(long)).toBeLessThanOrEqual(long.place);
  expect(long.hauteur).toBe(courant.hauteur);
});

test('le chiffre des tournois est celui des tournois en cours et terminés', async ({ page, request }) => {
  const total = async (statut: string) =>
    ((await (await request.get(`/api/v1/tournois?statut=${statut}`)).json()) as { total: number }).total;
  const organises = (await total('en-cours')) + (await total('termine'));
  // Jamais la valeur saisie à la main avant ce calcul
  expect(organises).toBeGreaterThan(0);
  expect(organises).not.toBe(142);

  for (const { adresse, langue } of PAGES) {
    const donnees: { chiffres: { cle: string; valeur: number }[] } = await (
      await request.get(`/api/v1/accueil?langue=${langue}`)
    ).json();
    expect(donnees.chiffres.find(({ cle }) => cle === 'tournois')!.valeur).toBe(organises);

    await page.goto(adresse);

    const libelle = langue === 'fr' ? 'tournois organisés' : 'tournaments held';
    const tuile = page.locator('.c-stat-tile', { hasText: libelle });
    await expect(tuile.locator('.u-sr-only')).toHaveText(String(organises));
  }
});

test('le chiffre des lieux est celui des lieux publiés', async ({ page, request }) => {
  for (const { adresse, langue } of PAGES) {
    const donnees: { chiffres: { cle: string; valeur: number }[] } = await (
      await request.get(`/api/v1/accueil?langue=${langue}`)
    ).json();
    const lieux = donnees.chiffres.find(({ cle }) => cle === 'lieux')!.valeur;
    // Ceux de la démonstration : les 13 lieux publiés, jamais une valeur saisie
    expect(lieux).toBe(13);

    await page.goto(adresse);

    const tuile = page.locator('.c-stat-tile', { hasText: langue === 'fr' ? 'lieux référencés' : 'listed venues' });
    await expect(tuile.locator('.u-sr-only')).toHaveText(String(lieux));
  }
});

test('mise en page : colonnes, lien de section et chiffres entiers', async ({ page }) => {
  await page.goto('/');
  const largeur = page.viewportSize()!.width;
  const cartes = actualites(page).locator('.c-news-card');

  const colonnes = await cartes.evaluateAll((toutes) => toutes.map((carte) => carte.getBoundingClientRect().x));
  expect(new Set(colonnes.map(Math.round)).size).toBe(largeur < 768 ? 1 : largeur < 1024 ? 2 : 3);

  const lien = await boite(actualites(page).locator('.p-accueil__tout'));
  const titre = await boite(actualites(page).locator('h2'));
  const premiere = await boite(cartes.first());
  const derniere = await boite(cartes.last());
  expect(lien.height).toBeGreaterThanOrEqual(44);
  if (largeur < 768) {
    expect(lien.y).toBeGreaterThanOrEqual(derniere.y + derniere.height);
  } else {
    expect(lien.x).toBeGreaterThan(titre.x + titre.width);
    expect(lien.y + lien.height).toBeLessThanOrEqual(premiere.y);
  }

  const lignes = await page
    .locator('.c-stat-tile__valeur [aria-hidden="true"]')
    .evaluateAll((valeurs) => valeurs.map((valeur) => valeur.getClientRects().length));
  expect(lignes).toEqual([1, 1, 1, 1, 1]);
});

// Cinq tuiles de front à partir de 1280 px : c'est là, et juste avant, que les grands nombres sont le plus à l'étroit
for (const { largeur, rangees } of [
  { largeur: 1279, rangees: [3, 2] },
  { largeur: 1280, rangees: [5] },
]) {
  for (const { adresse } of PAGES) {
    test(`${adresse} à ${largeur} px, chaque chiffre clé tient sur une ligne`, async ({ page }, info) => {
      test.skip(info.project.name !== '1440', 'Le test fixe lui-même sa largeur : une seule exécution');
      await page.setViewportSize({ width: largeur, height: 800 });
      // En mouvement réduit, la valeur finale est affichée d'emblée
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(adresse);
      await page.evaluate(() => document.fonts.ready);
      const tuiles = page.locator('.c-stat-tile');
      await expect(tuiles).toHaveCount(5);

      const mesures = await tuiles.evaluateAll((toutes) =>
        toutes.map((tuile) => {
          const valeur = tuile.querySelector('[aria-hidden="true"]')!;
          return {
            haut: Math.round(tuile.getBoundingClientRect().top),
            texte: valeur.textContent,
            finale: tuile.querySelector('.u-sr-only')!.textContent,
            lignes: valeur.getClientRects().length,
          };
        }),
      );

      expect(mesures.map(({ texte }) => texte)).toEqual(mesures.map(({ finale }) => finale));
      expect(mesures.filter(({ lignes }) => lignes !== 1)).toEqual([]);
      const hauts = mesures.map(({ haut }) => haut);
      expect([...new Set(hauts)].map((haut) => hauts.filter((autre) => autre === haut).length)).toEqual(rangees);
    });
  }
}

test('les rangées défilent en mobile, au clavier', async ({ page }, info) => {
  test.skip(info.project.name !== '375', 'Les cartes passent en grille dès 768 px');
  await page.goto('/');

  for (const nom of ['Compétitions à venir', 'Trouver une communauté']) {
    const rangee = page.getByRole('region', { name: nom });
    expect(await rangee.evaluate((e) => e.scrollWidth - e.clientWidth), nom).toBeGreaterThan(0);
    await rangee.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => rangee.evaluate((e) => e.scrollLeft), { message: nom }).toBeGreaterThan(0);
  }
});

/** Ancêtres, hors « body », qui rogneraient un anneau posé à 4 px autour de l'élément. */
const rognures = (cible: Locator) =>
  cible.evaluate((element) => {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    const fautifs: string[] = [];
    for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
      if (getComputedStyle(parent).overflow === 'visible') continue;
      const p = parent.getBoundingClientRect();
      if (left - 4 < p.left || top - 4 < p.top || right + 4 > p.right || bottom + 4 > p.bottom) {
        fautifs.push(parent.className);
      }
    }
    return fautifs;
  });

test('l’anneau de focus des cartes d’actualité est entier', async ({ page }) => {
  await page.goto('/');
  const cartes = actualites(page).locator('.c-news-card');
  await expect(cartes).toHaveCount(6);

  for (const carte of await cartes.all()) {
    expect(await rognures(carte)).toEqual([]);
  }
});

test('le code de chaque jeu de côté tient sur une ligne, dans son panneau', async ({ page }) => {
  await page.goto('/');
  const codes = page.locator('.c-games-coverflow__panneau:not(.is-actif) .c-games-coverflow__code');
  await expect(page.locator('.c-games-coverflow.is-perspective')).toBeVisible();
  await expect(codes).toHaveCount(5);
  // Sans code long parmi eux, les mesures qui suivent ne verraient pas un code coupé
  const longs = (await codes.allTextContents()).filter((code) => code.replace(/\P{L}/gu, '').length >= 4);
  expect(longs, 'aucun panneau latéral n’a un code d’au moins quatre lettres').not.toEqual([]);
  // En passant en perspective, les panneaux rétrécissent peu à peu : on mesure à leur largeur finale
  await expect
    .poll(() =>
      codes.evaluateAll((tous) =>
        tous.every((code) => {
          const panneau = code.parentElement!;
          return panneau.offsetWidth === parseFloat(getComputedStyle(panneau).getPropertyValue('--cote'));
        }),
      ),
    )
    .toBe(true);

  const coupes = await codes.evaluateAll((tous) =>
    tous.flatMap((code) => {
      const texte = document.createRange();
      texte.selectNodeContents(code);
      // Mesures de mise en page, que la perspective ne déforme pas
      const deborde = (code as HTMLElement).offsetLeft + code.scrollWidth > code.parentElement!.clientWidth;
      return texte.getClientRects().length > 1 || deborde ? [code.textContent] : [];
    }),
  );
  expect(coupes).toEqual([]);
});

/** Rangs des cartes d'une section qui ont une photo, d'après l'API : un article de démonstration n'en a pas. */
async function cartesAvecPhoto(
  request: APIRequestContext,
  langue: string,
  section: 'actualites' | 'tournois',
): Promise<number[]> {
  const donnees: Donnees = await (await request.get(`/api/v1/accueil?langue=${langue}`)).json();
  const rangs = donnees[section].flatMap(({ image }, rang) => (image ? [rang] : []));
  expect(rangs.length, section).toBeGreaterThan(1);
  return rangs;
}

const langueDe = (adresse: string) => PAGES.find((page) => page.adresse === adresse)!.langue;

// Plus grande avance que Chromium prenne pour une image « loading="lazy" », en réseau lent
const AVANCE_MAXIMALE = 2500;

for (const densite of [1, 2, 3]) {
  test.describe(`densité ${densite}`, () => {
    test.use({ deviceScaleFactor: densite });

    for (const { adresse: ouverte } of PAGES) {
      test(`${ouverte} : à l’ouverture en 375 px, seule la première photo du carrousel, en 120 Ko`, async ({
        page,
        request,
      }, info) => {
        test.skip(info.project.name !== '375', 'Budget fixé à 375 px');
        const images: Promise<{ adresse: string; statut: number; poids: number }>[] = [];
        const sansReponse: string[] = [];
        const erreurs: string[] = [];
        // Un écart d'hydratation s'écrit en erreur de console
        page.on('console', (message) => message.type() === 'error' && erreurs.push(message.text()));
        page.on('pageerror', (erreur) => erreurs.push(erreur.message));
        page.on('requestfinished', (requete) => {
          if (requete.resourceType() !== 'image') return;
          images.push(
            Promise.all([requete.response(), requete.sizes()]).then(([reponse, tailles]) => ({
              adresse: requete.url(),
              statut: reponse!.status(),
              poids: tailles.responseBodySize,
            })),
          );
        });
        page.on('requestfailed', (requete) => {
          if (requete.resourceType() === 'image') sansReponse.push(`${requete.url()} ${requete.failure()?.errorText}`);
        });

        await page.goto(ouverte, { waitUntil: 'networkidle' });
        await attendreHydratation(actualites(page).locator('.c-news-card').last());

        const demandees = await Promise.all(images);
        // Une image absente ou refusée pèse moins que la vraie : sans ceci, le budget resterait tenu sur une page cassée
        expect(sansReponse).toEqual([]);
        expect(demandees.filter(({ statut }) => statut >= 400)).toEqual([]);
        // Le budget ne compte pas les SVG
        const recues = demandees.filter(({ adresse }) => !new URL(adresse).pathname.endsWith('.svg'));
        const total = recues.reduce((somme, { poids }) => somme + poids, 0);
        info.annotations.push({ type: 'images', description: JSON.stringify(recues) });
        console.log(`images à l'ouverture, ${ouverte}, densité ${densite} : ${total} octets ${JSON.stringify(recues)}`);
        expect(total).toBeLessThanOrEqual(120_000);
        const premiere = page.locator('.c-hero-carousel img:not([loading="lazy"])');
        const adressePremiere = await premiere.evaluate((image: HTMLImageElement) => image.currentSrc);
        expect(recues.map(({ adresse }) => adresse)).toEqual([adressePremiere]);
        // Les fichiers de démonstration servent à plusieurs sections : une adresse déjà reçue ne prouve pas qu'une autre
        // ne l'a pas demandée. Les cartes à photo ne doivent donc avoir aucune balise « img »
        for (const section of ['actualites', 'tournois'] as const) {
          await cartesAvecPhoto(request, langueDe(ouverte), section);
          await expect(page.locator(`.p-accueil__${section} img`), section).toHaveCount(0);
        }
        // Et toute autre image, comme les communautés, est hors de portée de l'avance du navigateur
        const proches = await page.evaluate((avance) => {
          const horsCarrousel = Array.from(document.images).filter((image) => !image.closest('.c-hero-carousel'));
          return [...horsCarrousel, document.querySelector('.p-accueil__communautes')!]
            .map((element) => ({ element: element.outerHTML.slice(0, 80), haut: element.getBoundingClientRect().top }))
            .filter(({ haut }) => haut <= innerHeight + avance);
        }, AVANCE_MAXIMALE);
        expect(proches).toEqual([]);
        const prioritaires = page.locator('img:not([loading="lazy"])');
        await expect(prioritaires).toHaveCount(1);
        const photo = page.locator('.c-hero-carousel img:not([loading="lazy"])');
        await expect(photo).toHaveCount(1);
        // Reçue ne suffit pas : la photo doit se décoder
        await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
        expect(erreurs).toEqual([]);
      });
    }
  });
}

const decodee = (photo: Locator) =>
  expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

for (const mouvement of ['no-preference', 'reduce'] as const) {
  test(`la photo d’un tournoi arrive avec sa carte, de côté aussi (${mouvement})`, async ({ page, request }, info) => {
    test.skip(info.project.name !== '375', 'La rangée des tournois ne défile qu’en mobile');
    await page.emulateMedia({ reducedMotion: mouvement });
    const demandees: string[] = [];
    const erreurs: string[] = [];
    page.on('console', (message) => message.type() === 'error' && erreurs.push(message.text()));
    page.on('pageerror', (erreur) => erreurs.push(erreur.message));
    page.on('request', (requete) => {
      if (requete.resourceType() === 'image') demandees.push(requete.url());
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    const rangee = page.getByRole('region', { name: 'Compétitions à venir' });
    const medias = rangee.locator('.c-card__media');
    await attendreHydratation(medias.last());
    await expect(medias.locator('img')).toHaveCount(0);
    const rangs = await cartesAvecPhoto(request, 'fr', 'tournois');
    const premier = medias.nth(rangs[0]!);
    const dernier = medias.nth(rangs.at(-1)!);
    const avant = await boite(premier);
    await expect(premier.locator('.c-card__statut-photo')).toBeVisible();

    await premier.scrollIntoViewIfNeeded();

    const photo = premier.locator('img');
    await decodee(photo);
    expect(demandees).toContain(await photo.evaluate((image: HTMLImageElement) => image.currentSrc));
    const apres = await boite(premier);
    expect([apres.width, apres.height]).toEqual([avant.width, avant.height]);
    await expect(premier.locator('.c-card__statut-photo')).toBeVisible();
    expect(await photo.evaluate((image) => image.getAnimations().length)).toBe(0);
    await expect(dernier).not.toBeInViewport();
    await expect(dernier.locator('img')).toHaveCount(0);

    await rangee.focus();
    // Un appui par carte, l'aimantation faisant le pas : on appuie jusqu'à l'arrivée de la dernière photo
    await expect(async () => {
      await page.keyboard.press('ArrowRight');
      // Lecture sans attente : sinon le premier essai ne rendrait jamais la main à l'appui suivant
      expect(await dernier.locator('img').count()).toBe(1);
    }).toPass();

    await decodee(dernier.locator('img'));
    expect(erreurs).toEqual([]);
  });
}

for (const mouvement of ['no-preference', 'reduce'] as const) {
  test(`la photo d’une carte arrive avec elle à l’écran, sans décalage (${mouvement})`, async ({
    page,
    request,
  }, info) => {
    test.skip(info.project.name !== '375', 'Une carte par écran à 375 px : la dernière reste loin');
    await page.emulateMedia({ reducedMotion: mouvement });
    const demandees: string[] = [];
    page.on('request', (requete) => {
      if (requete.resourceType() === 'image') demandees.push(new URL(requete.url()).pathname);
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    const medias = actualites(page).locator('.c-news-card__media');
    await expect(medias).toHaveCount(6);
    await attendreHydratation(medias.last());
    await expect(medias.locator('img')).toHaveCount(0);
    const rangs = await cartesAvecPhoto(request, 'fr', 'actualites');
    const haute = medias.nth(rangs[0]!);
    const basse = medias.nth(rangs.at(-1)!);
    const avant = await boite(haute);

    await haute.scrollIntoViewIfNeeded();

    const photo = haute.locator('img');
    await decodee(photo);
    expect(demandees).toContain(await photo.evaluate((image: HTMLImageElement) => new URL(image.currentSrc).pathname));
    const apres = await boite(haute);
    expect([apres.width, apres.height]).toEqual([avant.width, avant.height]);
    await expect(basse).not.toBeInViewport();
    await expect(basse.locator('img')).toHaveCount(0);
    expect(await photo.evaluate((image) => image.getAnimations().length)).toBe(0);
    // La règle générale de mouvement réduit ramène toute durée à 0,01 ms
    if (mouvement === 'reduce') await expect(photo).toHaveCSS('transition-duration', /^(0s|1e-05s)$/);
  });
}

test('charge la police Geist depuis le site', async ({ page }) => {
  const polices: string[] = [];
  page.on('response', (reponse) => {
    if (reponse.ok() && reponse.url().endsWith('.woff2')) polices.push(new URL(reponse.url()).pathname);
  });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  expect(polices.filter((chemin) => chemin.startsWith('/fonts/Geist-'))).not.toEqual([]);
  expect(await page.evaluate(() => document.fonts.check('16px Geist'))).toBe(true);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('tout le contenu est lisible', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('h1')).toHaveText('Fédération Béninoise des Sports Électroniques');
    await expect(page.locator('.c-hero-carousel h2').first()).toBeVisible();
    const cartes = actualites(page).locator('h3');
    await expect(cartes).toHaveCount(6);
    for (const carte of await cartes.all()) await expect(carte).toBeVisible();
    const tuiles = page.locator('.c-stat-tile');
    await expect(tuiles).toHaveCount(5);
    for (const tuile of await tuiles.all()) {
      const valeur = tuile.locator('.c-stat-tile__valeur [aria-hidden="true"]');
      await expect(valeur).toBeVisible();
      await expect(valeur).toHaveText((await tuile.locator('.u-sr-only').textContent())!);
      await expect(valeur).not.toHaveText('0');
    }
    await expect(page.getByRole('heading', { level: 2, name: 'Pourquoi nous rejoindre' })).toBeVisible();
  });

  for (const { adresse } of PAGES) {
    test(`${adresse} : les photos des cartes d’actualité et de tournoi sont là`, async ({ page, request }) => {
      await page.goto(adresse);

      for (const section of ['actualites', 'tournois'] as const) {
        const rangs = await cartesAvecPhoto(request, langueDe(adresse), section);
        const photos = page.locator(`.p-accueil__${section} article img`);
        await expect(photos, section).toHaveCount(rangs.length);
        for (const photo of await photos.all()) {
          await photo.scrollIntoViewIfNeeded();
          await expect(photo).toBeVisible();
          await decodee(photo);
        }
      }
    });
  }
});

const lireJeuxAccueil = async (request: APIRequestContext, langue: string): Promise<string[]> => {
  const donnees: { jeux: { slug: string }[] } = await (await request.get(`/api/v1/accueil?langue=${langue}`)).json();
  return donnees.jeux.map(({ slug }) => slug);
};

test('en perspective, seul le panneau actif porte un lien, qui mène à la page du jeu', async ({ page, request }) => {
  const [premier] = await lireJeuxAccueil(request, 'fr');
  await page.goto('/');
  const section = page.locator('.c-games-coverflow.is-perspective');
  await section.scrollIntoViewIfNeeded();
  const liens = section.locator('.c-games-coverflow__piste a');

  await expect(liens).toHaveCount(1);
  await expect(liens).toHaveAttribute('href', `/jeux/${premier}`);
  await attendreHydratation(liens);
  await liens.click();

  await expect(page).toHaveURL(`/jeux/${premier}`);
});

test.describe('sans JavaScript, les jeux', () => {
  test.use({ javaScriptEnabled: false });

  test('chaque panneau mène à la page de son jeu, en FR et en EN', async ({ page, request }) => {
    for (const [prefixe, langue] of [
      ['', 'fr'],
      ['/en', 'en'],
    ] as const) {
      const jeux = await lireJeuxAccueil(request, langue);
      await page.goto(prefixe || '/');
      const liens = page.locator('.c-games-coverflow__piste a');

      expect(await liens.evaluateAll((a) => a.map((lien) => lien.getAttribute('href')))).toEqual(
        jeux.map((slug) => `${prefixe}/jeux/${slug}`),
      );
    }
  });
});

for (const { prefixe, annuaireCommunautes, annuaireAssociations } of [
  { prefixe: '', annuaireCommunautes: 'Annuaire des communautés', annuaireAssociations: 'Toutes les associations' },
  { prefixe: '/en', annuaireCommunautes: 'Community directory', annuaireAssociations: 'All associations' },
]) {
  test(`les communautés et les associations de l’accueil mènent à leurs pages (${prefixe || '/'})`, async ({
    page,
    request,
  }) => {
    await page.goto(prefixe || '/');
    const cartes = page.locator('.p-accueil__communautes a.c-community-card__lien');
    const logos = page.locator('.p-accueil__associations a.c-logo-row__case');
    await expect(cartes).toHaveCount(4);
    await expect(logos).toHaveCount(6);

    for (const [liens, rubrique] of [
      [cartes, 'communautes'],
      [logos, 'associations'],
    ] as const) {
      for (const lien of await liens.all()) {
        const href = (await lien.getAttribute('href'))!;
        expect(href.startsWith(`${prefixe}/${rubrique}/`), href).toBe(true);
        expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
      }
    }

    for (const [cible, nom, adresse] of [
      ['.p-accueil__communautes .p-accueil__tout', annuaireCommunautes, `${prefixe}/communautes`],
      ['.p-accueil__associations .p-accueil__annuaire', annuaireAssociations, `${prefixe}/associations`],
    ]) {
      const tout = page.locator(cible!);
      await expect(tout).toHaveAccessibleName(nom!);
      await expect(tout).toHaveAttribute('href', adresse!);
      expect((await tout.boundingBox())!.height, nom).toBeGreaterThanOrEqual(44);
      expect((await request.get(adresse!, { maxRedirects: 0 })).status(), adresse).toBe(200);
    }
  });

  test(`le lien vers toutes les associations accompagne le bouton d’affiliation (${prefixe || '/'})`, async ({
    page,
  }) => {
    await page.goto(prefixe || '/');
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('.p-accueil__associations');
    // Un seul lien à toutes les largeurs : ni doublon à l'écoute, ni deux arrêts clavier
    await expect(page.locator(`main a[href="${prefixe}/associations"]`)).toHaveCount(1);
    const annuaire = section.locator('.p-accueil__action a').first();
    const affiliation = section.locator(`.p-accueil__action a[href="${prefixe}/contact?objet=affiliation"]`);
    await expect(annuaire).toHaveAccessibleName(annuaireAssociations);

    // Sans JavaScript, les jeux sont en rangée ; la perspective ajoute ses commandes au-dessus de cette section, qui
    // descend (#299). On attend cet état, puis on lit les quatre rectangles au même instant.
    await expect(page.locator('.c-games-coverflow')).toHaveClass(/is-perspective/);
    const reperes = [annuaire, affiliation, section.locator('.p-accueil__tete'), section.locator('.c-logo-row')];
    for (const repere of reperes) await expect(repere).toBeVisible();

    const [lien, bouton, titre, logos] = await page.evaluate(
      (elements) => elements.map((element) => element!.getBoundingClientRect().toJSON() as DOMRect),
      await Promise.all(reperes.map((repere) => repere.elementHandle())),
    );
    // Les deux boutons ne serrent pas le titre au point d'y couper un mot
    const coupes = await section.locator('h2').evaluate((h2) => {
      const texte = h2.firstChild!;
      return [...texte.textContent!.matchAll(/\S+/g)].flatMap((mot) => {
        const plage = document.createRange();
        plage.setStart(texte, mot.index);
        plage.setEnd(texte, mot.index + mot[0].length);
        return plage.getClientRects().length > 1 ? [mot[0]] : [];
      });
    });
    expect(coupes).toEqual([]);
    if (page.viewportSize()!.width >= 768) {
      // À droite du titre, au-dessus des logos : côte à côte dès « lg », l'un sous l'autre avant
      if (page.viewportSize()!.width >= 1024) {
        expect(Math.round(lien.y)).toBe(Math.round(bouton.y));
        expect(lien.x + lien.width).toBeLessThanOrEqual(bouton.x);
      } else {
        expect(lien.y + lien.height).toBeLessThanOrEqual(bouton.y);
      }
      expect(lien.x).toBeGreaterThanOrEqual(titre.x + titre.width);
      expect(lien.y + lien.height).toBeLessThanOrEqual(logos.y);
    } else {
      // Sous les logos, avant le bouton
      expect(lien.y).toBeGreaterThanOrEqual(logos.y + logos.height);
      expect(lien.y + lien.height).toBeLessThanOrEqual(bouton.y);
    }
    // Le clavier suit le même ordre : le lien puis le bouton
    await annuaire.focus();
    await page.keyboard.press('Tab');
    await expect(affiliation).toBeFocused();
  });
}

// À part des communautés et des associations : chaque carte compile une fiche, le tout approchait la limite d'un test
for (const { prefixe, tout } of [
  { prefixe: '', tout: 'Tous les tournois' },
  { prefixe: '/en', tout: 'All tournaments' },
]) {
  test(`les tournois de l’accueil mènent à leurs pages (${prefixe || '/'})`, async ({ page, request }) => {
    const donnees: Donnees = await (await request.get('/api/v1/accueil?langue=fr')).json();
    expect(donnees.tournois.length).toBeGreaterThan(0);
    await page.goto(prefixe || '/');
    const cartes = page.locator('.p-accueil__tournois a.c-card__lien');
    await expect(cartes).toHaveCount(donnees.tournois.length);
    const annuaire = page.locator('.p-accueil__tournois .p-accueil__tout');
    await expect(annuaire).toHaveAccessibleName(tout);
    await expect(annuaire).toHaveAttribute('href', `${prefixe}/tournois`);
    expect((await annuaire.boundingBox())!.height).toBeGreaterThanOrEqual(44);

    const adresses = await cartes.evaluateAll((liens) => liens.map((a) => a.getAttribute('href')!));
    for (const href of adresses) expect(href.startsWith(`${prefixe}/tournois/`), href).toBe(true);
    await Promise.all(
      [...adresses, `${prefixe}/tournois`].map(async (href) => {
        expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
      }),
    );
  });
}
