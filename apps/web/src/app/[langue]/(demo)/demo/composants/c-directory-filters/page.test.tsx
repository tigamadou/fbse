import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Parametres } from '@/composants/FilterChips/adresse';
import Demo, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));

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
  ['fr', 'Filtres d’annuaire', 'Tous les jeux'],
  ['en', 'Directory filters', 'All games'],
])('montre la recherche, les filtres et le tri, en %s', async (langue, titre, tous) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${tous}</option>`);
  expect(html).toContain('role="search"');
  expect(html).toContain('c-directory-filters__tri');
});

test('lit les paramètres de l’adresse', async () => {
  const html = renderToStaticMarkup(
    await Demo(proprietes('fr', { q: 'sena', jeu: 'combat', tri: 'pseudo', sens: 'desc' })),
  );

  expect(html).toContain('value="sena"');
  expect(html).toContain('<option value="combat" selected="">');
  expect(html).toMatch(/aria-current="true">Pseudo, Z à A</);
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-directory-filters' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
