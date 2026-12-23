import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { type Colonne, Table } from './Table';
import type { Tri } from './tri';

type Joueur = { id: string; rang: number; nom: string; points: number };

const colonnes: Colonne<Joueur>[] = [
  { cle: 'rang', titre: 'Rang', rendu: (j) => j.rang, fort: true },
  { cle: 'joueur', titre: 'Joueur', rendu: (j) => j.nom, enTeteLigne: true, triable: true },
  { cle: 'points', titre: 'Points', rendu: (j) => j.points, numerique: true, triable: true, premierSens: 'desc' },
];
const lignes = [{ id: 'k', rang: 2, nom: 'Kpakpato', points: 1210 }];

const rendre = (tri?: Tri, langue: 'fr' | 'en' = 'fr', liste = colonnes) =>
  renderToStaticMarkup(
    <Table
      id="classement"
      langue={langue}
      chemin="/joueurs"
      parametres={{ jeu: 'fc27', page: '3' }}
      legende="Classement"
      colonnes={liste}
      lignes={lignes}
      cleLigne={(j) => j.id}
      tri={tri}
    />,
  ).replaceAll('&amp;', '&');

test.each([
  ['asc', 'ascending', '↑'],
  ['desc', 'descending', '↓'],
] as const)('aria-sort sur la seule colonne triée : %s', (sens, annonce, fleche) => {
  const html = rendre({ colonne: 'joueur', sens });

  expect(html.match(/aria-sort/g)).toHaveLength(1);
  expect(html).toMatch(new RegExp(`<th scope="col" class="[^"]*" aria-sort="${annonce}">`));
  expect(html).toContain(`aria-hidden="true">${fleche}</span>`);
});

test('le lien trié inverse le sens ; une autre colonne part de premierSens', () => {
  const asc = rendre({ colonne: 'joueur', sens: 'asc' });

  expect(asc).toContain('href="/joueurs?jeu=fc27&tri=joueur&sens=desc"');
  expect(asc).toContain('href="/joueurs?jeu=fc27&tri=points&sens=desc"');

  const desc = rendre({ colonne: 'points', sens: 'desc' });
  expect(desc).toContain('href="/joueurs?jeu=fc27&tri=points&sens=asc"');
  expect(desc).toContain('href="/joueurs?jeu=fc27&tri=joueur&sens=asc"');
});

test('sans tri, aucune colonne n’est annoncée triée', () => {
  expect(rendre()).not.toContain('aria-sort');
});

test('colonne non triable sans lien, en-tête de ligne, cadre nommé par la légende', () => {
  const html = rendre({ colonne: 'joueur', sens: 'asc' });

  expect(html).toMatch(/^<div class="c-table" role="region" aria-labelledby="classement-legende" tabindex="0">/);
  expect(html).toContain(
    '<caption id="classement-legende" class="u-sr-only">Classement Les en-têtes de colonnes sont des liens de tri.</caption>',
  );
  expect(html).toMatch(/<th scope="col" class="[^"]*">Rang<\/th>/);
  expect(html).toMatch(/<th scope="row" class="[^"]*">Kpakpato<\/th>/);
  expect(html).toContain('<td class="c-table__cellule c-table__cellule--fort">2</td>');
  expect(html).toContain('<td class="c-table__cellule c-table__cellule--numerique">1210</td>');
});

test('sans colonne triable, la légende ne parle pas de tri', () => {
  const html = rendre(undefined, 'fr', [colonnes[0]!]);

  expect(html).toContain('>Classement</caption>');
  expect(html).not.toContain('href');
});

test('en anglais : aide anglaise, liens sous /en', () => {
  const html = rendre({ colonne: 'joueur', sens: 'asc' }, 'en');

  expect(html).toContain('Column headers are sort links.');
  expect(html).toContain('href="/en/joueurs?jeu=fc27&tri=joueur&sens=desc"');
});
