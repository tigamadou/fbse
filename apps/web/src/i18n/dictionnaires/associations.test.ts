import { expect, test } from 'vitest';
import en from './associations.en';
import fr from './associations.fr';

const cles = (objet: object, prefixe = ''): string[] =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    typeof valeur === 'object' ? cles(valeur as object, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

test('mêmes clés en fr et en en, à toute profondeur', () => {
  expect(cles(en)).toEqual(cles(fr));
});

test.each([
  [1, 1, '1\u00a0association · 1\u00a0département', '1\u00a0association · 1\u00a0department'],
  [6, 5, '6\u00a0associations · 5\u00a0départements', '6\u00a0associations · 5\u00a0departments'],
  [2, 0, '2\u00a0associations', '2\u00a0associations'],
])('%i associations dans %i départements', (n, d, francais, anglais) => {
  expect(fr.total(String(n), n, String(d), d)).toBe(francais);
  expect(en.total(String(n), n, String(d), d)).toBe(anglais);
});

test.each([
  [1, '1\u00a0team'],
  [2, '2\u00a0teams'],
])('%i team', (n, attendu) => {
  expect([fr.teams(String(n), n), en.teams(String(n), n)]).toEqual([attendu, attendu]);
});

test('nom du total, recherche vaine et titres de la fiche (fr, en)', () => {
  expect([fr.nomTotal(1), fr.nomTotal(2), en.nomTotal(1), en.nomTotal(2)]).toEqual([
    'association',
    'associations',
    'association',
    'associations',
  ]);
  expect([fr.aucunPour('zz'), en.aucunPour('zz')]).toEqual([
    'Aucune association trouvée pour «\u00a0zz\u00a0»',
    'No association found for “zz”',
  ]);
  expect([fr.fiche.titrePage('Club'), en.fiche.titrePage('Club')]).toEqual([
    'Club — Associations',
    'Club — Associations',
  ]);
  expect([fr.fiche.description('Club'), en.fiche.description('Club')]).toEqual([
    'La page de l’association Club\u00a0: contact et teams.',
    'Club association page: contact and teams.',
  ]);
});
