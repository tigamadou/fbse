import type { Langue } from '@/i18n/langues';
import type { DepartementCite } from './annuaires';
import { api } from './client';
import type { TournoiAnnonce, TournoiPasse } from './fiche-jeu';
import type { ImageServie } from './images';

// Contrat du § 17 de la spec 3c, écrit à la main ; « lieux.test.ts » le prouve contre le schéma généré.

export type Page = { base: number; total: number; page: number; par_page: number };
export type Rattaches = { nombre: number; a_venir: TournoiAnnonce[]; passes: TournoiPasse[] };
export type LienCree = { prefixe: string; code: string };

export type LigneLieu = {
  slug: string;
  nom: string;
  ville: string;
  departement: DepartementCite;
  capacite: number | null;
  postes: number | null;
  tournois: number;
  photo: PhotoDeLieu | null;
};
export type PhotoDeLieu = { image: ImageServie; description: string; langue: Langue };

export type AnnuaireLieux = Page & {
  /** Départements couverts, sans filtre. */
  departements: number;
  lieux: LigneLieu[];
  filtres: { departements: DepartementCite[]; villes: string[]; equipements: string[] };
};

/** Textes absents : chaîne vide. `langue` : celle servie pour tous les textes. */
export type FicheLieu = Omit<LigneLieu, 'tournois' | 'photo'> & {
  adresse: string;
  latitude: number | null;
  longitude: number | null;
  homologue: boolean;
  detail_postes: string;
  equipements: string[];
  precision_equipements: string;
  connexion: string;
  accessibilite: string;
  horaires: string;
  langue: Langue;
  photos: PhotoDeLieu[];
  responsable: { nom: string; telephone: string; courriel: string } | null;
  accueille_tournois: boolean;
  tournois: Rattaches;
  lien: LienCree;
};

export type Responsable = NonNullable<FicheLieu['responsable']>;

export type CriteresLieux = {
  q?: string;
  departement?: string;
  ville?: string;
  capacite?: 50 | 100 | 300 | 1000;
  equipement?: string;
  tri?: 'nom';
  page?: number;
};

/** Écrit la cause avant de rendre « indisponible ». Seul le chemin demandé est écrit : jamais la recherche saisie. */
function indisponible(chemin: string, cause: unknown): { etat: 'indisponible' } {
  const debut = `Lieux indisponibles : ${chemin} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** L'annuaire des lieux, filtré par l'API, pour le code exécuté sur le serveur. */
export async function lireAnnuaireLieux(
  criteres: CriteresLieux,
  langue: Langue,
): Promise<{ etat: 'ok'; annuaire: AnnuaireLieux } | { etat: 'indisponible' }> {
  const chemin = '/api/v1/lieux';
  const { capacite, page, ...filtres } = criteres;
  const client = api();
  try {
    const { data, response } = await client.GET(chemin, {
      params: {
        query: {
          ...filtres,
          capacite: capacite ? String(capacite) : undefined,
          page: page ? String(page) : undefined,
          langue,
        },
      },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data ? { etat: 'ok', annuaire: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}

/** La fiche d'un lieu, pour le code exécuté sur le serveur. */
export async function lireFicheLieu(
  slug: string,
  langue: Langue,
): Promise<{ etat: 'ok'; lieu: FicheLieu } | { etat: 'introuvable' | 'indisponible' }> {
  // Vérifié avant l'appel : un segment « .. » atteindrait une autre route de l'API
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(slug)) return { etat: 'introuvable' };

  const chemin = `/api/v1/lieux/${slug}`;
  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/lieux/{slug}', {
      params: { path: { slug }, query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return { etat: 'introuvable' };
    return response.status === 200 && data ? { etat: 'ok', lieu: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}
