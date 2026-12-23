import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Bloc } from '@/api/contenus';
import type { Langue } from '@/i18n/langues';
import { ArticleBody } from './ArticleBody';

const rendre = (blocs: Bloc[], langue: Langue = 'fr') =>
  renderToStaticMarkup(<ArticleBody blocs={blocs} langue={langue} />);

const paragraphe = (texte: string): Bloc => ({ type: 'paragraphe', texte: [{ texte }] });

test('un paragraphe avec son texte enrichi', () => {
  expect(rendre([{ type: 'paragraphe', texte: [{ texte: 'a ' }, { texte: 'b', gras: true }] }])).toContain(
    '<p class="c-article-body__paragraphe">a <strong>b</strong></p>',
  );
});

test('intertitres de niveaux 2 et 3, jamais de h1', () => {
  const html = rendre([
    { type: 'intertitre', niveau: 2, texte: 'Deux' },
    { type: 'intertitre', niveau: 3, texte: 'Trois' },
  ]);

  expect(html).toContain('<h2 class="c-article-body__intertitre">Deux</h2>');
  expect(html).toContain('<h3 class="c-article-body__intertitre c-article-body__intertitre--3">Trois</h3>');
  expect(html).not.toContain('<h1');
});

test('citation avec auteur, hors de la citation elle-même', () => {
  const html = rendre([{ type: 'citation', texte: [{ texte: '« Oui. »' }], auteur: 'Directeur technique national' }]);

  expect(html).toContain(
    '<figure class="c-article-body__citation"><blockquote><p>« Oui. »</p></blockquote>' +
      '<figcaption>— Directeur technique national</figcaption></figure>',
  );
});

test('citation sans auteur : aucune légende', () => {
  expect(rendre([{ type: 'citation', texte: [{ texte: 'Oui.' }], auteur: '' }])).not.toContain('figcaption');
});

test.each([
  [false, 'ul'],
  [true, 'ol'],
])('liste (numérotée : %s) en %s, avec du texte enrichi', (numerotee, balise) => {
  const html = rendre([{ type: 'liste', numerotee, elements: [[{ texte: 'un' }], [{ texte: 'deux', italique: true }]] }]);

  expect(html).toContain(`<${balise} class="c-article-body__liste"><li>un</li><li><em>deux</em></li></${balise}>`);
});

test('les blocs gardent leur ordre', () => {
  const html = rendre([paragraphe('premier'), paragraphe('second')]);

  expect(html.indexOf('premier')).toBeLessThan(html.indexOf('second'));
});

test('aucun bloc : la racine vide', () => {
  expect(rendre([])).toBe('<div class="c-article-body"></div>');
});

test("un type inconnu n'affiche rien", () => {
  expect(rendre([{ type: 'html', texte: '<b>x</b>' } as unknown as Bloc])).toBe('<div class="c-article-body"></div>');
});
