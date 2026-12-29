import { expect, test } from 'vitest';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { lireCriteres } from './criteres';

test.each<[Parametres, { jeu?: string; page?: number }]>([
  [{}, {}],
  [
    { jeu: 'tekken-8', page: '2' },
    { jeu: 'tekken-8', page: 2 },
  ],
  [{ jeu: '..' }, {}],
  [{ jeu: 'a/b' }, {}],
  [{ jeu: '' }, {}],
  [{ jeu: 'a'.repeat(201) }, {}],
  [{ page: '0' }, {}],
  [{ page: '1' }, {}],
  [{ page: '1e3' }, {}],
  [{ page: '-2' }, {}],
  [{ page: '' }, {}],
  [{ page: '9'.repeat(30) }, {}],
  [
    { jeu: ['a', 'b'], page: ['3', '4'] },
    { jeu: 'a', page: 3 },
  ],
  [{ jeu: [], page: [] }, {}],
])('%j', (parametres, attendus) => {
  expect(lireCriteres(parametres)).toStrictEqual(attendus);
});
