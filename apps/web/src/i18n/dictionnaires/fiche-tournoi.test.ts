import { expect, test } from 'vitest';
import en from './fiche-tournoi.en';
import fr from './fiche-tournoi.fr';

/** Tous les chemins d'un dictionnaire, à toute profondeur. */
const cles = (objet: object, prefixe = ''): string[] =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    valeur && typeof valeur === 'object' ? cles(valeur, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

/** Tous les textes, ceux des fonctions compris (appelées avec des valeurs quelconques). */
const textes = (objet: object): string[] =>
  Object.values(objet).flatMap((valeur) => {
    if (typeof valeur === 'string') return [valeur];
    if (typeof valeur === 'function') return [String((valeur as (...a: unknown[]) => string)('2', 2, '2', 2))];
    return textes(valeur as object);
  });

test('les mêmes clés en français et en anglais', () => {
  expect(cles(en)).toEqual(cles(fr));
});

test('le format d’un jeu', () => {
  expect([fr.solo, fr.teams(5), fr.teams(null)]).toEqual(['1v1', 'Teams de 5', 'Teams']);
  expect([en.solo, en.teams(5), en.teams(null)]).toEqual(['1v1', 'Teams of 5', 'Teams']);
  expect([fr.heureDuBenin, en.heureDuBenin]).toEqual(['', 'Benin time']);
});

test.each([
  [0, '0\u00a0inscrit', '0\u00a0registered'],
  [1, '1\u00a0inscrit', '1\u00a0registered'],
  [2, '2\u00a0inscrits', '2\u00a0registered'],
])('le nombre d’inscrits (%i)', (n, attenduFr, attenduEn) => {
  expect(fr.inscrits(String(n), n)).toBe(attenduFr);
  expect(en.inscrits(String(n), n)).toBe(attenduEn);
});

test.each([
  [112, 3, '112\u00a0inscrits, dont 3\u00a0non affichés', '112\u00a0registered, 3\u00a0not shown'],
  [112, 1, '112\u00a0inscrits, dont 1\u00a0non affiché', '112\u00a0registered, 1\u00a0not shown'],
  [3, 3, '3\u00a0inscrits, tous non affichés', '3\u00a0registered, none of them shown'],
  [1, 1, '1\u00a0inscrit, non affiché', '1\u00a0registered, not shown'],
])('les joueurs non affichés (%i, %i)', (b, n, attenduFr, attenduEn) => {
  expect(fr.participants.masques(String(b), b, String(n), n)).toBe(attenduFr);
  expect(en.participants.masques(String(b), b, String(n), n)).toBe(attenduEn);
});

test.each([
  [12, 3, '12\u00a0teams inscrites, dont 3\u00a0non affichées', '12\u00a0teams registered, 3\u00a0not shown'],
  [12, 1, '12\u00a0teams inscrites, dont 1\u00a0non affichée', '12\u00a0teams registered, 1\u00a0not shown'],
  [3, 3, '3\u00a0teams inscrites, toutes non affichées', '3\u00a0teams registered, none of them shown'],
  [1, 1, '1\u00a0team inscrite, non affichée', '1\u00a0team registered, not shown'],
])('les teams non affichées (%i, %i)', (b, n, attenduFr, attenduEn) => {
  expect(fr.participants.teamsMasquees(String(b), b, String(n), n)).toBe(attenduFr);
  expect(en.participants.teamsMasquees(String(b), b, String(n), n)).toBe(attenduEn);
});

test('les phrases composées', () => {
  expect([fr.ouverture('20 octobre'), en.ouverture('20 October')]).toEqual([
    'Ouverture le 20 octobre',
    'Opens on 20 October',
  ]);
  expect([fr.infos.ans(13), en.infos.ans(13)]).toEqual(['13\u00a0ans', '13\u00a0years']);
  expect([fr.infos.francs('2 000'), en.infos.francs('2,000')]).toEqual([
    '2 000\u00a0F\u00a0CFA',
    'CFA\u00a0F\u00a02,000',
  ]);
  expect([fr.homologue, en.homologue]).toEqual(['Homologué FBSE', 'FBSE-approved']);
});

test('jamais d’inscription proposée', () => {
  for (const texte of [...textes(fr), ...textes(en)])
    expect(texte).not.toMatch(/Inscriptions ouvertes|Registration open|S[’']inscrire/i);
});
