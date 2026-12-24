import { api } from './client';
import type { Langue } from '@/i18n/langues';

export type Famille =
  | 'statuts'
  | 'reglement-interieur'
  | 'reglement-sportif'
  | 'reglement-disciplinaire'
  | 'politiques'
  | 'assemblees';

export type Document = {
  famille: Famille;
  titre: string;
  /** Langue du titre réellement servi */
  langue: Langue;
  /** Vide s'il n'y en a pas */
  version: string;
  adopte_le: string;
  format: 'PDF' | 'XLSX';
  /** En octets */
  taille: number;
  langue_fichier: Langue;
  adresse: string;
};

export type Textes = {
  /** Suit le filtre et la recherche */
  total: number;
  /** Comptes sur tous les textes publiés, sans filtre ni recherche */
  familles: { cle: Famille; total: number }[];
  documents: Document[];
};

export type CriteresTextes = { famille?: Famille; q?: string };
export type LectureTextes = { etat: 'ok'; textes: Textes } | { etat: 'indisponible' };

const CHEMIN = '/api/v1/federation/textes';

/** Écrit la cause avant de rendre « indisponible », sans la requête : la saisie n'entre pas dans les journaux. */
function indisponible(cause: unknown): { etat: 'indisponible' } {
  const debut = `Textes indisponibles : ${CHEMIN} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** Les textes publiés, pour le code exécuté sur le serveur. */
export async function lireTextes(criteres: CriteresTextes, langue: Langue): Promise<LectureTextes> {
  const client = api();
  try {
    const { data, response } = await client.GET(CHEMIN, {
      params: { query: { ...criteres, langue } },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data ? { etat: 'ok', textes: data } : indisponible(response.status);
  } catch (erreur) {
    return indisponible(erreur);
  }
}
