import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Bloc } from '@/api/contenus';
import type { ImageServie } from '@/api/images';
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
  const html = rendre([
    { type: 'liste', numerotee, elements: [[{ texte: 'un' }], [{ texte: 'deux', italique: true }]] },
  ]);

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

const tableau: Bloc = {
  type: 'tableau',
  colonnes: [
    { titre: 'Joueur', alignement: 'gauche' },
    { titre: 'Points', alignement: 'droite' },
  ],
  lignes: [
    ['Ayaba', '917'],
    ['<b>x</b>', '804'],
  ],
};

const image = (description: string, legende: string, credit: string): Bloc => {
  const servie: ImageServie = {
    adresse: '/p-1200.svg',
    largeur: 1200,
    hauteur: 675,
    partage: '/p-1200.svg',
    declinaisons: [{ largeur: 480, adresse: '/p-480.svg' }],
  };
  return { type: 'image', image: servie, description, legende, credit };
};

test('tableau : en-têtes, lignes et alignement par colonne', () => {
  const html = rendre([tableau]);
  const cellule = 'class="c-article-body__cellule';

  expect(html).toContain(
    `<thead><tr><th scope="col" ${cellule}">Joueur</th><th scope="col" ${cellule} c-article-body__cellule--droite">Points</th></tr></thead>`,
  );
  expect(html).toContain(`<tr><td ${cellule}">Ayaba</td><td ${cellule} c-article-body__cellule--droite">917</td></tr>`);
  expect(html.match(/--droite/g)).toHaveLength(3);
});

test.each([
  ['fr', 'Tableau'],
  ['en', 'Table'],
] as const)('cadres nommés, focalisables et numérotés, en %s', (langue, nom) => {
  const html = rendre([tableau, paragraphe('entre'), tableau], langue);

  for (const numero of [1, 2]) {
    expect(html).toContain(
      `<div class="c-article-body__cadre" role="region" aria-label="${nom} ${numero}" tabindex="0">`,
    );
  }
});

test("le texte d'une cellule n'est pas interprété", () => {
  expect(rendre([tableau])).toContain('&lt;b&gt;x&lt;/b&gt;');
});

test('image : description, chargement différé, tailles', () => {
  const html = rendre([image('Un podium', '', '')]);

  expect(html).toContain('alt="Un podium"');
  expect(html).toContain('loading="lazy"');
  expect(html).toContain('sizes="(min-width: 768px) 680px, calc(100vw - 40px)"');
});

test('image sans description : décorative', () => {
  expect(rendre([image('', '', '')])).toContain('alt=""');
});

test.each([
  ['Légende', 'Crédit', '<figcaption>Légende © Crédit</figcaption>'],
  ['Légende', '', '<figcaption>Légende</figcaption>'],
  ['', 'Crédit', '<figcaption>© Crédit</figcaption>'],
  ['', '', null],
])('légende « %s » et crédit « %s »', (legende, credit, attendu) => {
  const html = rendre([image('', legende, credit)]);

  if (attendu) expect(html).toContain(attendu);
  else expect(html).not.toContain('figcaption');
});
