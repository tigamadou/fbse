import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import DuSite from './[langue]/(site)/not-found';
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

const principal = (html: string) => /<main.*<\/main>/s.exec(html)![0];

test.each([
  ['fr', '/inconnu', 'Page introuvable', 'Cette page n’existe pas ou a été déplacée', '/', 'Aller au contenu'],
  ['en', '/en/inconnu', 'Page not found', 'This page does not exist or has been moved', '/en', 'Skip to content'],
])('document entier et habillé en %s', async (langue, chemin, titre, h1, accueil, evitement) => {
  demander(langue, chemin);

  const html = renderToStaticMarkup(await Introuvable());

  expect(html).toMatch(
    new RegExp(`^<html lang="${langue}"><head></head><body><a class="c-skip-link" href="#contenu">${evitement}`),
  );
  expect(html).toContain('<header class="c-site-header">');
  expect(html).toContain('<div id="contenu" tabindex="-1"><main class="c-404">');
  expect(html).toContain(`<h1 class="c-404__titre">${h1}</h1>`);
  expect(principal(html)).not.toMatch(/c-button|Retour à l’accueil|Back to home/);
  expect(html).toContain(`<a class="c-site-header__sigle" href="${accueil}"`);
  // Un seul rendu : la 404 du site a le même <main>
  expect(principal(renderToStaticMarkup(<DuSite />))).toBe(principal(html));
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
