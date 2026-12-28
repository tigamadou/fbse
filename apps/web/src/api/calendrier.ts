import type { Langue } from '@/i18n/langues';
import type { DepartementCite, JeuCite } from './annuaires';
import { api } from './client';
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

export type CriteresCalendrier = { mois?: string; jeu?: string; departement?: string };

/** Le mois des tournois, filtré par l'API, pour le code exécuté sur le serveur. */
export async function lireCalendrier(
  { jeu, ...criteres }: CriteresCalendrier,
  langue: Langue,
): Promise<{ etat: 'ok'; calendrier: Calendrier } | { etat: 'indisponible' }> {
  const chemin = '/api/v1/calendrier';
  // La cause est écrite avant de rendre « indisponible », sans la requête
  const indisponible = (...cause: unknown[]) => {
    console.error(`Calendrier indisponible : ${chemin} :`, ...cause);
    return { etat: 'indisponible' } as const;
  };
  const client = api();
  try {
    const { data, response } = await client.GET(chemin, {
      params: { query: { ...criteres, jeu: jeu ? [jeu] : undefined, langue } },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data ? { etat: 'ok', calendrier: data } : indisponible('statut', response.status);
  } catch (erreur) {
    return indisponible(erreur);
  }
}
