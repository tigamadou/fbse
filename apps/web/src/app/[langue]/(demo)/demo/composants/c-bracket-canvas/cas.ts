/** Tableaux de démonstration, servis à la page et à sa source. */
import { avec, doubleElimination, eliminationSimple } from '@/composants/BracketCanvas/fabrique';
import type { Bracket, Camp, Manche } from '@/api/bracket';

const HORAIRE = '2026-10-10T16:45:00Z';
const MANCHES: Manche[] = [
  { ordre: 1, score: [3, 2], personnages: ['Jin', 'Kazuya'], vainqueur: 'a' },
  { ordre: 2, score: [2, 3], personnages: ['Jin', 'Reina'], vainqueur: 'b' },
  { ordre: 3, score: [3, 1], personnages: ['Bryan', 'Kazuya'], vainqueur: 'a' },
  { ordre: 4, score: [1, 2], personnages: ['', ''], vainqueur: null },
];
const EN_DIRECT = { etat: 'en-direct', vainqueur: null, horaire: HORAIRE, poste: 'Poste 2' } as const;
const A_VENIR = { etat: 'a-venir' as const, score: null, vainqueur: null };

/** Heures et postes sur tous les matchs joués, comme sur la maquette. */
const horaires = (bracket: Bracket): Bracket => ({
  ...bracket,
  matchs: bracket.matchs.map((m) =>
    m.etat === 'exempte' ? m : { ...m, horaire: HORAIRE, poste: `Poste ${(m.numero % 12) + 1}` },
  ),
});

/** Remplace des joueurs, partout où ils jouent, d'après leur tête de série. */
function remplacer(bracket: Bracket, camp: (tete: number, actuel: Camp) => Camp): Bracket {
  const de = (actuel: Camp) => (actuel.genre === 'joueur' && actuel.tete !== null ? camp(actuel.tete, actuel) : actuel);
  return { ...bracket, matchs: bracket.matchs.map((m) => ({ ...m, a: de(m.a), b: de(m.b) })) };
}

/** Treize joueurs, la finale perdants en direct : la maquette. */
function treize(): Bracket {
  const bracket = horaires(doubleElimination(13));
  return avec(bracket, {
    29: { ...EN_DIRECT, manches: 5, score: [2, 1], detail: MANCHES },
    30: { ...A_VENIR, b: { genre: 'attente', issue: 'vainqueur', match: 29 } },
  });
}

/** Cent vingt-huit joueurs, des noms de douze caractères, les derniers tours à jouer. */
function grand(): Bracket {
  const bracket = horaires(
    remplacer(doubleElimination(128), (tete, actuel) =>
      actuel.genre === 'joueur' && tete <= 8 ? { ...actuel, nom: `Champion_00${tete}`.slice(0, 12) } : actuel,
    ),
  );
  const derniers = bracket.matchs.filter((m) => m.tableau === 'grande-finale' || m.tour === m.tours);
  const direct = bracket.matchs.find((m) => m.tableau === 'gagnants' && m.tour === m.tours)!;
  return avec(bracket, {
    ...Object.fromEntries(derniers.map((m) => [m.numero, A_VENIR])),
    [direct.numero]: { ...EN_DIRECT, score: [1, 1] },
  });
}

/** Des camps non affichables : seuls, face à un exempté, ou les deux d'un même match. */
function masque(): Bracket {
  const bracket = horaires(doubleElimination(5));
  const premier = bracket.matchs.find((m) => m.tableau === 'gagnants' && m.tour === 1 && m.etat !== 'exempte')!;
  const cache = remplacer(bracket, (tete, actuel) => ([1, 4, 5].includes(tete) ? { genre: 'masque' } : actuel));
  return avec(cache, { [premier.numero]: { ...EN_DIRECT, score: [1, 0] } });
}

export const CAS = {
  '13': treize,
  '128': grand,
  simple: () => horaires(eliminationSimple(8, true)),
  masque,
};

export type Cas = keyof typeof CAS;

export const lireCas = (valeur: unknown): Cas =>
  typeof valeur === 'string' && Object.hasOwn(CAS, valeur) ? (valeur as Cas) : '13';
