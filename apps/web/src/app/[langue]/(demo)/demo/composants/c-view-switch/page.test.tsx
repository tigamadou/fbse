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
  ['fr', 'Bascule de vue', 'Tableau', 'Cartes'],
  ['en', 'View switch', 'Table', 'Cards'],
])('montre la bascule, en %s', async (langue, titre, tableau, cartes) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`aria-current="true">${tableau}</a>`);
  expect(html).toContain(`>${cartes}</a>`);
});

test.each([
  ['cartes', 'Cartes'],
  ['tableau', 'Tableau'],
  ['inconnue', 'Tableau'],
])('la vue courante suit le paramètre « vue » : %s', async (vue, choix) => {
  const html = renderToStaticMarkup(await Demo(proprietes('fr', { vue })));

  expect(html).toContain(`aria-current="true">${choix}</a>`);
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-view-switch' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
