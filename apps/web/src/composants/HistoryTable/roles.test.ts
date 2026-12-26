import { expect, test } from 'vitest';
import type { RoleTenu } from '@/api/fiche-joueur';
import { libelleRole } from './roles';

const TEKKEN = { slug: 'tekken-8', nom: 'Tekken 8', code: 'T8' };
const tenu = (role: RoleTenu['role'], jeu: RoleTenu['jeu'] = null, capitaine = false) => ({ role, jeu, capitaine });

test.each<[string, RoleTenu, string, string]>([
  ['joueur avec jeu', tenu('joueur', TEKKEN), 'Tekken 8', 'Joueur · Tekken 8'],
  ['capitaine', tenu('joueur', TEKKEN, true), 'Tekken 8 · capitaine', 'Joueur · Tekken 8 · capitaine'],
  ['joueur sans jeu', tenu('joueur'), 'Joueur', 'Joueur'],
  ['manager', tenu('manager'), 'Manager', 'Manager'],
  ['entraîneur avec jeu', tenu('entraineur', TEKKEN), 'Entraîneur · Tekken 8', 'Entraîneur · Tekken 8'],
  ['capitaine ignoré hors joueur', tenu('manager', null, true), 'Manager', 'Manager'],
])('%s', (_cas, role, sans, avec) => {
  expect(libelleRole(role, 'fr')).toBe(sans);
  expect(libelleRole(role, 'fr', true)).toBe(avec);
});

test('en anglais', () => {
  expect(libelleRole(tenu('joueur', TEKKEN, true), 'en', true)).toBe('Player · Tekken 8 · captain');
  expect(libelleRole(tenu('entraineur'), 'en')).toBe('Coach');
  expect(libelleRole(tenu('joueur'), 'en')).toBe('Player');
});
