import { expect, test } from 'vitest';
import { lireCriteres } from './criteres';

const AUCUN = { categorie: undefined, q: undefined, page: undefined };

test('sans paramètre, aucun critère ; un paramètre inconnu est écarté', () => {
  expect(lireCriteres({})).toEqual(AUCUN);
  expect(lireCriteres({ tri: 'titre', utm_source: 'x' })).toStrictEqual(AUCUN);
});

test.each(['competition', 'institution', 'selection', 'communaute'])('garde la catégorie %s', (categorie) => {
  expect(lireCriteres({ categorie }).categorie).toBe(categorie);
});

test.each(['xx', '', 'Competition', 'toString', '__proto__'])(
  'une catégorie inconnue est ignorée (%s)',
  (categorie) => {
    expect(lireCriteres({ categorie }).categorie).toBeUndefined();
  },
);

test.each([
  ['vide', '', undefined],
  ['blanc', '   \t ', undefined],
  ['fait d’un caractère nul', '\u0000', undefined],
  ['entouré de blancs', '  coupe du Bénin ', 'coupe du Bénin'],
  ['répété : le premier', ['coupe', 'finale'], 'coupe'],
  ['de 101 caractères', 'a'.repeat(101), 'a'.repeat(100)],
  ['coupé sur un blanc', `${'a'.repeat(99)} b`, 'a'.repeat(99)],
  ['coupé entre deux caractères entiers', `${'a'.repeat(99)}😀b`, `${'a'.repeat(99)}😀`],
])('q %s', (_nom, q, attendu) => {
  expect(lireCriteres({ q }).q).toBe(attendu);
});

test.each(['0', '1', '-2', 'abc', '1e3', '2.5', ' 3', '99999999999999999999', ''])(
  'la page « %s » est absente',
  (page) => {
    expect(lireCriteres({ page }).page).toBeUndefined();
  },
);

test('une page à partir de 2 est gardée, la première valeur quand elle est répétée', () => {
  expect(lireCriteres({ page: '3' }).page).toBe(3);
  expect(lireCriteres({ page: ['2', '5'] }).page).toBe(2);
});
