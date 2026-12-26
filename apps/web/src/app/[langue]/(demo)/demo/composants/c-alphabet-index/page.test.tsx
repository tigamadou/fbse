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
  ['fr', 'Index alphabétique'],
  ['en', 'Alphabetical index'],
])('montre l’index, en %s', async (langue, titre) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html.match(/class="c-alphabet-index__lettre/g)).toHaveLength(27);
  expect(html).not.toContain('aria-current');
});

test('la lettre courante est la première valeur du paramètre « lettre »', async () => {
  const html = renderToStaticMarkup(await Demo(proprietes('fr', { lettre: ['S', 'K'] })));

  expect(html).toContain('aria-label="Retirer la lettre S"');
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-alphabet-index' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
