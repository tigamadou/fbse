import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Parametres } from '@/composants/FilterChips/adresse';
import Demo, { generateMetadata } from './page';

const proprietes = (langue: string, parametres: Parametres = {}) => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve(parametres),
});

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Filtres actifs', 'Retirer le filtre', 'Appliquer les filtres d’exemple'],
  ['en', 'Active filters', 'Remove filter', 'Apply the sample filters'],
])("la démonstration affiche les filtres lus dans l'adresse, en %s", async (langue, titre, retirer, appliquer) => {
  const parametres = { jeu: ['tekken-8', 'fc27', 'inconnu'], departement: 'littoral', vue: 'liste' };
  const html = renderToStaticMarkup(await Demo(proprietes(langue, parametres)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(appliquer);
  for (const libelle of ['Tekken 8', 'EA FC 27', 'Littoral']) {
    expect(html).toContain(`>${retirer}</span> ${libelle}`);
  }
  expect(html).not.toContain(`</span> inconnu`);
});

test("sans paramètre, l'exemple piloté n'a pas de puce", async () => {
  const html = renderToStaticMarkup(await Demo(proprietes('fr')));

  expect(html).not.toContain('</span> Tekken 8');
  expect(html).toContain('href="/demo/composants/c-filter-chips?jeu=tekken-8&amp;jeu=fc27');
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-filter-chips' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
