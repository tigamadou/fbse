import { expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';

const FICHES = [
  {
    code: 'zzzz',
    statut: 404,
    fr: 'Cette page n’existe pas ou a été déplacée',
    en: 'This page does not exist or has been moved',
  },
  { code: 'retire', statut: 410, fr: "Ce contenu n'existe plus", en: 'This content no longer exists' },
  { code: 'panne', statut: 503, fr: 'Page momentanément indisponible', en: 'Page temporarily unavailable' },
];

/** Erreurs de la page, hors la ligne que le navigateur signale pour le statut de la fiche lui-même. */
function releverErreurs(page: Page): string[] {
  const erreurs: string[] = [];
  page.on('pageerror', (erreur) => erreurs.push(erreur.message));
  page.on('console', (message) => {
    const statut = /404 \(Not Found\)|410 \(Gone\)|503 \(Service Unavailable\)/;
    if (message.type() === 'error' && !statut.test(message.text())) erreurs.push(message.text());
  });
  return erreurs;
}

for (const { code, statut, fr } of FICHES) {
  test(`${code} reste affiché après hydratation`, async ({ page }, info) => {
    const erreurs = releverErreurs(page);

    const reponse = await page.goto(`/demo/fiche/${code}?a=1`);
    await attendreHydratation(page.getByRole('main').getByRole('link').first());

    expect(reponse?.status()).toBe(statut);
    await expect(page.getByRole('heading', { level: 1, name: fr })).toBeVisible();
    const pied = page.getByRole('contentinfo');
    await expect(pied.getByRole('link', { name: 'EN – English' })).toHaveAttribute(
      'href',
      `/en/demo/fiche/${code}?a=1`,
    );
    await expect(pied.getByRole('link', { name: 'FR – Français' })).toHaveAttribute('href', `/demo/fiche/${code}?a=1`);
    await verifierAccessibilite(page);
    const debordement = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(debordement).toBe(0);
    await page.screenshot({ path: `resultats/captures/fiche-${statut}-${info.project.name}.png`, fullPage: true });
    expect(erreurs).toEqual([]);
  });
}

// Les robots d'aperçu de lien interrogent en HEAD
test('HEAD donne 404, 410 et 503', async ({ request }) => {
  for (const { code, statut } of FICHES) {
    expect((await request.head(`/demo/fiche/${code}`)).status()).toBe(statut);
  }
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const { code, statut, fr, en } of FICHES) {
    const francais = `/demo/fiche/${code}?a=1`;
    const anglais = `/en${francais}`;

    test(`${code} répond ${statut} avec son contenu rendu par le serveur`, async ({ page }) => {
      for (const { adresse, langue, titre } of [
        { adresse: francais, langue: 'fr', titre: fr },
        { adresse: anglais, langue: 'en', titre: en },
      ]) {
        const reponse = await page.goto(adresse);

        expect(reponse?.status()).toBe(statut);
        await expect(page.locator('html')).toHaveAttribute('lang', langue);
        await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();
        await expect(page.getByRole('banner')).toBeVisible();
        await expect(page.getByRole('contentinfo')).toBeVisible();
        const { pathname, search } = new URL(page.url());
        expect(pathname + search).toBe(adresse);
      }
    });

    test(`FR / EN d’une fiche ${statut} gardent l’adresse demandée`, async ({ page }) => {
      for (const adresse of [francais, anglais]) {
        await page.goto(adresse);

        const pied = page.getByRole('contentinfo');
        await expect(pied.getByRole('link', { name: 'EN – English' })).toHaveAttribute('href', anglais);
        await expect(pied.getByRole('link', { name: 'FR – Français' })).toHaveAttribute('href', francais);
      }
    });
  }

  test('otk3 répond 200 avec le titre du lien', async ({ page }) => {
    const reponse = await page.goto('/demo/fiche/otk3');

    expect(reponse?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: 'Fiche de démonstration' })).toBeVisible();
    await expect(page.getByRole('main').getByText('Open National')).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
  });

  test('prive ne se distingue pas d’un code inconnu', async ({ page }) => {
    const reponse = await page.goto('/demo/fiche/prive');

    expect(reponse?.status()).toBe(404);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Cette page n’existe pas ou a été déplacée' }),
    ).toBeVisible();
    expect(await reponse!.text()).not.toContain('Open National');
  });

  test('Réessayer d’une fiche indisponible mène à la même adresse', async ({ page }) => {
    await page.goto('/demo/fiche/panne?a=1');

    await expect(page.getByRole('main').getByRole('link', { name: 'Réessayer' })).toHaveAttribute(
      'href',
      '/demo/fiche/panne?a=1',
    );
  });
});

test('un jeu inconnu répond 404, en HEAD comme en GET, habillé', async ({ page, request }) => {
  for (const adresse of ['/jeux/inconnu', '/en/jeux/inconnu']) {
    expect((await request.head(adresse)).status(), adresse).toBe(404);

    const reponse = await page.goto(adresse);

    expect(reponse?.status(), adresse).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
  }
});

test('un joueur ou une team inconnus répondent 404, en HEAD comme en GET, habillés', async ({ page, request }) => {
  for (const adresse of ['/joueurs/inconnu', '/en/joueurs/inconnu', '/teams/inconnu', '/en/teams/inconnu']) {
    expect((await request.head(adresse)).status(), adresse).toBe(404);

    const reponse = await page.goto(adresse);

    expect(reponse?.status(), adresse).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
  }
});

// Les éléments non publiés de la démonstration (les « demo.py » des trois domaines)
test('un lieu, une communauté ou une association inconnus ou non publiés répondent 404, habillés', async ({
  page,
  request,
}) => {
  const chemins = [
    '/lieux/inconnu',
    '/lieux/salle-fermee-demo',
    '/communautes/inconnue',
    '/communautes/communaute-fermee-demo',
    '/associations/inconnue',
    '/associations/association-dissoute-demo',
  ];

  for (const adresse of chemins.flatMap((chemin) => [chemin, `/en${chemin}`])) {
    expect((await request.head(adresse)).status(), adresse).toBe(404);

    const reponse = await page.goto(adresse);

    expect(reponse?.status(), adresse).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
  }
});
