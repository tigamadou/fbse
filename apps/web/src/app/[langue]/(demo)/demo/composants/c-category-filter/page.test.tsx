import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

const proprietes = (langue: string, categorie?: string) => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve({ categorie }),
});
const courants = (html: string) =>
  [...html.matchAll(/<a ([^>]*aria-current="true"[^>]*)>/g)].map(([, a]) => /href="([^"]*)"/.exec(a!)![1]);

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

const BASE = '/demo/composants/c-category-filter';

test.each([
  ['fr', '', 'Filtre par catégorie', 'Sélection nationale'],
  ['en', '/en', 'Category filter', 'National team'],
])('montre le filtre en %s, « toutes » actif sans paramètre', async (langue, prefixe, titre, categorie) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(categorie);
  expect(courants(html)[0]).toBe(`${prefixe}${BASE}`);
});

test('la catégorie de l’adresse devient le filtre actif', async () => {
  const html = renderToStaticMarkup(await Demo(proprietes('fr', 'selection')));

  expect(courants(html)[0]).toBe(`${BASE}?categorie=selection`);
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: `https://fbse.bj${BASE}` },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
