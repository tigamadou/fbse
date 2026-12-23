import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Parametres } from '@/composants/FilterChips/adresse';
import Demo, { generateMetadata } from './page';

const proprietes = (langue: string, parametres: Parametres = {}) => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve(parametres),
});

const premierNom = async (langue: string, parametres: Parametres) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue, parametres)));
  return /<th scope="row"[^>]*>([^<]*)</.exec(html)?.[1];
};

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each(['fr', 'en'])("les lignes suivent le tri de l'adresse, en %s", async (langue) => {
  expect(await premierNom(langue, {})).toBe('Ayaba');
  expect(await premierNom(langue, { tri: 'joueur', sens: 'desc' })).toBe('Zangbéto');
  expect(await premierNom(langue, { tri: 'points', sens: 'desc' })).toBe('Zangbéto');
  expect(await premierNom(langue, { tri: 'points', sens: 'asc' })).toBe('Sèna');
  expect(await premierNom(langue, { tri: 'tournois', sens: 'desc' })).toBe('Kpakpato');
});

test('la page de l’adresse est appliquée après le tri', async () => {
  expect(await premierNom('fr', { page: '2' })).toBe('Mawuena');
});

test.each([
  ['fr', 'Tableau', 'Département'],
  ['en', 'Table', 'Department'],
])('montre les exemples sans tri, à texte long et sans ligne, en %s', async (langue, titre, colonne) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(colonne);
  expect(html).toContain('—');
  expect(html).toContain('data-testid="sans-tri"');
  expect(html).toContain('data-testid="aucune-ligne"');
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-table' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
