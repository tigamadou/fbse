import type { Traduction } from '../dictionnaire';
import type fr from './selections.fr';

const SUFFIXES: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'st', two: 'nd', few: 'rd' };

/** « 1st », « 2nd », « 11th », « 21st » */
const ordinal = (n: number) => `${n}${SUFFIXES[new Intl.PluralRules('en', { type: 'ordinal' }).select(n)] ?? 'th'}`;

const selections: Traduction<typeof fr> = {
  titre: 'National teams',
  description: 'Benin’s national esports teams: squads, results and upcoming competitions.',
  surtitre: 'Republic of Benin',
  chapo: 'The teams that carry Benin’s colours in continental and world competitions.',
  chapoCourt: 'Benin’s national teams',
  filtreJeu: 'Filter by game',
  tousLesJeux: 'All games',
  filtreCategorie: 'Filter by category',
  toutes: 'All',
  categories: { open: 'Open', feminin: 'Women', jeunes: 'Youth' },
  liste: 'The teams',
  joueurs: (n) => (n === 1 ? '1 player' : `${n} players`),
  resultats: (n) => (n === 1 ? '1 team' : `${n} teams`),
  prochaine: 'Next event',
  vide: {
    titre: 'No team formed for this combination.',
    explication: 'Teams are formed ahead of each international event.',
  },
  palmares: 'International record',
  competitions: 'Upcoming competitions',
  rang: ordinal,
  place: (n) => `${ordinal(n)} place`,
  selection: (jeu, categorie) => `${jeu} ${categorie} team`,
  panne: { titre: 'Teams unavailable', explication: 'The service is not responding. Try again shortly.' },
};

export default selections;
