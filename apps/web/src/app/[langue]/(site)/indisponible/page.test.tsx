import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import Page, { generateMetadata } from './page';

const requete = vi.hoisted(() => ({ entetes: new Headers() }));

vi.mock('next/headers', () => ({ headers: async () => requete.entetes }));

afterEach(() => {
  requete.entetes = new Headers();
});

const params = (langue: string) => Promise.resolve({ langue });
const rendre = async (langue: string, chemin?: string) => {
  requete.entetes = new Headers(chemin === undefined ? {} : { 'x-fbse-chemin': chemin });
  return renderToStaticMarkup(await Page({ params: params(langue) }));
};
/** Adresse du lien, entités HTML décodées. */
const adresse = (html: string) => /href="([^"]*)"/.exec(html)?.[1]?.replaceAll('&amp;', '&');

test.each([
  [
    'fr',
    'Page momentanément indisponible',
    'Impossible de charger ce contenu',
    'Le service ne répond pas. Réessayez dans un instant.',
    'Réessayer',
  ],
  [
    'en',
    'Page temporarily unavailable',
    'This content could not be loaded',
    'The service is not responding. Please try again in a moment.',
    'Try again',
  ],
])('titre, cause et Réessayer (%s)', async (langue, titre, cause, explication, bouton) => {
  const html = await rendre(langue, '/actualites');

  expect(html).toMatch(/^<main class="l-section"><div class="l-container">/);
  expect(html).toContain(`<h1 class="p-erreur__titre">${titre}</h1>`);
  expect(html).toContain(`<h2 class="c-error-state__titre">${cause}</h2>`);
  expect(html).toContain(explication);
  expect(html).toContain(`>${bouton}</a>`);
});

test.each([
  ['fr', '/actualites?q=a&c=1&c=2', '/actualites?q=a&c=1&c=2'],
  ['en', '/actualites?q=a&c=1&c=2', '/en/actualites?q=a&c=1&c=2'],
  ['fr', '/actualites/x', '/actualites/x'],
])('Réessayer garde l’adresse et les paramètres répétés (%s, %s)', async (langue, chemin, attendu) => {
  expect(adresse(await rendre(langue, chemin))).toBe(attendu);
});

test('paramètres répétés : valeurs toutes conservées, lues une fois par clé distincte', async () => {
  const lectures = vi.spyOn(URLSearchParams.prototype, 'getAll');

  const html = await rendre('fr', '/actualites?c=1&q=a&c=2&c=3');

  expect(adresse(html)).toBe('/actualites?c=1&c=2&c=3&q=a');
  expect(lectures.mock.calls).toEqual([['c'], ['q']]);
  lectures.mockRestore();
});

test.each([
  ['fr', '/'],
  ['en', '/en'],
])('sans en-tête, Réessayer mène à l’accueil (%s)', async (langue, accueil) => {
  expect(adresse(await rendre(langue))).toBe(accueil);
});

test.each([
  ['fr', 'Page momentanément indisponible — FBSE'],
  ['en', 'Page temporarily unavailable — FBSE'],
])('n’est pas indexée (%s)', async (langue, titre) => {
  expect(await generateMetadata({ params: params(langue) })).toEqual({
    title: titre,
    robots: { index: false, follow: false },
  });
});

test('langue inconnue : 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Page({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
