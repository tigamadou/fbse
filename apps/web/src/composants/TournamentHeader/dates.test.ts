import { expect, test } from 'vitest';
import { heureDuBenin, jourEtMois } from './dates';

test.each([
  ['10:00', '10\u00a0h\u00a000'],
  ['09:05', '9\u00a0h\u00a005'],
  ['00:30', '0\u00a0h\u00a030'],
])('l’heure du Bénin %s s’écrit « %s »', (heure, attendu) => {
  expect(heureDuBenin(heure)).toBe(attendu);
});

test.each([
  ['2026-10-20', '20 octobre', '20 October'],
  ['2027-01-01', '1er janvier', '1 January'],
])('le jour et le mois de %s', (jour, fr, en) => {
  expect(jourEtMois(jour, 'fr')).toBe(fr);
  expect(jourEtMois(jour, 'en')).toBe(en);
});
