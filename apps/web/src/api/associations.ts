/** Formes de l'annuaire et de la fiche des associations : contrat de la spec 3c, § 17. */
import type { Langue } from '@/i18n/langues';
import type { DepartementCite, JeuCite, TeamCitee } from './annuaires';
import { api } from './client';
import type { ImageServie } from './images';

export type LigneAssociation = {
  slug: string;
  nom: string;
  sigle: string;
  logo: ImageServie | null;
  ville: string;
  departement: DepartementCite;
  /** Nombre de teams du club. */
  teams: number;
};
export type AnnuaireAssociations = {
  base: number;
  total: number;
  page: number;
  par_page: number;
  departements: number;
  associations: LigneAssociation[];
  filtres: { departements: DepartementCite[]; villes: string[]; jeux: JeuCite[] };
};
export type FicheAssociation = Omit<LigneAssociation, 'teams'> & {
  presentation: string;
  /** Langue réellement servie pour la présentation. */
  langue: Langue;
  /** Contacts de l'association, jamais d'une personne ; vides : non communiqués. */
  telephone: string;
  courriel: string;
  site: string;
  teams: (TeamCitee & { logo: ImageServie | null; ville: string; membres: number; jeux: JeuCite[] })[];
};
export type CriteresAssociations = { q?: string; departement?: string; ville?: string; jeu?: string; page?: number };

/** Écrit la cause avant de rendre « indisponible ». Seul le chemin demandé est écrit : jamais la recherche saisie. */
function indisponible(chemin: string, cause: unknown): { etat: 'indisponible' } {
  const debut = `Associations indisponibles : ${chemin} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** L'annuaire des associations, filtré par l'API, pour le code exécuté sur le serveur. */
export async function lireAnnuaireAssociations(
  criteres: CriteresAssociations,
): Promise<{ etat: 'ok'; annuaire: AnnuaireAssociations } | { etat: 'indisponible' }> {
  const chemin = '/api/v1/associations';
  const { page, ...filtres } = criteres;
  const client = api();
  try {
    const { data, response } = await client.GET(chemin, {
      params: { query: { ...filtres, page: page ? String(page) : undefined } },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data ? { etat: 'ok', annuaire: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}

/** La fiche d'une association, pour le code exécuté sur le serveur. */
export async function lireFicheAssociation(
  slug: string,
  langue: Langue,
): Promise<{ etat: 'ok'; association: FicheAssociation } | { etat: 'introuvable' | 'indisponible' }> {
  // Vérifié avant l'appel : un segment « .. » atteindrait une autre route de l'API
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(slug)) return { etat: 'introuvable' };

  const chemin = `/api/v1/associations/${slug}`;
  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/associations/{slug}', {
      params: { path: { slug }, query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return { etat: 'introuvable' };
    return response.status === 200 && data ? { etat: 'ok', association: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}
