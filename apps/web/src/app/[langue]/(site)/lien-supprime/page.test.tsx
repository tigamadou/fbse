import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import LienSupprime, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  [
    'fr',
    'Ce contenu n&#x27;existe plus',
    'Le lien que vous avez suivi menait à un contenu qui a été supprimé.',
    'Retour à l&#x27;accueil',
    '/',
  ],
  [
    'en',
    'This content no longer exists',
    'The link you followed led to content that has been removed.',
    'Back to home',
    '/en',
  ],
])('affiche la page en %s', async (langue, titre, explication, retour, accueil) => {
  const html = renderToStaticMarkup(await LienSupprime({ params: params(langue) }));

  expect(html).toMatch(new RegExp(`^<main[^>]*>.*<h1[^>]*>${titre}</h1>`));
  expect(html).toContain(explication);
  expect(html).toMatch(new RegExp(`<a[^>]* href="${accueil}"[^>]*>${retour}</a>`));
});

test.each([
  ['fr', "Ce contenu n'existe plus", 'https://fbse.bj/lien-supprime'],
  ['en', 'This content no longer exists', 'https://fbse.bj/en/lien-supprime'],
])("la page n'est pas indexée (%s)", async (langue, titre, canonique) => {
  const metadonnees = await generateMetadata({ params: params(langue) });

  expect(metadonnees).toMatchObject({
    title: titre,
    robots: { index: false, follow: false },
    alternates: { canonical: canonique },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(LienSupprime({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
