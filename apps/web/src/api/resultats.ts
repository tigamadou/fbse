/** Les résultats tels que l'API les sert (§ 16 de la spec 4b). Types seuls. */
import type { DepartementCite, JeuCite, TeamCitee } from './annuaires';
import type { ImageServie } from './images';
import type { LigneTournoi, Page } from './tournois';

/** Un camp. Non affichable : son genre et rien d'autre. Inconnu : « attente », avec sa provenance. */
export type Camp =
  | {
      genre: 'joueur' | 'team';
      slug: string;
      nom: string;
      nom_civil: string | null;
      tag: string;
      image: ImageServie | null;
      tete: number | null;
      departement: DepartementCite | null;
      team: TeamCitee | null;
    }
  | { genre: 'masque' }
  | { genre: 'exempt' }
  | { genre: 'attente'; issue: 'vainqueur' | 'perdant' | null; match: number | null };

export type EtatMatch = 'a-venir' | 'en-direct' | 'termine' | 'annule' | 'exempte';
export type Tableau = 'gagnants' | 'perdants' | 'grande-finale' | 'petite-finale' | 'poule';
type FormatPhase = 'poules' | 'championnat' | 'simple' | 'double';

export type MatchServi = {
  numero: number;
  tableau: Tableau;
  groupe: number | null;
  tour: number;
  tours: number;
  journee: number | null;
  position: number;
  manches: number;
  format: FormatPhase;
  horaire: string | null;
  poste: string;
  etat: EtatMatch;
  a: Camp;
  b: Camp;
  score: [number, number] | null;
  vainqueur: 'a' | 'b' | null;
  forfait: '' | 'a' | 'b' | 'double';
  corrige: boolean;
  suites: { vainqueur: number | null; perdant: number | null };
};

/** Une place du classement final ; partagée quand `de` < `a`. */
export type PlaceFinale = { de: number; a: number; camp: Camp };

/** GET /api/v1/tournois/{slug}/resultats */
export type ResultatsTournoi = Page & {
  jeu: string;
  jeux: JeuCite[];
  places: PlaceFinale[];
  derniers: MatchServi[];
  corrige_le: string | null;
};

/** GET /api/v1/resultats : une ligne par jeu d'un tournoi terminé. */
export type FilResultats = Page & {
  lignes: {
    tournoi: LigneTournoi;
    jeu: JeuCite;
    participants: number;
    podium: PlaceFinale[];
  }[];
  filtres: { jeux: JeuCite[]; departements: DepartementCite[] };
};
