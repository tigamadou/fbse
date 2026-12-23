import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { FilterChips } from './FilterChips';

const parametres = { jeu: ['tekken-8', 'fc27'], departement: 'littoral', vue: 'liste', tri: 'points', page: '3' };
const filtres = [
  { parametre: 'jeu', valeur: 'tekken-8', libelle: 'Tekken 8' },
  { parametre: 'jeu', valeur: 'fc27', libelle: 'EA FC 27' },
  { parametre: 'departement', valeur: 'littoral', libelle: 'Littoral' },
];

const rendre = (langue: 'fr' | 'en', liste = filtres) =>
  renderToStaticMarkup(<FilterChips langue={langue} chemin="/joueurs" parametres={parametres} filtres={liste} />);

const adresses = (html: string) => [...html.matchAll(/href="([^"]*)"/g)].map(([, h]) => h!.replaceAll('&amp;', '&'));

test('sans filtre, ne rend rien', () => {
  expect(rendre('fr', [])).toBe('');
});

test('une puce retire sa seule valeur, garde les autres paramètres et retire page', () => {
  const html = rendre('fr');

  expect(html).toContain('aria-label="Filtres actifs"');
  expect(adresses(html).slice(0, 3)).toEqual([
    '/joueurs?jeu=fc27&departement=littoral&vue=liste&tri=points',
    '/joueurs?jeu=tekken-8&departement=littoral&vue=liste&tri=points',
    '/joueurs?jeu=tekken-8&jeu=fc27&vue=liste&tri=points',
  ]);
  expect(html).toContain('<span class="u-sr-only">Retirer le filtre</span> Tekken 8');
  expect(html).toContain('aria-hidden="true">×</span>');
});

test('« Tout effacer » garde vue et tri', () => {
  const html = rendre('fr');

  expect(adresses(html).at(-1)).toBe('/joueurs?vue=liste&tri=points');
  expect(html).toContain('>Tout effacer</span>');
});

test('en anglais : liens sous /en, libellés anglais', () => {
  const html = rendre('en');

  expect(html).toContain('aria-label="Active filters"');
  expect(html).toContain('Remove filter');
  expect(html).toContain('>Clear all</span>');
  expect(adresses(html).every((a) => a.startsWith('/en/joueurs?'))).toBe(true);
});
