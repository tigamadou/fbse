import { expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';

const SUPPRIME = "Ce contenu n'existe plus";

const sansRedirection = { maxRedirects: 0 };

/** Erreurs de la page, hors celle que le navigateur signale pour le statut 410 lui-même. */
function releverErreurs(page: Page): string[] {
  const erreurs: string[] = [];
  page.on('pageerror', (erreur) => erreurs.push(erreur.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('410 (Gone)')) erreurs.push(message.text());
  });
  return erreurs;
}

test('le lien de démonstration mène à sa page', async ({ page, request }) => {
  for (const adresse of ['/d/otk3', '/D/OTK3']) {
    const reponse = await request.get(adresse, sansRedirection);

    expect(reponse.status()).toBe(302);
    expect(reponse.headers()['location']).toBe('/demo/composants');
  }

  const arrivee = await page.goto('/d/otk3');

  expect(arrivee?.status()).toBe(200);
  expect(new URL(page.url()).pathname).toBe('/demo/composants');
});

test('inconnu et non publié donnent la 404 du site', async ({ request }) => {
  for (const adresse of ['/d/zzzz', '/d/prive', `/d/${'a'.repeat(17)}`]) {
    const reponse = await request.get(adresse, sansRedirection);
    const corps = await reponse.text();

    expect(reponse.status()).toBe(404);
    expect(reponse.headers()['content-type']).toContain('text/html');
    expect(corps).toContain('c-404__titre');
    expect(corps).not.toContain('Open National');
    expect(corps).not.toContain('"detail"');
  }
});

test('la redirection n’est pas mise en cache', async ({ request }) => {
  const reponse = await request.get('/d/otk3', sansRedirection);

  expect(reponse.status()).toBe(302);
  expect(reponse.headers()['cache-control']).toBe('no-store');
});

// Les aperçus de lien et les robots interrogent en HEAD
test('HEAD donne la redirection sans cache, la 404 et la 410', async ({ request }) => {
  const redirection = await request.head('/d/otk3', sansRedirection);

  expect(redirection.status()).toBe(302);
  expect(redirection.headers()['location']).toBe('/demo/composants');
  expect(redirection.headers()['cache-control']).toBe('no-store');
  expect((await request.head('/d/zzzz', sansRedirection)).status()).toBe(404);
  expect((await request.head('/d/retire', sansRedirection)).status()).toBe(410);
});

// La redirection sort du site : elle se lit dans l'en-tête, sans jamais la suivre
test('un lien de service redirige hors du site, sans cache ni référencement', async ({ request }) => {
  for (const adresse of ['/d/otk3/wa', '/D/OTK3/WA']) {
    for (const reponse of [await request.get(adresse, sansRedirection), await request.head(adresse, sansRedirection)]) {
      expect(reponse.status(), adresse).toBe(302);
      expect(reponse.headers()['location'], adresse).toBe('https://chat.whatsapp.com/FAUX-GROUPE-DEMONSTRATION');
      expect(reponse.headers()['cache-control'], adresse).toBe('no-store');
      expect(reponse.headers()['x-robots-tag'], adresse).toBe('noindex, nofollow');
    }
  }
});

test('un service absent, inconnu ou non publié donne la 404 du site', async ({ request }) => {
  for (const adresse of ['/d/otk3/tg', '/d/otk3/zz', '/d/prive/wa', '/d/zzzz/wa', '/k/zzzz/wa']) {
    const reponse = await request.get(adresse, sansRedirection);
    const corps = await reponse.text();

    expect(reponse.status(), adresse).toBe(404);
    expect(reponse.headers()['content-type'], adresse).toContain('text/html');
    expect(reponse.headers()['location'], adresse).toBeUndefined();
    expect(corps, adresse).toContain('c-404__titre');
    expect(corps, adresse).not.toContain('"detail"');
  }
});

test('le service d’un contenu supprimé répond 410', async ({ request }) => {
  expect((await request.get('/d/retire/wa', sansRedirection)).status()).toBe(410);
});

test('l’API décrit un lien de service sans son adresse', async ({ request }) => {
  const reponse = await request.get('/api/v1/liens/d/otk3/wa');

  expect(reponse.status()).toBe(200);
  const corps = await reponse.text();
  expect(corps).not.toContain('whatsapp.com');
  const lien = JSON.parse(corps);
  expect(lien.service).toEqual({ cle: 'wa', nom: 'WhatsApp' });
  expect(lien.adresse_courte).toMatch(/\/d\/otk3\/wa$/);
});

test('un contenu supprimé répond 410 à son adresse courte', async ({ page }, info) => {
  const erreurs = releverErreurs(page);

  const reponse = await page.goto('/d/retire');
  // Les erreurs d'hydratation ne sortent qu'une fois la page reprise par React
  await attendreHydratation(page.getByRole('link', { name: "Retour à l'accueil" }));

  expect(reponse?.status()).toBe(410);
  await expect(page.getByRole('heading', { level: 1, name: SUPPRIME })).toBeVisible();
  expect(new URL(page.url()).pathname).toBe('/d/retire');
  await verifierAccessibilite(page);
  const debordement = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(debordement).toBe(0);
  await page.screenshot({ path: `resultats/captures/lien-supprime-${info.project.name}.png`, fullPage: true });
  expect(erreurs).toEqual([]);
});

test('la page des contenus supprimés existe en anglais', async ({ page }) => {
  await page.goto('/en/lien-supprime');

  await expect(page.getByRole('heading', { level: 1, name: 'This content no longer exists' })).toBeVisible();
});

test('le proxy sert toujours l’API et les fichiers', async ({ request }) => {
  const sante = await request.get('/api/v1/sante');
  expect(sante.status()).toBe(200);
  expect(sante.headers()['content-type']).toContain('application/json');

  expect((await request.get('/api/v1/liens/d/otk3')).status()).toBe(200);
  expect((await request.post('/media/x')).status()).toBe(405);

  const fichier = await request.get('/media/absent');
  expect(fichier.status()).not.toBe(200);
  expect(fichier.headers()['content-security-policy']).toContain("default-src 'none'");

  expect((await request.get('/_proxy')).status()).toBe(204);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('affiche le contenu supprimé', async ({ page }) => {
    const reponse = await page.goto('/d/retire');

    expect(reponse?.status()).toBe(410);
    await expect(page.getByRole('heading', { level: 1, name: SUPPRIME })).toBeVisible();
  });
});

test('les liens courts d’un joueur et d’une team mènent à leur page', async ({ request }) => {
  for (const [adresse, page] of [
    ['/j/kpakpato', '/joueurs/kpakpato'],
    ['/J/KPAKPATO', '/joueurs/kpakpato'],
    ['/e/ctn', '/teams/cotonou-titans'],
    ['/E/CTN', '/teams/cotonou-titans'],
  ] as const) {
    for (const reponse of [await request.get(adresse, sansRedirection), await request.head(adresse, sansRedirection)]) {
      expect(reponse.status(), adresse).toBe(302);
      expect(reponse.headers()['cache-control'], adresse).toBe('no-store');
      expect(reponse.headers()['location'], adresse).toMatch(new RegExp(`${page}$`));
    }
  }
});
