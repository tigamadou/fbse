import { expect, test } from 'vitest';
import type { Bracket, LigneGroupe, MatchServi } from '@/api/bracket';
import { bracket, joueur, match } from '@/app/[langue]/(demo)/demo/composants/c-bracket-match/donnees';
import { avec, doubleElimination, eliminationSimple } from '../BracketCanvas/fabrique';
import { type Ecran, ecrans } from './ecrans';

const aVenir = (donnees: Bracket): Bracket => ({
  ...donnees,
  matchs: donnees.matchs.map((m) => (m.etat === 'exempte' ? m : { ...m, etat: 'a-venir' })),
});
const matchsDe = (ecran: Ecran): MatchServi[] => (ecran.genre === 'tableau' ? ecran.matchs.flat() : []);
const numeros = (liste: Ecran[]) => liste.map((e) => matchsDe(e).map((m) => m.numero));

test.each([13, 128])('%i joueurs : chaque match à jouer est dans un écran, jamais plus de 12 matchs', (n) => {
  const donnees = aVenir(doubleElimination(n));
  const liste = ecrans(donnees);

  expect(
    numeros(liste)
      .flat()
      .sort((a, b) => a - b),
  ).toEqual(donnees.matchs.filter((m) => m.etat === 'a-venir').map((m) => m.numero));
  for (const ecran of liste) {
    if (ecran.genre !== 'tableau') throw new Error('tableau attendu');
    expect(ecran.matchs.length).toBeLessThanOrEqual(3);
    for (const colonne of ecran.matchs) {
      expect(colonne.length).toBeGreaterThan(0);
      expect(colonne.length).toBeLessThanOrEqual(4);
      expect(new Set(colonne.map((m) => `${m.tableau}-${m.tour}`)).size).toBe(1);
      expect(colonne[0]!.tableau).toBe(ecran.tableau);
    }
  }
});

test('une branche entière par écran : les sources d’un match sont avec lui', () => {
  const donnees = aVenir(doubleElimination(16));
  const premier = ecrans(donnees)[0]!;

  // Les quarts, les demies et la finale des gagnants : après un premier écran d’un seul tour
  const complet = ecrans(donnees).find((e) => matchsDe(e).some((m) => m.tour === m.tours && m.tableau === 'gagnants'))!;
  expect(complet.genre === 'tableau' && complet.matchs.map((c) => c.length)).toEqual([4, 2, 1]);
  expect(matchsDe(premier)).toHaveLength(4);
});

test('sans liaisons, les matchs sont tout de même montrés', () => {
  const donnees = aVenir(eliminationSimple(32));
  const sans = {
    ...donnees,
    matchs: donnees.matchs.map((m) => ({ ...m, suites: { vainqueur: null, perdant: null } })),
  };

  expect(numeros(ecrans(sans)).flat()).toHaveLength(31);
});

test('direct d’abord', () => {
  const donnees = avec(aVenir(doubleElimination(13)), { 29: { etat: 'en-direct' } });

  expect(matchsDe(ecrans(donnees)[0]!).map((m) => m.numero)).toContain(29);
});

test('seuls les écrans avec un match à jouer restent', () => {
  const donnees = avec(doubleElimination(13), { 30: { etat: 'a-venir' } });

  expect(numeros(ecrans(donnees))).toEqual([[30, 31]]);
});

test('tout fini : la finale', () => {
  const double = avec(doubleElimination(13), { 31: { etat: 'annule' } });

  expect(numeros(ecrans(double))).toEqual([[30, 31]]);
  const simple = ecrans(eliminationSimple(8));
  expect(numeros(simple)).toEqual([[1, 2, 3, 4, 5, 6, 7]]);
});

const ligne = (rang: number): LigneGroupe => ({
  rang,
  camp: joueur(`Joueur ${rang}`, rang),
  joues: 0,
  gagnes: 0,
  nuls: 0,
  perdus: 0,
  manches: [0, 0],
  points: 0,
  aleatoire: false,
});
const groupes = (...effectifs: number[]) =>
  effectifs.map((n, i) => ({ numero: i + 1, qualifies: 2, lignes: Array.from({ length: n }, (_, j) => ligne(j + 1)) }));
const jouee = (groupe: number | null, etat: MatchServi['etat']) => match({ tableau: 'poule', groupe, etat });
const resume = (liste: Ecran[]) => liste.map((e) => (e.genre === 'groupe' ? [e.numero, e.lignes.length] : []));

test('poules de 8 et championnat de 20 découpés', () => {
  expect(
    resume(ecrans(bracket({ groupes: groupes(8, 8), matchs: [jouee(1, 'a-venir'), jouee(2, 'a-venir')] }))),
  ).toEqual([
    [1, 8],
    [2, 8],
  ]);
  expect(resume(ecrans(bracket({ groupes: groupes(20), matchs: [jouee(null, 'a-venir')] })))).toEqual([
    [1, 10],
    [1, 10],
  ]);
});

test('poules : le direct d’abord, les finies retirées ; tout fini, tous les classements', () => {
  const trois = groupes(4, 4, 4);
  const en = (...etats: MatchServi['etat'][]) =>
    resume(ecrans(bracket({ groupes: trois, matchs: etats.map((etat, i) => jouee(i + 1, etat)) })));

  expect(en('termine', 'a-venir', 'en-direct')).toEqual([
    [3, 4],
    [2, 4],
  ]);
  expect(en('termine', 'termine', 'termine')).toEqual([
    [1, 4],
    [2, 4],
    [3, 4],
  ]);
});

test('sans match, aucun écran', () => {
  expect(ecrans(bracket())).toEqual([]);
});

test.each([32, 64])('%i participants : chaque match est sur l’écran de ses sources', (n) => {
  const donnees = aVenir(doubleElimination(n));
  const jouables = donnees.matchs.filter((m) => m.etat !== 'exempte');
  const ecranDe = new Map(ecrans(donnees).flatMap((e, i) => matchsDe(e).map((m) => [m.numero, i] as const)));
  // Les fenêtres de trois tours se comptent depuis le dernier tour du tableau
  const fenetre = (m: MatchServi) => {
    const dernier = Math.max(...jouables.filter((autre) => autre.tableau === m.tableau).map((autre) => autre.tour));
    return Math.floor((dernier - m.tour) / 3);
  };
  const liaisons = jouables.flatMap((source) =>
    jouables
      .filter((m) => m.numero === source.suites.vainqueur)
      .filter((m) => m.tableau === source.tableau && fenetre(m) === fenetre(source))
      .map((m) => [source.numero, m.numero] as const),
  );

  expect(liaisons.length).toBeGreaterThan(n / 2);
  expect(liaisons.filter(([de, vers]) => ecranDe.get(de) !== ecranDe.get(vers))).toEqual([]);
});
