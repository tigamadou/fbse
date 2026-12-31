import { expect, test } from 'vitest';
import en from './bracket.en';
import fr from './bracket.fr';

/** Tous les chemins d'un dictionnaire, à toute profondeur. */
const cles = (objet: object, prefixe = ''): string[] =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    valeur && typeof valeur === 'object' ? cles(valeur, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

test('les mêmes clés en français et en anglais', () => {
  expect(cles(en)).toEqual(cles(fr));
});

test('les textes à nombre', () => {
  expect([fr.rounds.position(2, 4), en.rounds.position(2, 4)]).toEqual(['Tour 2 sur 4', 'Round 2 of 4']);
  expect([fr.groupe.titre(2), en.groupe.titre(2)]).toEqual(['Poule 2', 'Group 2']);
  expect([fr.phases.numerotee('Poules', 2), en.phases.numerotee('Groups', 2)]).toEqual(['Poules 2', 'Groups 2']);
});

test('les tableaux et les formats', () => {
  expect([fr.rounds.gagnants, fr.rounds.perdants, fr.rounds.grandeFinale]).toEqual([
    'Gagnants',
    'Perdants',
    'Grande finale',
  ]);
  expect(Object.values(fr.formats)).toEqual(['Poules', 'Championnat', 'Élimination simple', 'Élimination double']);
});

test('les cinq critères de départage du § 5, dans l’ordre', () => {
  expect(fr.departage).toEqual([
    'Points ou victoires',
    'Résultats entre les ex æquo',
    'Différence de manches',
    'Manches gagnées',
    'Tirage au sort par l’organisateur',
  ]);
  expect(en.departage).toHaveLength(5);
});
