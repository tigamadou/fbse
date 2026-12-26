import { expect, test } from 'vitest';
import en from './annuaires.en';
import fr from './annuaires.fr';

const cles = (objet: object, prefixe = ''): string[] =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    typeof valeur === 'object' ? cles(valeur as object, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

test('le dictionnaire annuaires a les mêmes clés en fr et en en', () => {
  expect(cles(en)).toEqual(cles(fr));
});

test.each([
  [0, 'résultat', 'joueur référencé', 'team référencée'],
  [1, 'résultat', 'joueur référencé', 'team référencée'],
  [2, 'résultats', 'joueurs référencés', 'teams référencées'],
])('accorde les totaux en français, à %i', (n, resultat, joueur, team) => {
  expect(fr.resultats(String(n), n)).toBe(`${n}\u00a0${resultat}`);
  expect(fr.joueurs.total(String(n), n)).toBe(`${n}\u00a0${joueur}`);
  expect(fr.teams.total(String(n), n)).toBe(`${n}\u00a0${team}`);
});

test.each([
  [0, 'results', 'players listed', 'teams listed'],
  [1, 'result', 'player listed', 'team listed'],
  [2, 'results', 'players listed', 'teams listed'],
])('accorde les totaux en anglais, à %i', (n, resultat, joueur, team) => {
  expect(en.resultats(String(n), n)).toBe(`${n}\u00a0${resultat}`);
  expect(en.joueurs.total(String(n), n)).toBe(`${n}\u00a0${joueur}`);
  expect(en.teams.total(String(n), n)).toBe(`${n}\u00a0${team}`);
});

test('accorde le nom seul du total', () => {
  expect([fr.joueurs.nomTotal(1), fr.joueurs.nomTotal(2)]).toEqual(['joueur', 'joueurs']);
  expect([en.joueurs.nomTotal(1), en.joueurs.nomTotal(2)]).toEqual(['player', 'players']);
  expect([fr.teams.nomTotal(1), fr.teams.nomTotal(2)]).toEqual(['team', 'teams']);
  expect([en.teams.nomTotal(1), en.teams.nomTotal(2)]).toEqual(['team', 'teams']);
});

test('écrit les phrases à paramètre', () => {
  expect(fr.joueurs.aucunPour('x')).toBe('Aucun joueur trouvé pour «\u00a0x\u00a0»');
  expect(en.joueurs.aucunPour('x')).toBe('No player found for “x”');
  expect(fr.teams.aucunPour('x')).toBe('Aucune team trouvée pour «\u00a0x\u00a0»');
  expect(en.teams.aucunPour('x')).toBe('No team found for “x”');
  expect([fr.tri.bouton('Nom'), en.tri.bouton('Name')]).toEqual(['Trier\u00a0: Nom', 'Sort: Name']);
  expect([fr.index.retirer('A'), en.index.retirer('A')]).toEqual(['Retirer la lettre A', 'Remove letter A']);
  expect(fr.filtres.tousClubs).toBe('Club affilié\u00a0: tous');
});

test('la recherche des joueurs s’annonce par le pseudo ou le nom', () => {
  expect([fr.recherche.joueurs, en.recherche.joueurs]).toEqual(['Pseudo ou nom', 'Nickname or name']);
});
