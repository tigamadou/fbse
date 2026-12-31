import { expect, test } from 'vitest';
import bracketEn from '@/i18n/dictionnaires/bracket.en';
import bracketFr from '@/i18n/dictionnaires/bracket.fr';
import type { Camp } from './resultats';
import { libellePlace, nomCamp } from './resultats-places';

const connu = {
  slug: 'kpakpato',
  nom: 'Kpakpato',
  nom_civil: 'Nom Civil',
  tag: '',
  image: null,
  tete: null,
  departement: null,
  team: null,
};
const joueur: Camp = { genre: 'joueur', ...connu };
const team: Camp = { genre: 'team', ...connu, slug: 'lions', nom: 'Atlantique Lions' };

test.each([
  [1, 1, '1er', '1re place'],
  [2, 2, '2e', '2e place'],
  [3, 4, '3e\u20134e', '3e à 4e place, partagée'],
  [1, 2, '1er\u20132e', '1re à 2e place, partagée'],
  [129, 192, '129e\u2013192e', '129e à 192e place, partagée'],
])('en français, la place (%i, %i) s’écrit « %s » et se lit « %s »', (de, a, court, long) => {
  expect(libellePlace(de, a, 'fr')).toEqual({ court, long });
});

test.each([
  [1, '1st'],
  [2, '2nd'],
  [3, '3rd'],
  [4, '4th'],
  [11, '11th'],
  [12, '12th'],
  [13, '13th'],
  [21, '21st'],
  [22, '22nd'],
])('en anglais, la place %i s’écrit « %s »', (rang, court) => {
  expect(libellePlace(rang, rang, 'en')).toEqual({ court, long: `${court} place` });
});

test('en anglais, une place partagée', () => {
  expect(libellePlace(3, 4, 'en')).toEqual({ court: '3rd\u20134th', long: '3rd to 4th place, shared' });
});

test('le nom d’un joueur ou d’une team', () => {
  expect(nomCamp(joueur, 'fr')).toBe('Kpakpato');
  expect(nomCamp(team, 'en')).toBe('Atlantique Lions');
});

test('un camp non affichable s’écrit comme dans le bracket', () => {
  expect(nomCamp({ genre: 'masque' }, 'fr')).toBe('Joueur non affiché');
  expect(nomCamp({ genre: 'masque' }, 'en')).toBe('Player not shown');
  expect(nomCamp({ genre: 'masque' }, 'fr')).toBe(bracketFr.camp.masque);
  expect(nomCamp({ genre: 'masque' }, 'en')).toBe(bracketEn.camp.masque);
});

test('un camp non affichable ne rend jamais un nom reçu à tort', () => {
  expect(nomCamp({ genre: 'masque', nom: 'Secret' } as Camp, 'fr')).toBe('Joueur non affiché');
});

test.each<Camp>([{ genre: 'exempt' }, { genre: 'attente', issue: null, match: null }])(
  'un camp $genre n’a pas de nom',
  (camp) => {
    expect(nomCamp(camp, 'fr')).toBeNull();
  },
);
