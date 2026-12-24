import type { Traduction } from '../dictionnaire';
import type fr from './fiche-selection.fr';

const SUFFIXES: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'st', two: 'nd', few: 'rd' };

/** « 1st », « 2nd », « 11th », « 21st » */
const ordinal = (n: number) => `${n}${SUFFIXES[new Intl.PluralRules('en-GB', { type: 'ordinal' }).select(n)] ?? 'th'}`;

/** En anglais, zéro prend le pluriel */
const accorder = (n: number, mot: string) => (n === 1 ? `1 ${mot}` : `${n} ${mot}s`);

const ficheSelection: Traduction<typeof fr> = {
  filAriane: 'Breadcrumb',
  federation: 'The Federation',
  selections: 'National teams',
  surtitre: 'National team',
  surtitrePays: 'of Benin',
  saison: (saison) => `${saison} season`,
  titulaires: (n) => accorder(n, 'player'),
  remplacants: (n) => accorder(n, 'substitute'),
  prochaine: 'Next event:',
  effectif: 'Squad',
  staff: 'Staff',
  calendrier: 'International calendar',
  palmares: 'Honours',
  titulaire: 'Starter',
  remplacant: 'Substitute',
  capitaine: 'captain',
  nbSelections: (n) => accorder(n, 'cap'),
  rang: (n) => `${ordinal(n)} nationally`,
  photo: (titre) => `Photo of the ${titre} team`,
  description: (titre, saison) => `Benin national team: ${titre}, ${saison} season.`,
  methode: 'Selection method',
  titrePage: (titre) => `${titre} — National team`,
  panne: { titre: 'National team', indisponible: 'Team unavailable', explication: 'The team could not be loaded.' },
  demo: {
    titre: 'Selection method',
    cas: { trois: 'Three steps', une: 'One step', cinq: 'Five long steps', anglais: 'Text served in French' },
  },
};

export default ficheSelection;
