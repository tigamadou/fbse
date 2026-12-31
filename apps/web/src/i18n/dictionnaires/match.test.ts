import { expect, test } from 'vitest';
import bracketEn from './bracket.en';
import bracketFr from './bracket.fr';
import en from './match.en';
import fr from './match.fr';

/** Toutes les feuilles d'un dictionnaire : chemin, et texte (les fonctions sont appelées avec « 2 »). */
const feuilles = (objet: object, prefixe = ''): [string, string][] =>
  Object.entries(objet).flatMap(([cle, valeur]) => {
    if (typeof valeur === 'object') return feuilles(valeur, `${prefixe}${cle}.`);
    const texte = typeof valeur === 'function' ? (valeur as (...a: number[]) => string)(2, 2) : valeur;
    return [[`${prefixe}${cle}`, texte as string]];
  });

test('les mêmes clés en français et en anglais, à toute profondeur', () => {
  expect(feuilles(en).map(([cle]) => cle)).toEqual(feuilles(fr).map(([cle]) => cle));
});

test.each([
  [fr, bracketFr],
  [en, bracketEn],
])('les camps sans nom se disent comme dans le bracket', (match, bracket) => {
  expect(match.camp.masque).toBe(bracket.camp.masque);
  expect(match.camp.exempt).toBe(bracket.camp.exempt);
  expect(match.camp.aDeterminer).toBe(bracket.camp.inconnu);
  expect(match.camp.vainqueurDe(7)).toBe(bracket.camp.vainqueur(7));
  expect(match.camp.perdantDe(7)).toBe(bracket.camp.perdant(7));
});

test('les accords à 0, 1 et 2', () => {
  expect([0, 1, 2].map((n) => fr.confrontations.total(n, 2025))).toEqual([
    '0 match depuis 2025',
    '1 match depuis 2025',
    '2 matchs depuis 2025',
  ]);
  expect([0, 1, 2].map((n) => en.confrontations.total(n, 2025))).toEqual([
    '0 matches since 2025',
    '1 match since 2025',
    '2 matches since 2025',
  ]);
  expect([0, 1, 2].map(fr.confrontations.nuls)).toEqual(['dont 0 nul', 'dont 1 nul', 'dont 2 nuls']);
  expect([0, 1, 2].map(en.confrontations.nuls)).toEqual(['including 0 draws', 'including 1 draw', 'including 2 draws']);
});

test('les textes à nombre ou à nom', () => {
  expect([fr.bo(5), en.bo(3)]).toEqual(['BO5', 'BO3']);
  expect([fr.forfaitDe('Ayaba'), en.forfaitDe('Ayaba')]).toEqual(['Forfait : Ayaba', 'Forfeit: Ayaba']);
  expect([fr.corrige('1er mai'), en.corrige('1 May')]).toEqual([
    'Résultat corrigé le 1er mai',
    'Result corrected on 1 May',
  ]);
  expect([fr.affiche('A', 'B'), en.affiche('A', 'B')]).toEqual([', A contre B', ', A versus B']);
  expect([fr.manches.personnages('Ayaba'), en.manches.personnages('Ayaba')]).toEqual([
    'Personnage · Ayaba',
    'Character · Ayaba',
  ]);
  expect([fr.mancheN(2), en.mancheN(2)]).toEqual(['Manche 2', 'Game 2']);
  expect([fr.infos.heureDuBenin, en.infos.heureDuBenin]).toEqual(['', 'Benin time']);
});

test('jamais un mot sur l’arbitre', () => {
  for (const [, texte] of [...feuilles(fr), ...feuilles(en)]) expect(texte).not.toMatch(/arbitre|referee/i);
});

test('les textes fixes anglais des composants', () => {
  expect(en).toMatchObject({
    camp: { masque: 'Player not shown', exempt: 'bye', aDeterminer: 'to be decided' },
    vainqueur: 'Winner',
    forfait: 'Forfeit',
    doubleForfait: 'Double forfeit',
    nul: 'Draw',
    annule: 'Match cancelled',
    victoire: 'Win',
    defaite: 'Loss',
    contre: 'versus',
    infos: { tournoi: 'Tournament', phase: 'Stage', date: 'Date', heure: 'Time', poste: 'Station' },
    sansTeam: 'No team',
    manches: {
      legende: 'Game by game',
      manche: 'Game',
      score: 'Score',
      gagnant: 'Winner',
      enCours: 'In progress',
    },
    confrontations: { liste: 'Latest head-to-head matches' },
  });
});
