import { expect, test } from 'vitest';
import en from './fiche-selection.en';
import fr from './fiche-selection.fr';

test('rang : 1er puis 2e ; en anglais 1st, 2nd, 3rd, 4th, 11th, 21st', () => {
  expect([1, 2].map(fr.rang)).toEqual(['1er national', '2e national']);
  expect([1, 2, 3, 4, 11, 21].map(en.rang)).toEqual(
    ['1st', '2nd', '3rd', '4th', '11th', '21st'].map((rang) => `${rang} nationally`),
  );
});

test('accords : joueurs, remplaçants et sélections', () => {
  expect([fr.titulaires(1), fr.titulaires(4), fr.remplacants(1), fr.remplacants(2)]).toEqual([
    '1 joueur',
    '4 joueurs',
    '1 remplaçant',
    '2 remplaçants',
  ]);
  expect([0, 1, 4].map(fr.nbSelections)).toEqual(['0 sélection', '1 sélection', '4 sélections']);
  expect([en.titulaires(1), en.titulaires(4), en.remplacants(1), en.remplacants(2)]).toEqual([
    '1 player',
    '4 players',
    '1 substitute',
    '2 substitutes',
  ]);
  expect([0, 1, 4].map(en.nbSelections)).toEqual(['0 caps', '1 cap', '4 caps']);
});

test('textes composés (fr, en)', () => {
  expect([fr.saison('2026–2027'), en.saison('2026–2027')]).toEqual(['Saison 2026–2027', '2026–2027 season']);
  expect([`${fr.surtitre} ${fr.surtitrePays}`, `${en.surtitre} ${en.surtitrePays}`]).toEqual([
    'Sélection nationale du Bénin',
    'National team of Benin',
  ]);
  expect(fr.photo('Tekken 8 — Open')).toBe('Photo de la sélection Tekken 8 — Open');
  expect(en.photo('Tekken 8 — Open')).toBe('Photo of the Tekken 8 — Open team');
  expect(fr.description('Tekken 8 — Open', '2026–2027')).toBe(
    'Sélection nationale du Bénin : Tekken 8 — Open, saison 2026–2027.',
  );
  expect(en.description('Tekken 8 — Open', '2026–2027')).toBe(
    'Benin national team: Tekken 8 — Open, 2026–2027 season.',
  );
  expect(fr.titrePage('Tekken 8 — Open')).toBe('Tekken 8 — Open — Sélection nationale');
  expect(en.titrePage('Tekken 8 — Open')).toBe('Tekken 8 — Open — National team');
});
