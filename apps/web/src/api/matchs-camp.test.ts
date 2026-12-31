import { expect, test } from 'vitest';
import type { Camp } from './matchs';
import { estNomme, estNul, nomCamp } from './matchs-camp';

const joueur: Camp = {
  genre: 'joueur',
  slug: 'kpakpato',
  nom: 'Kpakpato',
  nom_civil: null,
  tag: 'CTN',
  image: null,
  tete: null,
  departement: null,
  team: null,
};

test.each<[Camp, string, string]>([
  [joueur, 'Kpakpato', 'Kpakpato'],
  [{ ...joueur, genre: 'team', nom: 'Cotonou Titans' }, 'Cotonou Titans', 'Cotonou Titans'],
  [{ genre: 'masque' }, 'Joueur non affiché', 'Player not shown'],
  [{ genre: 'exempt' }, 'exempté', 'bye'],
  [{ genre: 'attente', issue: 'vainqueur', match: 12 }, 'vainqueur de M12', 'winner of M12'],
  [{ genre: 'attente', issue: 'perdant', match: 3 }, 'perdant de M3', 'loser of M3'],
  [{ genre: 'attente', issue: null, match: 3 }, 'à déterminer', 'to be decided'],
  [{ genre: 'attente', issue: 'vainqueur', match: null }, 'à déterminer', 'to be decided'],
])('nomme le camp %o', (camp, fr, en) => {
  expect([nomCamp(camp, 'fr'), nomCamp(camp, 'en')]).toEqual([fr, en]);
});

test('seuls un joueur et une team sont nommés', () => {
  expect(estNomme(joueur)).toBe(true);
  expect(estNomme({ ...joueur, genre: 'team' })).toBe(true);
  for (const camp of [{ genre: 'masque' }, { genre: 'exempt' }, { genre: 'attente', issue: null, match: null }]) {
    expect(estNomme(camp as Camp)).toBe(false);
  }
});

test.each([
  ['termine', null, '', true],
  ['termine', 'a', '', false],
  ['termine', null, 'double', false],
  ['en-direct', null, '', false],
  ['annule', null, '', false],
] as const)('match %s, vainqueur %s, forfait « %s » : nul = %s', (etat, vainqueur, forfait, nul) => {
  expect(estNul({ etat, vainqueur, forfait })).toBe(nul);
});
