import { expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

// Rien ici sur l'API : elle est absente en profil « web », présente en CI

const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Liens de la page vers le site, menu fermé compris, hors ancres ; `fichier` : à télécharger. */
const liens = (page: Page) =>
  page.locator('a[href]').evaluateAll((ancres) =>
    (ancres as HTMLAnchorElement[])
      .filter((a) => a.origin === location.origin && !a.getAttribute('href')!.startsWith('#'))
      // Un texte officiel répond en pièce jointe sans porter « download »
      .map((a) => ({
        adresse: a.pathname + a.search,
        // Un fichier d’agenda non plus ne s’ouvre pas
        fichier: a.hasAttribute('download') || a.pathname.startsWith('/media/') || a.pathname.endsWith('.ics'),
      })),
  );

for (const { adresse, evitement } of [
  { adresse: '/', evitement: 'Aller au contenu' },
  { adresse: '/en', evitement: 'Skip to content' },
]) {
  test.describe(adresse, () => {
    test('le premier Tab montre le lien d’évitement, Entrée porte le focus au contenu', async ({ page }) => {
      await page.goto(adresse);
      const lien = page.getByRole('link', { name: evitement });
      await expect(lien).not.toBeInViewport();

      await page.keyboard.press('Tab');
      await expect(lien).toBeFocused();
      await expect(lien).toBeInViewport();

      await page.keyboard.press('Enter');
      await expect(page.locator('#contenu')).toBeFocused();
    });

    test('en-tête et pied présents, accessibles, sans débordement', async ({ page }, info) => {
      await page.goto(adresse);

      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
      await verifierAccessibilite(page);
      expect(await debordement(page)).toBe(0);
      await page.screenshot({
        path: `resultats/captures/habillage-${adresse === '/' ? 'fr' : 'en'}-${info.project.name}.png`,
        fullPage: true,
      });
      for (const width of [1279, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        expect(await debordement(page), `à ${width}`).toBe(0);
      }
    });
  });
}

// Filtres, pages et fiches se multiplient : un seul rendu par modèle d'adresse, le statut de toutes
const modele = (adresse: string) =>
  adresse
    .split('?')[0]!
    .replace(/\/actualites\/[^/]+$/, '/actualites/:slug')
    .replace(/\/selections\/[^/]+$/, '/selections/:slug')
    .replace(/\/jeux\/[^/]+$/, '/jeux/:slug')
    .replace(/^(\/en)?\/tournois\/[^/]+\/participants$/, '$1/tournois/:slug/participants')
    .replace(/^(\/en)?\/tournois\/[^/]+$/, '$1/tournois/:slug')
    .replace(/\/joueurs\/[^/]+$/, '/joueurs/:slug')
    .replace(/\/teams\/[^/]+$/, '/teams/:slug')
    .replace(/\/lieux\/[^/]+$/, '/lieux/:slug')
    .replace(/\/communautes\/[^/]+$/, '/communautes/:slug')
    .replace(/\/associations\/[^/]+$/, '/associations/:slug')
    // Un code plein écran, avec ou sans service
    .replace(/\/qr\/[^/]+\/[^/]+(\/[^/]+)?$/, '/qr/:prefixe/:code');

/** Lien court d'un groupe : il sort du site. Sa redirection se lit, sans jamais être suivie. */
const GROUPE = /^(\/en)?\/k\/[^/]+\/[^/]+$/;
// Les six plateformes admises (spec 3c, § 6)
const PLATEFORMES =
  /^(www\.)?(chat\.whatsapp\.com|whatsapp\.com|discord\.gg|discord\.com|t\.me|facebook\.com|tiktok\.com|instagram\.com)$/;

const FEDERATION = [
  '/federation',
  '/federation/bureau',
  '/federation/textes',
  '/selections',
  '/selections/:slug',
  '/partenaires',
  '/contact',
];

const LEGALES = ['/mentions-legales', '/cgu', '/confidentialite', '/protection-des-mineurs'];

const JEUX = ['/jeux', '/jeux/:slug'];

const COMPETITIONS = ['/tournois', '/tournois/:slug', '/tournois/:slug/participants', '/calendrier'];

const BASE = [
  '/joueurs',
  '/joueurs/:slug',
  '/teams',
  '/teams/:slug',
  '/lieux',
  '/lieux/:slug',
  '/communautes',
  '/communautes/:slug',
  '/associations',
  '/associations/:slug',
];

const langue = (adresse: string) => (/^\/en(?=$|[/?])/.test(adresse) ? '/en' : '/');

// Les statuts font l'essentiel de la durée du parcours : demandés par groupes, sans saturer le serveur
const SIMULTANEES = 4;

// Un parcours par langue, pour tenir largement dans le délai : chacun contrôle le statut de tout ce qu'il trouve,
// l'autre langue comprise, et n'ouvre que les pages de la sienne
for (const depart of ['/', '/en']) {
  test(`aucun lien affiché ne mène ailleurs qu’en 200, pages ouvertes depuis ${depart}`, async ({
    page,
    request,
  }, info) => {
    // Tous les « a[href] » du HTML sont relevés, masqués compris : d'une largeur à l'autre, rien ne change. Deux
    // suffisent, de part et d'autre de 1280 px, où l'en-tête passe dans le menu
    test.skip(!['375', '1440'].includes(info.project.name), 'Liens relevés en mobile et en grand écran');
    // Les annuaires ajoutent leurs filtres, leurs lettres et leurs fiches, les tournois leur calendrier jour par jour.
    // Serveur de développement : 75 s mesurées seul (51 s sans les tournois), jusqu’à 108 s avec d’autres parcours
    test.setTimeout(180_000);
    const aVoir = [depart];
    const vus = new Set<string>();
    const ouverts = new Set<string>();
    const fichiers = new Set<string>();
    const groupes = new Set<string>();

    // Par vagues : les adresses trouvées sur les pages d'une vague forment la suivante, dans l'ordre de lecture
    while (aVoir.length > 0) {
      const vague = [...new Set(aVoir.splice(0))].filter((adresse) => !vus.has(adresse));
      const enEchec: string[] = [];
      for (let i = 0; i < vague.length; i += SIMULTANEES) {
        await Promise.all(
          vague.slice(i, i + SIMULTANEES).map(async (adresse) => {
            vus.add(adresse);
            const reponse = await request.get(adresse, { maxRedirects: 0 });
            const statut = reponse.status();
            if (!GROUPE.test(adresse)) {
              if (statut !== 200) enEchec.push(`${adresse} : ${statut}`);
              return;
            }
            groupes.add(adresse);
            const cible = new URL(reponse.headers()['location'] ?? 'about:blank');
            if (statut !== 302 || cible.protocol !== 'https:' || !PLATEFORMES.test(cible.hostname)) {
              enEchec.push(`${adresse} : ${statut} vers « ${cible.protocol}//${cible.hostname} »`);
            }
          }),
        );
      }
      expect(enEchec).toEqual([]);

      for (const adresse of vague) {
        // Un fichier à télécharger ne s'ouvre pas : son statut suffit ; un lien de groupe non plus
        if (GROUPE.test(adresse)) continue;
        if (langue(adresse) !== depart || fichiers.has(adresse) || ouverts.has(modele(adresse))) continue;
        ouverts.add(modele(adresse));
        await page.goto(adresse);
        const trouves = await liens(page);
        // Le test ne passe pas à vide : chaque page a au moins le sigle et le choix de la langue.
        // Le QR plein écran (écran 2e), sans en-tête ni pied, n'a que « Fermer »
        const minimum = /^(\/en)?\/qr\//.test(adresse) ? 1 : 3;
        expect(trouves.length, adresse).toBeGreaterThanOrEqual(minimum);
        for (const lien of trouves) {
          if (lien.fichier) fichiers.add(lien.adresse);
          aVoir.push(lien.adresse);
        }
      }
    }

    // Chaque parcours atteint aussi l'autre langue
    expect([...vus]).toEqual(expect.arrayContaining(['/', '/en']));
    const prefixe = depart === '/' ? '' : depart;
    expect([...ouverts]).toEqual(
      expect.arrayContaining(
        [...FEDERATION, ...LEGALES, ...JEUX, ...BASE, ...COMPETITIONS].map((modele) => `${prefixe}${modele}`),
      ),
    );
    // Les textes à télécharger sont bien contrôlés
    expect([...fichiers].filter((adresse) => adresse.startsWith('/media/'))).not.toEqual([]);
    // Et les redirections des groupes bien lues
    expect([...groupes]).not.toEqual([]);
  });
}

test('FR / EN garde les paramètres', async ({ page }) => {
  await page.goto('/?a=1');
  await page.getByRole('contentinfo').getByRole('link', { name: 'EN – English' }).click();
  await expect(page).toHaveURL(/\/en\?a=1$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await page.getByRole('contentinfo').getByRole('link', { name: 'FR – Français' }).click();
  await expect(page).toHaveURL(/\/\?a=1$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('l’habillage et FR / EN fonctionnent', async ({ page }) => {
    await page.goto('/?a=1');
    await expect(page.getByRole('banner').getByRole('link', { name: 'Accueil FBSE' })).toBeVisible();

    await page.getByRole('contentinfo').getByRole('link', { name: 'EN – English' }).click();

    await expect(page).toHaveURL(/\/en\?a=1$/);
    await expect(page.getByRole('banner').getByRole('link', { name: 'FBSE home' })).toBeVisible();
  });
});

for (const adresse of [
  '/federation',
  '/jeux',
  '/joueurs',
  '/joueurs/kpakpato',
  '/teams',
  '/teams/cotonou-titans',
  '/lieux',
  '/lieux/cyber-akpakpa',
  '/communautes',
  '/communautes/tekken-cotonou',
  '/associations',
  '/associations/cotonou-esports-club',
].flatMap((chemin) => [chemin, `/en${chemin}`])) {
  test(`${adresse} : les liens de l’en-tête, du menu et du pied atteignent 44 px`, async ({ page }) => {
    await page.goto(adresse);
    await page.evaluate(() => document.fonts.ready);
    const cibles = page.locator('.c-site-header a:visible, .c-site-header button:visible, .c-site-footer a:visible');
    expect(await zonesTropPetites(await cibles.all())).toEqual([]);

    // Sous 1280 px, les liens de l'en-tête sont dans le menu
    if (page.viewportSize()!.width >= 1280) return;
    const bouton = page.getByRole('banner').getByRole('button', { name: 'Menu' });
    await attendreHydratation(bouton);
    await bouton.click();
    const menu = page.locator('.c-menu-mobile__panneau');
    await expect(menu).toBeVisible();
    expect(await zonesTropPetites(await menu.locator('a:visible').all())).toEqual([]);
  });
}

// La démonstration du fil d'Ariane ne reproduit pas tous les placements : mesuré sur les pages qui le portent
for (const chemin of [
  '/federation',
  '/federation/bureau',
  '/federation/textes',
  '/selections/tekken-8-open',
  '/partenaires',
  '/contact',
  '/actualites',
  '/jeux',
  '/joueurs',
  '/joueurs/kpakpato',
  '/teams',
  '/teams/cotonou-titans',
  '/lieux',
  '/lieux/cyber-akpakpa',
  '/communautes',
  '/communautes/tekken-cotonou',
  '/associations',
  '/associations/cotonou-esports-club',
]) {
  for (const adresse of [chemin, `/en${chemin}`]) {
    test(`${adresse} : chaque lien du fil d’Ariane est touchable sur 44 × 44 px`, async ({ page }) => {
      await page.goto(adresse);
      await page.evaluate(() => document.fonts.ready);
      const liens = page.locator('.c-breadcrumb__lien:visible');
      // Sous « md », la fiche d'une sélection n'a pas de fil ; partout ailleurs, son absence ne doit pas passer
      if (!chemin.startsWith('/selections/') || page.viewportSize()!.width >= 768) {
        await expect(liens).not.toHaveCount(0);
      }

      expect(await zonesTropPetites(await liens.all())).toEqual([]);
    });
  }
}

// L’en-tête et le pied sont ceux des pages ci-dessus, seuls les fils des tournois sont nouveaux : un test par langue
for (const prefixe of ['', '/en']) {
  test(`${prefixe}/tournois : chaque lien du fil d’Ariane des pages des tournois atteint 44 px`, async ({ page }) => {
    const fiche = '/tournois/open-national-tekken-8-etape-3';
    for (const chemin of ['/tournois', '/calendrier', fiche, `${fiche}/participants`]) {
      await page.goto(`${prefixe}${chemin}`);
      await page.evaluate(() => document.fonts.ready);
      const fil = page.locator('.c-breadcrumb__lien:visible');
      await expect(fil, chemin).not.toHaveCount(0);
      expect(await zonesTropPetites(await fil.all()), chemin).toEqual([]);
    }
  });
}
