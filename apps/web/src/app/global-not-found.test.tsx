import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import Introuvable, { generateMetadata } from './global-not-found';

const requete = vi.hoisted(() => ({ entetes: new Headers(), chemin: '/inconnu' }));

vi.mock('next/headers', () => ({ headers: async () => requete.entetes }));
vi.mock('next/navigation', () => ({
  usePathname: () => requete.chemin,
  useSearchParams: () => new URLSearchParams('a=1'),
}));

afterEach(() => {
  requete.entetes = new Headers();
  requete.chemin = '/inconnu';
});

const demander = (langue: string | null, chemin: string) => {
  requete.entetes = new Headers(langue === null ? {} : { 'x-fbse-langue': langue });
  requete.chemin = chemin;
};

test.each([
  ['fr', '/inconnu', 'Page introuvable', 'Retour à l’accueil', '/', 'Aller au contenu'],
  ['en', '/en/inconnu', 'Page not found', 'Back to home', '/en', 'Skip to content'],
])('document entier et habillé en %s', async (langue, chemin, titre, accueil, adresse, evitement) => {
  demander(langue, chemin);

  const html = renderToStaticMarkup(await Introuvable());

  expect(html).toMatch(
    new RegExp(`^<html lang="${langue}"><head></head><body><a class="c-skip-link" href="#contenu">${evitement}`),
  );
  expect(html).toContain('<header class="c-site-header">');
  expect(html).toContain('<div id="contenu" tabindex="-1"><main class="l-section">');
  expect(html).toContain(`<h1 class="p-erreur__titre">${titre}</h1>`);
  expect(html).toMatch(new RegExp(`href="${adresse}" class="c-button[^"]*">${accueil}</a>`));
  expect(html).toContain('<footer class="c-site-footer">');
  // FR / EN gardent l'adresse et les paramètres dès le rendu du serveur
  expect(html).toContain('href="/inconnu?a=1"');
  expect(html).toContain('href="/en/inconnu?a=1"');
  expect(await generateMetadata()).toEqual({ title: `${titre} — FBSE` });
});

test.each([null, 'de'])('en français si la langue reçue est « %s »', async (langue) => {
  demander(langue, '/inconnu');

  expect(renderToStaticMarkup(await Introuvable())).toMatch(/^<html lang="fr">/);
});
