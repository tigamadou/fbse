import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

const proprietes = (langue: string, q?: string) => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve({ q }),
});
const BASE = '/demo/composants/c-search-box';

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', '', 'Champ de recherche', 'Rechercher un article'],
  ['en', '/en', 'Search box', 'Search articles'],
])('montre le champ en %s', async (langue, prefixe, titre, libelle) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(libelle);
  expect(html).toContain(`action="${prefixe}${BASE}"`);
  expect(html).toContain('name="categorie" value="competition"');
});

test('la saisie de l’adresse revient dans le champ', async () => {
  const html = renderToStaticMarkup(await Demo(proprietes('fr', 'coupe')));

  expect(html).toContain('value="coupe"');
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

test('les jeux de l’adresse sont tous repris dans la recherche', async () => {
  const html = renderToStaticMarkup(
    await Demo({ params: Promise.resolve({ langue: 'fr' }), searchParams: Promise.resolve({ jeu: ['a', 'b'] }) }),
  );

  expect(html).toMatch(/name="categorie" value="competition"\/><input type="hidden" name="jeu" value="a"\/>/);
  expect(html).toContain('name="jeu" value="b"');
});
