import { expect, test } from 'vitest';
import { lireTri, type Tri } from './tri';

const TRIABLES = ['joueur', 'points'];
const DEFAUT: Tri = { colonne: 'joueur', sens: 'asc' };

test('des valeurs valides sont reprises', () => {
  expect(lireTri({ tri: 'points', sens: 'desc' }, TRIABLES, DEFAUT)).toEqual({ colonne: 'points', sens: 'desc' });
  expect(lireTri({ tri: ['points', 'joueur'], sens: ['desc', 'asc'] }, TRIABLES, DEFAUT)).toEqual({
    colonne: 'points',
    sens: 'desc',
  });
});

test('une colonne inconnue ou non triable rend le défaut entier', () => {
  expect(lireTri({ tri: 'rang', sens: 'desc' }, TRIABLES, DEFAUT)).toBe(DEFAUT);
  expect(lireTri({}, TRIABLES, DEFAUT)).toEqual(DEFAUT);
});

test('un sens inconnu ou absent rend celui du défaut', () => {
  expect(lireTri({ tri: 'points', sens: 'haut' }, TRIABLES, DEFAUT)).toEqual({ colonne: 'points', sens: 'asc' });
  expect(lireTri({ tri: 'points' }, TRIABLES, DEFAUT)).toEqual({ colonne: 'points', sens: 'asc' });
});
