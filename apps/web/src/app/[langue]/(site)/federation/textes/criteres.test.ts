import { expect, test } from 'vitest';
import { lireCriteres } from './criteres';

const AUCUN = { famille: undefined, q: undefined };

test('une famille inconnue et une recherche vide sont ignorées', () => {
  expect(lireCriteres({})).toStrictEqual(AUCUN);
  expect(lireCriteres({ famille: 'xx', q: '   \t ', tri: 'x' })).toStrictEqual(AUCUN);
  for (const famille of ['', 'Statuts', 'toString', '__proto__']) {
    expect(lireCriteres({ famille }).famille).toBeUndefined();
  }
  expect(lireCriteres({ q: '\u0000' }).q).toBeUndefined();
});

test.each([
  'statuts',
  'reglement-interieur',
  'reglement-sportif',
  'reglement-disciplinaire',
  'politiques',
  'assemblees',
])('garde la famille %s', (famille) => {
  expect(lireCriteres({ famille }).famille).toBe(famille);
});

test.each([
  ['entourée de blancs', '  règlement ', 'règlement'],
  ['répétée : la première', ['statuts', 'charte'], 'statuts'],
  ['avec un caractère nul', 'sta\u0000tuts', 'statuts'],
  ['de 101 caractères', 'a'.repeat(101), 'a'.repeat(100)],
  ['coupée sur un blanc', `${'a'.repeat(99)} b`, 'a'.repeat(99)],
  ['coupée entre deux caractères entiers', `${'a'.repeat(99)}😀b`, `${'a'.repeat(99)}😀`],
])('la recherche est coupée à 100 caractères entiers, sans caractère nul : %s', (_nom, q, attendu) => {
  expect(lireCriteres({ q }).q).toBe(attendu);
});
