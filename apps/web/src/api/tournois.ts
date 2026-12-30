import type { Langue } from '@/i18n/langues';
import { api } from './client';
import type { DepartementCite, JeuCite } from './annuaires';

export type Page = { base: number; total: number; page: number; par_page: number };
export type StatutTournoi = 'a-venir' | 'en-cours' | 'termine' | 'annule';
export type LabelTournoi = 'officiel' | 'homologue' | 'communautaire';
export type CategorieTournoi = 'open' | 'feminin' | 'jeunes' | 'veterans';
export type FormatEpreuve = { participants: 'joueurs' | 'teams'; titulaires: number | null };

/** GET /api/v1/tournois */
export type AnnuaireTournois = Page & {
  tournois: LigneTournoi[];
  filtres: {
    jeux: JeuCite[];
    departements: DepartementCite[];
    /** `lieu`, `communaute` : ceux appliqués */
    lieu: { slug: string; nom: string } | null;
    communaute: { slug: string; nom: string } | null;
  };
};

export type LigneTournoi = {
  slug: string;
  nom: string;
  langue: Langue;
  /** AAAA-MM-JJ */
  debut: string;
  fin: string;
  statut: StatutTournoi;
  label: LabelTournoi;
  categorie: CategorieTournoi;
  jeux: JeuCite[];
  /** null : épreuves de formats différents */
  format: FormatEpreuve | null;
  en_ligne: boolean;
  lieu: string;
  departement: DepartementCite | null;
  inscrits: number;
  /** null : sans limite, ou plusieurs jeux */
  places: number | null;
  /** Seulement tant qu'elle est à venir */
  ouverture: string | null;
};

export type CriteresTournois = {
  q?: string;
  jeu?: string[];
  statut?: StatutTournoi;
  label?: 'officiel' | 'communautaire';
  categorie?: CategorieTournoi;
  departement?: string;
  periode?: '30-jours' | '3-mois' | 'saison';
  lieu?: string;
  communaute?: string;
  tri?: 'participants' | 'nom';
  sens?: 'asc' | 'desc';
  page?: number;
};

/** L'annuaire des tournois, filtré par l'API, pour le code exécuté sur le serveur. */
export async function lireAnnuaireTournois(
  criteres: CriteresTournois,
  langue: Langue,
): Promise<{ etat: 'ok'; annuaire: AnnuaireTournois } | { etat: 'indisponible' }> {
  const chemin = '/api/v1/tournois';
  // Seul le chemin demandé est écrit : jamais la recherche saisie
  const debut = `Tournois indisponibles : ${chemin} :`;
  const { page, jeu, ...filtres } = criteres;
  const client = api();
  try {
    const { data, response } = await client.GET(chemin, {
      params: {
        query: { ...filtres, jeu: jeu?.length ? jeu : undefined, page: page ? String(page) : undefined, langue },
      },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 200 && data) return { etat: 'ok', annuaire: data };
    console.error(`${debut} statut ${response.status}`);
  } catch (erreur) {
    console.error(debut, erreur);
  }
  return { etat: 'indisponible' };
}
