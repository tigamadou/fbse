import type { DepartementCite, JeuCite } from './annuaires';
import type { Langue } from '@/i18n/langues';

/** Écrit en clair : la ligne d'annuaire des tournois n'existe pas encore en amont. */
export type TournoiCalendrier = {
  slug: string;
  nom: string;
  langue: Langue;
  /** AAAA-MM-JJ */
  debut: string;
  fin: string;
  statut: 'a-venir' | 'en-cours' | 'termine' | 'annule';
  jeux: JeuCite[];
  /** null : épreuves de formats différents */
  format: { participants: 'joueurs' | 'teams'; titulaires: number | null } | null;
  en_ligne: boolean;
  lieu: string;
};

export type Calendrier = {
  /** AAAA-MM */
  mois: string;
  precedent: string | null;
  suivant: string | null;
  /** AAAA-MM-JJ, à l'heure du Bénin */
  aujourdhui: string;
  /** Du lundi au dimanche, semaines entières ; slugs */
  jours: { jour: string; tournois: string[] }[];
  tournois: Record<string, TournoiCalendrier>;
  filtres: { jeux: JeuCite[]; departements: DepartementCite[] };
};

/** Les tournois d'un jour, dans l'ordre reçu. Un slug inconnu est ignoré. */
export function tournoisDuJour(c: Calendrier, jour: string): TournoiCalendrier[] {
  const slugs = c.jours.find((j) => j.jour === jour)?.tournois ?? [];
  return slugs.flatMap((slug) => c.tournois[slug] ?? []);
}
