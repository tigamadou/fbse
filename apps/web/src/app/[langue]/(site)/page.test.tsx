import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Layout from '../layout';
import Accueil, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

const rendre = async (langue: string) =>
  renderToStaticMarkup(await Layout({ params: params(langue), children: await Accueil() }));

test("l'accueil s'affiche même si l'API est injoignable", async () => {
  const html = await rendre('fr');

  expect(html).toContain('<html lang="fr">');
  expect(html).toContain('FBSE');
  expect(html).toContain('API indisponible');
});

test('rend lang="en" sous /en', async () => {
  expect(await rendre('en')).toContain('<html lang="en">');
});

test.each([
  ['fr', 'https://fbse.bj/', 'Fédération Béninoise des Sports Électroniques'],
  ['en', 'https://fbse.bj/en', 'Benin Esports Federation'],
])('métadonnées en %s', async (langue, canonique, description) => {
  const metadonnees = await generateMetadata({ params: params(langue) });

  expect(metadonnees).toMatchObject({ title: 'FBSE', description, alternates: { canonical: canonique } });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Layout({ params: params('inconnu.png'), children: null })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
