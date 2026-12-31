/** Le bracket tel que l'API le sert : GET /api/v1/tournois/{slug}/bracket (§ 16 de la spec 4b). */
import type { Langue } from '@/i18n/langues';
import type { DepartementCite, JeuCite, TeamCitee } from './annuaires';
import type { ImageServie } from './images';
import type { StatutTournoi } from './tournois';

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

export type LigneGroupe = {
  rang: number;
  camp: Camp;
  joues: number;
  gagnes: number;
  nuls: number;
  perdus: number;
  manches: [number, number];
  points: number;
  aleatoire: boolean;
};

export type Bracket = {
  tournoi: { slug: string; nom: string; langue: Langue; statut: StatutTournoi | 'en-direct' };
  jeu: string;
  jeux: JeuCite[];
  phase: number;
  phases: { ordre: number; format: FormatPhase; manches: number; finie: boolean }[];
  participants: number;
  matchs: (MatchServi & { detail: Manche[] })[];
  groupes: { numero: number; qualifies: number; lignes: LigneGroupe[] }[];
};
