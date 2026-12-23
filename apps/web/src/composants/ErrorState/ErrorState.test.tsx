import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Parametres } from '../FilterChips/adresse';
import { ErrorState } from './ErrorState';

const rendre = (parametres: Parametres = {}, langue: 'fr' | 'en' = 'fr', niveau?: 3) =>
  renderToStaticMarkup(
    <ErrorState
      langue={langue}
      chemin="/classements"
      parametres={parametres}
      titre="Le classement n’a pas pu être chargé"
      explication="Vos filtres sont conservés."
      niveau={niveau}
    />,
  ).replaceAll('&amp;', '&');

test('« Réessayer » reprend chemin, filtres répétés, tri et page', () => {
  const html = rendre({ jeu: ['tekken-8', 'fc27'], tri: 'points', sens: 'desc', page: '3' });

  expect(html).toMatch(
    /<a [^>]*href="\/classements\?jeu=tekken-8&jeu=fc27&tri=points&sens=desc&page=3"[^>]*>Réessayer<\/a>/,
  );
  expect(html).toContain('c-button--principal c-button--44');
});

test('sans paramètre, lien sans « ? » ; en anglais « Try again » sous /en', () => {
  expect(rendre()).toContain('href="/classements"');
  expect(rendre({}, 'en')).toMatch(/<a [^>]*href="\/en\/classements"[^>]*>Try again<\/a>/);
});

test("titre au niveau demandé, signe « ! » masqué aux lecteurs d'écran", () => {
  expect(rendre()).toContain('<h2 class="c-error-state__titre">');
  expect(rendre({}, 'fr', 3)).toContain('<h3 class="c-error-state__titre">');
  expect(rendre()).toContain('<span class="c-error-state__signe" aria-hidden="true">!</span>');
});
