import { describe, expect, test } from 'vitest';
import en from './lieux.en';
import fr from './lieux.fr';

const cles = (objet: object, prefixe = ''): string[] =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    typeof valeur === 'object' ? cles(valeur as object, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

test('le dictionnaire lieux a les mêmes clés en fr et en en', () => {
  expect(cles(en)).toEqual(cles(fr));
});

describe.each([
  [0, ['lieu', 'département', 'place', 'poste', 'tournoi', 'personne']],
  [1, ['lieu', 'département', 'place', 'poste', 'tournoi', 'personne']],
  [2, ['lieux', 'départements', 'places', 'postes', 'tournois', 'personnes']],
])('en français, à %i', (n, mots) => {
  test('accorde les nombres', () => {
    const rendus = [fr.total, fr.departements, fr.places, fr.postes, fr.tournois, fr.specs.personnes];

    expect(rendus.map((rendu) => rendu(String(n), n))).toEqual(mots.map((mot) => `${n}\u00a0${mot}`));
  });
});

describe.each([
  [0, ['venues', 'departments', 'seats', 'stations', 'tournaments', 'people']],
  [1, ['venue', 'department', 'seat', 'station', 'tournament', 'person']],
  [2, ['venues', 'departments', 'seats', 'stations', 'tournaments', 'people']],
])('en anglais, à %i', (n, mots) => {
  test('accorde les nombres', () => {
    const rendus = [en.total, en.departements, en.places, en.postes, en.tournois, en.specs.personnes];

    expect(rendus.map((rendu) => rendu(String(n), n))).toEqual(mots.map((mot) => `${n}\u00a0${mot}`));
  });
});

test('accorde le nom seul du total', () => {
  expect([fr.nomTotal(1), fr.nomTotal(2)]).toEqual(['lieu', 'lieux']);
  expect([en.nomTotal(1), en.nomTotal(2)]).toEqual(['venue', 'venues']);
});

test('écrit les phrases à paramètre', () => {
  expect([fr.galerie.plus(1), fr.galerie.plus(8)]).toEqual(['+\u00a01\u00a0photo', '+\u00a08\u00a0photos']);
  expect([en.galerie.plus(1), en.galerie.plus(8)]).toEqual(['+\u00a01\u00a0photo', '+\u00a08\u00a0photos']);
  expect([fr.filtres.auMoins('50'), en.filtres.auMoins('50')]).toEqual([
    'Au moins 50\u00a0places',
    'At least 50\u00a0seats',
  ]);
  expect(fr.aucunPour('x')).toBe('Aucun lieu trouvé pour «\u00a0x\u00a0»');
  expect(en.aucunPour('x')).toBe('No venue found for “x”');
});

test('les équipements sont les neuf du modèle, dans l’ordre', () => {
  const equipements = [
    'pc',
    'consoles',
    'ecrans-144',
    'sticks-arcade',
    'videoprojecteur',
    'scene',
    'diffusion',
    'climatisation',
    'secours-electrique',
  ];

  expect(Object.keys(fr.equipements)).toEqual(equipements);
  expect(Object.keys(en.equipements)).toEqual(equipements);
});

test('le tri par défaut vient en premier', () => {
  expect(Object.keys(fr.tri)).toEqual(['tournois:desc', 'nom:asc']);
});

test('écrit le titre et la description d’une fiche', () => {
  expect([fr.fiche.titrePage('Salle'), en.fiche.titrePage('Salle')]).toEqual(['Salle — Lieux', 'Salle — Venues']);
  expect(fr.fiche.description('Salle', 'Cotonou', 'Littoral')).toBe('Salle, lieu de jeu à Cotonou (Littoral).');
  expect(en.fiche.description('Salle', 'Cotonou', 'Littoral')).toBe('Salle, a place to play in Cotonou (Littoral).');
});
