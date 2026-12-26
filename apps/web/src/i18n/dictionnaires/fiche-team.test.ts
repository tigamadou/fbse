import { expect, test } from 'vitest';
import en from './fiche-team.en';
import fr from './fiche-team.fr';

const cles = (objet: object, prefixe = ''): string[] =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    typeof valeur === 'object' ? cles(valeur as object, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

test('mêmes clés en fr et en en, à toute profondeur', () => {
  expect(cles(en)).toEqual(cles(fr));
});

test('textes composés (fr, en)', () => {
  expect([fr.club('Club fictif'), en.club('Club fictif')]).toEqual([
    'Club affilié\u00a0: Club fictif',
    'Affiliated club: Club fictif',
  ]);
  expect([fr.creee('janv. 2025'), en.creee('Jan 2025')]).toEqual(['Créée en janv. 2025', 'Founded Jan 2025']);
  expect([fr.depuis('janv. 2026'), en.depuis('Jan 2026')]).toEqual(['Depuis janv. 2026', 'Since Jan 2026']);
});

test.each([
  [1, 0, '1 membre', '1 member'],
  [8, 0, '8 membres', '8 members'],
  [8, 1, '8 membres, dont 1 non affiché', '8 members, 1 not shown'],
  [8, 2, '8 membres, dont 2 non affichés', '8 members, 2 not shown'],
  [1, 1, '1 membre, non affiché', '1 member, not shown'],
  [3, 3, '3 membres, tous non affichés', '3 members, none of them shown'],
])('%s membres dont %s cachés', (n, k, francais, anglais) => {
  expect(fr.membres(String(n), n, String(k), k)).toBe(francais);
  expect(en.membres(String(n), n, String(k), k)).toBe(anglais);
});

test('absents de l’historique, au singulier et au pluriel', () => {
  expect([fr.absents('1', 1), fr.absents('3', 3)]).toEqual([
    '1 personne ne figure pas dans cet historique.',
    '3 personnes ne figurent pas dans cet historique.',
  ]);
  expect([en.absents('1', 1), en.absents('3', 3)]).toEqual([
    '1 person is not listed in this history.',
    '3 people are not listed in this history.',
  ]);
});
