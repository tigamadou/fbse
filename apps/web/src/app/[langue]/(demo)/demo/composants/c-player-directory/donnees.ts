import type { DepartementCite, JeuCite, LigneJoueur, TeamCitee } from '@/api/annuaires';

// Données fictives : pseudos, teams et jeux inventés
export const JEUX: JeuCite[] = [
  { slug: 'combat', nom: 'Jeu de combat', code: 'JDC' },
  { slug: 'football', nom: 'Jeu de football', code: 'JDF' },
];
export const DEPARTEMENTS: DepartementCite[] = [
  { cle: 'atlantique', nom: 'Atlantique' },
  { cle: 'littoral', nom: 'Littoral' },
  { cle: 'oueme', nom: 'Ouémé' },
];
export const TEAMS: TeamCitee[] = [
  { slug: 'titans', nom: 'Cotonou Titans', tag: 'CTN' },
  { slug: 'akpakpa', nom: 'Akpakpa FC', tag: 'AKP' },
  { slug: 'vaillants', nom: 'Porto-Novo Vaillants', tag: 'PNV' },
];

const [combat, football] = JEUX as [JeuCite, JeuCite];
const [atlantique, littoral, oueme] = DEPARTEMENTS as [DepartementCite, DepartementCite, DepartementCite];
const [titans, akpakpa, vaillants] = TEAMS as [TeamCitee, TeamCitee, TeamCitee];

// Nom inventé de 121 caractères : deux parties de 60, séparées par une espace
const NOM_LONG = `${'Aïna-'.repeat(12)} ${'Houéfa'.repeat(10)}`;

const joueur = (
  slug: string,
  pseudo: string,
  nom: string | null,
  departement: DepartementCite | null,
  teams: TeamCitee[],
  jeux: JeuCite[],
): LigneJoueur => ({ slug, pseudo, nom, image: null, departement, teams, jeux });

export const JOUEURS: LigneJoueur[] = [
  joueur('ayaba', 'Ayaba', 'Ayaba Dossou', atlantique, [akpakpa], [football]),
  joueur('kpakpato', 'Kpakpato', 'Rodrigue Ahouansou', littoral, [titans], [combat]),
  // Un seul mot de 40 caractères : il doit se couper plutôt que de déborder
  joueur('tres-long', 'Kpakpatokpakpatokpakpatokpakpatokpakpato', NOM_LONG, atlantique, [], [combat]),
  joueur('sena', 'Sèna', 'Sèna Gbaguidi', oueme, [titans, vaillants], [combat, football]),
  joueur('zangbeto', 'Zangbéto le Gardien de Porto-Novo', 'Fifamè Houngbo', oueme, [], [combat]),
  joueur('229', '229_Fighter', 'Coffi Adjovi', littoral, [], [combat]),
  // Sans rien, et sans page
  joueur('mawuena', 'Mawuena', null, null, [], []),
];
