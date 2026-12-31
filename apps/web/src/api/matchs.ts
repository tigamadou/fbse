/** Les matchs tels que l'API les sert (§ 16 de la spec 4b). Aucune lecture de l'API ici. */
import type { Langue } from '@/i18n/langues';
import type { DepartementCite, JeuCite, TeamCitee } from './annuaires';
import type { ImageServie } from './images';
import type { Page } from './tournois';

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
export type FormatPhase = 'poules' | 'championnat' | 'simple' | 'double';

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

export type Manche = {
  ordre: number;
  score: [number, number] | null;
  personnages: [string, string];
  vainqueur: 'a' | 'b' | null;
};

export type MatchsTournoi = Page & {
  jeu: string;
  jeux: JeuCite[];
  groupes: { phase: number; journee: number | null; jour: string | null; matchs: MatchServi[] }[];
};

export type Confrontations = {
  total: number;
  /** Dans l'ordre des camps a et b du match affiché, comme « score ». */
  gagnes: [number, number];
  depuis: number;
  derniers: {
    tournoi: { slug: string; nom: string; langue: Langue };
    numero: number;
    jour: string;
    format: FormatPhase;
    tableau: Tableau;
    tour: number;
    tours: number;
    groupe: number | null;
    journee: number | null;
    score: [number, number];
  }[];
};

export type FicheMatch = MatchServi & {
  tournoi: { slug: string; nom: string; langue: Langue; debut: string };
  jeu: JeuCite;
  format: FormatPhase;
  phase: number;
  detail: Manche[];
  capture: ImageServie | null;
  corrige_le: string | null;
  precedent: number | null;
  suivant: number | null;
  confrontations: Confrontations | null;
};
