import { expect, test } from 'vitest';
import en from './calendrier.en';
import fr from './calendrier.fr';

/** Chemins de toutes les clés, à toute profondeur. */
const cles = (valeur: object, prefixe = ''): string[] =>
  Object.entries(valeur).flatMap(([cle, v]) =>
    typeof v === 'object' ? cles(v as object, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

test('mêmes clés en français et en anglais', () => {
  expect(cles(en)).toEqual(cles(fr));
});

test('le nombre de tournois, mot et nombre liés', () => {
  expect([0, 1, 2].map(fr.nombre)).toEqual(['aucun tournoi', '1\u00a0tournoi', '2\u00a0tournois']);
  expect([0, 1, 2].map(en.nombre)).toEqual(['no tournament', '1\u00a0tournament', '2\u00a0tournaments']);
});

test('les autres tournois d’un jour', () => {
  expect(fr.plus(2)).toBe('+\u00a02');
  expect(en.plus(2)).toBe('+\u00a02');
  expect(fr.autres(1, '10 octobre')).toBe('1\u00a0autre tournoi le 10 octobre');
  expect(fr.autres(2, '10 octobre')).toBe('2\u00a0autres tournois le 10 octobre');
  expect(en.autres(1, '10 October')).toBe('1\u00a0more tournament on 10 October');
  expect(en.autres(2, '10 October')).toBe('2\u00a0more tournaments on 10 October');
});

test('la période et les formats', () => {
  expect(fr.du('10 octobre', '12 octobre')).toBe('du 10 octobre au 12 octobre');
  expect(en.du('10 October', '12 October')).toBe('from 10 October to 12 October');
  expect([fr.format.joueurs, fr.format.teams, fr.format.teamsDe(5)]).toEqual(['1v1', 'Teams', 'Teams de 5']);
  expect([en.format.joueurs, en.format.teams, en.format.teamsDe(5)]).toEqual(['1v1', 'Teams', 'Teams of 5']);
});

test('sept jours, du lundi au dimanche', () => {
  expect(fr.jours.map((j) => j.court)).toEqual(['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']);
  expect(fr.jours.map((j) => j.long)).toEqual([
    'lundi',
    'mardi',
    'mercredi',
    'jeudi',
    'vendredi',
    'samedi',
    'dimanche',
  ]);
  expect(en.jours.map((j) => j.court)).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  expect(en.jours).toHaveLength(7);
  expect(en.jours[6]?.long).toBe('Sunday');
});

test('les textes de la page', () => {
  expect(fr.page.titreMois('Octobre 2026')).toBe('Calendrier — Octobre 2026');
  expect(en.page.titreMois('October 2026')).toBe('Calendar — October 2026');
  expect([fr.page.mois, fr.page.enLigne, fr.page.effacer]).toEqual(['Mois', 'En ligne', 'Effacer les filtres']);
  expect([en.page.mois, en.page.enLigne, en.page.effacer]).toEqual(['Month', 'Online', 'Clear filters']);
});
