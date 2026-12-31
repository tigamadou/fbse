import type { Traduction } from '../dictionnaire';
import type fr from './match.fr';

const match: Traduction<typeof fr> = {
  camp: {
    masque: 'Player not shown',
    exempt: 'bye',
    aDeterminer: 'to be decided',
    vainqueurDe: (n: number) => `winner of M${n}`,
    perdantDe: (n: number) => `loser of M${n}`,
  },
  vainqueur: 'Winner',
  forfait: 'Forfeit',
  doubleForfait: 'Double forfeit',
  nul: 'Draw',
  forfaitDe: (nom: string) => `Forfeit: ${nom}`,
  annule: 'Match cancelled',
  victoire: 'Win',
  defaite: 'Loss',
  bo: (n: number) => `BO${n}`,
  contre: 'versus',
  affiche: (a: string, b: string) => `, ${a} versus ${b}`,
  corrige: (date: string) => `Result corrected on ${date}`,
  infos: {
    tournoi: 'Tournament',
    phase: 'Stage',
    date: 'Date',
    heure: 'Time',
    poste: 'Station',
    heureDuBenin: 'Benin time',
  },
  sansTeam: 'No team',
  manches: {
    legende: 'Game by game',
    manche: 'Game',
    score: 'Score',
    gagnant: 'Winner',
    personnages: (nom: string) => `${nom}’s character`,
    enCours: 'In progress',
  },
  mancheN: (n: number) => `Game ${n}`,
  confrontations: {
    total: (n: number, annee: number) => `${n} match${n === 1 ? '' : 'es'} since ${annee}`,
    nuls: (n: number) => `including ${n} draw${n === 1 ? '' : 's'}`,
    liste: 'Latest head-to-head matches',
  },
  page: {
    capture: 'Result screenshot',
    agrandir: 'Enlarge',
    precedent: 'Previous match',
    suivant: 'Next match',
    aucun: 'None',
    retour: 'Back to bracket',
  },
  demo: {},
};

export default match;
