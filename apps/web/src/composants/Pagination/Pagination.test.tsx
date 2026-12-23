import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { Pagination } from './Pagination';

type Options = { langue?: 'fr' | 'en'; page?: number; total?: number; parametres?: Record<string, string> };

const rendre = ({ langue = 'fr', page = 4, total = 4812, parametres = {} }: Options = {}) =>
  renderToStaticMarkup(
    <Pagination
      langue={langue}
      chemin="/joueurs"
      parametres={parametres}
      page={page}
      parPage={5}
      total={total}
      nomTotal={langue === 'fr' ? 'joueurs' : 'players'}
    />,
  );

// Les milliers sont séparés par une espace insécable étroite
const lisible = (html: string) => html.replaceAll(/[\u00a0\u202f]/g, ' ').replaceAll('&amp;', '&');

test('total nul : ne rend rien', () => {
  expect(rendre({ total: 0 })).toBe('');
});

test('une seule page : le résumé sans nav', () => {
  const html = rendre({ page: 1, total: 3 });

  expect(html).toContain('1–3 sur 3 joueurs');
  expect(html).not.toContain('<nav');
});

test('première page : pas de lien précédent', () => {
  const html = lisible(rendre({ page: 1 }));

  expect(html).toContain('1–5 sur 4 812 joueurs');
  expect(html).not.toContain('Page précédente');
  expect(html).toContain('aria-label="Page suivante"');
  expect(html).toContain('<span class="c-pagination__case c-pagination__case--inactive" aria-hidden="true">←</span>');
});

test("dernière page : pas de lien suivant, résumé jusqu'au total", () => {
  const html = lisible(rendre({ page: 963 }));

  expect(html).toContain('4 811–4 812 sur 4 812 joueurs');
  expect(html).not.toContain('Page suivante');
  expect(html).toContain('aria-label="Page précédente"');
});

test('une page hors bornes est ramenée dans les bornes', () => {
  expect(lisible(rendre({ page: 9999 }))).toContain('Page 963 sur 963');
  expect(lisible(rendre({ page: -3 }))).toContain('Page 1 sur 963');
});

test('garde jeu et tri, retire page vers la page 1, marque la seule page courante', () => {
  const html = lisible(rendre({ page: 2, parametres: { jeu: 'fc27', page: '2', tri: 'points' } }));

  expect(html).toContain('href="/joueurs?jeu=fc27&tri=points" aria-label="Page 1"');
  expect(html).toContain('href="/joueurs?jeu=fc27&page=3&tri=points" aria-label="Page 3"');
  expect(html.match(/aria-current="page"/g)).toHaveLength(1);
  expect(html).toMatch(/aria-label="Page 2" aria-current="page"/);
  expect(html).toContain('<nav class="c-pagination__nav" aria-label="Pagination">');
});

test('en anglais : « of », liens sous /en', () => {
  const html = lisible(rendre({ langue: 'en' }));

  expect(html).toContain('16–20 of 4,812 players');
  expect(html).toContain('href="/en/joueurs?page=5" aria-label="Next page"');
  expect(html).toContain('Page 4 of 963');
});
