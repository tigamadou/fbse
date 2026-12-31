import type { Traduction } from '../dictionnaire';
import type fr from './resultats.fr';

const accorder = (n: number, un: string, plusieurs: string) => (n === 1 ? un : plusieurs);
const SUFFIXES: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'st', two: 'nd', few: 'rd' };
/** « 1st », « 2nd », « 11th », « 21st » */
const rang = (n: number) => `${n}${SUFFIXES[new Intl.PluralRules('en', { type: 'ordinal' }).select(n)] ?? 'th'}`;

const resultats: Traduction<typeof fr> = {
  masque: 'Player not shown',
  rang,
  place: (n) => `${rang(n)} place`,
  partagee: (de, a) => `${rang(de)} to ${rang(a)} place, shared`,
  sansVainqueur: 'No winner: the finalists share first place.',
  classement: 'Final standings',
  fil: 'Tournament results',
  tournois: (nombre, n) => `${nombre}\u00a0${accorder(n, 'tournament', 'tournaments')}`,
  joueurs: (nombre, n) => `${nombre}\u00a0${accorder(n, 'player', 'players')}`,
  teams: (nombre, n) => `${nombre}\u00a0${accorder(n, 'team', 'teams')}`,
  participants: (nombre, n) => `${nombre}\u00a0${accorder(n, 'participant', 'participants')}`,
  autres: (n) => `+\u00a0${n}`,
  entreNoms: ', ',
};

export default resultats;
