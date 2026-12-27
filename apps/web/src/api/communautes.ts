/** Contrat des pages communautés (spec 3c, § 17) et ses deux lectures. */
import { api } from './client';
import type { DepartementCite, JeuCite } from './annuaires';
import type { TournoiAnnonce, TournoiPasse } from './fiche-jeu';
import type { ImageServie } from './images';
import type { Langue } from '@/i18n/langues';

export type Page = { base: number; total: number; page: number; par_page: number };
export type Rattaches = { nombre: number; a_venir: TournoiAnnonce[]; passes: TournoiPasse[] };
export type LienCree = { prefixe: string; code: string };

export type TypeCommunaute = 'joueurs' | 'feminine' | 'scolaire';
export type LigneCommunaute = {
  slug: string;
  nom: string;
  sigle: string;
  jeux: JeuCite[];
  ville: string | null;
  departement: DepartementCite | null;
  type: TypeCommunaute;
  membres: number;
  /** Liens publiés, dans l'ordre. */
  plateformes: { service: string; nom: string }[];
  lien: LienCree;
};
export type AnnuaireCommunautes = Page & {
  membres: number;
  departements: number;
  communautes: LigneCommunaute[];
  filtres: { jeux: JeuCite[]; villes: string[]; departements: DepartementCite[] };
};
export type FicheCommunaute = Omit<LigneCommunaute, 'plateformes'> & {
  image: ImageServie | null;
  presentation: string;
  langue: Langue;
  creation: number | null;
  lieu: { slug: string; nom: string } | null;
  /** `controle` : AAAA-MM-JJ. Jamais l'adresse du groupe. */
  liens: { service: string; nom: string; precision: string; controle: string }[];
  tournois: Rattaches;
  similaires: LigneCommunaute[];
};

export type CriteresCommunautes = {
  q?: string;
  jeu?: string;
  ville?: string;
  departement?: string;
  type?: TypeCommunaute;
  tri?: 'nom';
  page?: number;
};

/** Écrit la cause avant de rendre « indisponible ». Seul le chemin demandé est écrit : jamais la recherche saisie. */
function indisponible(chemin: string, cause: unknown): { etat: 'indisponible' } {
  const debut = `Communautés indisponibles : ${chemin} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** L'annuaire des communautés, filtré par l'API, pour le code exécuté sur le serveur. */
export async function lireAnnuaireCommunautes(
  criteres: CriteresCommunautes,
): Promise<{ etat: 'ok'; annuaire: AnnuaireCommunautes } | { etat: 'indisponible' }> {
  const chemin = '/api/v1/communautes';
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

/** La fiche d'une communauté dans la langue demandée. */
export async function lireFicheCommunaute(
  slug: string,
  langue: Langue,
): Promise<{ etat: 'ok'; communaute: FicheCommunaute } | { etat: 'introuvable' | 'indisponible' }> {
  // Vérifié avant l'appel : un segment « .. » atteindrait une autre route de l'API
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(slug)) return { etat: 'introuvable' };

  const chemin = `/api/v1/communautes/${slug}`;
  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/communautes/{slug}', {
      params: { path: { slug }, query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return { etat: 'introuvable' };
    return response.status === 200 && data ? { etat: 'ok', communaute: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}
