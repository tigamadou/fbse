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
  ['fr', 'Page 963 sur 963', 'joueurs'],
  ['en', 'Page 963 of 963', 'players'],
])("la démonstration suit la page de l'adresse et montre tous les cas, en %s", async (langue, courte, nom) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue, { page: '963' })));

  expect(html).toContain('>Pagination</h1>');
  expect(html).toContain(courte);
  expect(html).toContain(nom);
  for (const cas of ['adresse', 'aucun', 'une-page', 'premiere', 'milieu', 'derniere', 'nom-long']) {
    expect(html).toContain(`data-testid="${cas}"`);
  }
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-pagination' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
