import { expect, test } from 'vitest';
import { lireCriteres } from './criteres';

test('garde un code de jeu et une catégorie valables', () => {
  expect(lireCriteres({ jeu: 'eFB', categorie: 'jeunes', tri: 'x' })).toEqual({ jeu: 'eFB', categorie: 'jeunes' });
  expect(lireCriteres({ categorie: 'feminin' })).toEqual({ jeu: undefined, categorie: 'feminin' });
  expect(lireCriteres({})).toEqual({ jeu: undefined, categorie: undefined });
});

test('une catégorie inconnue est ignorée', () => {
  expect(lireCriteres({ categorie: 'veterans' }).categorie).toBeUndefined();
  expect(lireCriteres({ categorie: 'toString' }).categorie).toBeUndefined();
});

test.each(['', 'ABCDEFGHI', 'a&b', 'a b'])('un jeu « %s » est ignoré', (jeu) => {
  expect(lireCriteres({ jeu }).jeu).toBeUndefined();
});

test('un jeu de huit caractères est gardé', () => {
  expect(lireCriteres({ jeu: 'ABCD-123' }).jeu).toBe('ABCD-123');
});

test('première valeur d’un paramètre répété', () => {
  expect(lireCriteres({ jeu: ['TK8', 'SF6'], categorie: ['open', 'jeunes'] })).toEqual({
    jeu: 'TK8',
    categorie: 'open',
  });
});
