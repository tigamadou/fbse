import { api } from './client';
import type { Langue } from '@/i18n/langues';
import type { Bloc } from './contenus';

export type CleLegale = 'mentions-legales' | 'cgu' | 'confidentialite' | 'protection-des-mineurs';

export type VersionLegale = {
  document: CleLegale;
  /** « 0.1 » */
  numero: string;
  /** AAAA-MM-JJ */
  mis_a_jour_le: string;
  provisoire: boolean;
  /** Langue servie */
  langue: Langue;
  introduction: string;
  /** Corps : paragraphes et listes */
  articles: { cle: string; titre: string; corps: Bloc[] }[];
};

export type LectureLegale = { etat: 'ok'; version: VersionLegale } | { etat: 'introuvable' | 'indisponible' };

/** Écrit la cause avant de rendre « indisponible ». */
function indisponible(chemin: string, cause: unknown): { etat: 'indisponible' } {
  const debut = `Document légal indisponible : ${chemin} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** La dernière version publiée d'un document, pour le code exécuté sur le serveur. */
export async function lireLegal(document: CleLegale, langue: Langue): Promise<LectureLegale> {
  const chemin = `/api/v1/legal/${document}`;
  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/legal/{document}', {
      params: { path: { document }, query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return { etat: 'introuvable' };
    return response.status === 200 && data ? { etat: 'ok', version: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}
