import { api } from './client';
import type { Langue } from '@/i18n/langues';
import type { ImageServie } from './images';

/** `nom` : nom complet, sinon nom. Texte vide : donnée absente. `tournois` peut valoir 0. */
export type JeuResume = {
  slug: string;
  nom: string;
  code: string;
  editeur: string;
  genre: string;
  /** Langue servie du genre */
  langue: Langue;
  format: string;
  plateformes: string[];
  logo: ImageServie | null;
  tournois: number;
  joueurs: number;
};

export type ListeJeux = { jeux: JeuResume[] };

export type LectureJeux = { etat: 'ok'; jeux: JeuResume[] } | { etat: 'indisponible' };

/** Écrit la cause avant de rendre « indisponible ». */
function indisponible(chemin: string, cause: unknown): { etat: 'indisponible' } {
  const debut = `Jeux indisponibles : ${chemin} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** Les jeux officiels, pour le code exécuté sur le serveur. */
export async function lireJeux(langue: Langue): Promise<LectureJeux> {
  const chemin = '/api/v1/jeux';
  const client = api();
  try {
    const { data, response } = await client.GET(chemin, {
      params: { query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data ? { etat: 'ok', jeux: data.jeux } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}
