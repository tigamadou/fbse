import { api } from './client';
import type { Langue } from '@/i18n/langues';
import type { ImageServie } from './images';

export type TournoiPasse = { slug: string; nom: string; langue: Langue; debut: string; fin: string }; // AAAA-MM-JJ
export type TournoiAnnonce = TournoiPasse & { lieu: string; statut: 'en-cours' | 'a-venir' };

export type FicheJeu = {
  slug: string;
  nom: string;
  code: string;
  actif: boolean;
  editeur: string;
  genre: string;
  presentation: string;
  /** Langue servie du genre et de la présentation, ensemble. */
  langue: Langue;
  format: string;
  plateformes: string[];
  pegi: 3 | 7 | 12 | 16 | 18 | null;
  logo: ImageServie | null;
  banniere: ImageServie | null;
  /** Aperçu de partage. */
  image: ImageServie | null;
  reglement: { format: 'PDF' | 'XLSX'; taille: number; langue_fichier: Langue; adresse: string } | null;
  /** Code vide : aucun lien. */
  lien: { prefixe: string; code: string };
  chiffres: { tournois: number; joueurs: number; teams: number; communautes: number };
  a_venir: TournoiAnnonce[];
  passes: TournoiPasse[];
  communautes: { slug: string; nom: string; membres: number }[];
  teams: { slug: string; nom: string; tag: string; logo: ImageServie | null; ville: string; membres: number }[];
};

export type LectureFicheJeu = { etat: 'ok'; jeu: FicheJeu } | { etat: 'introuvable' | 'indisponible' };

/** Écrit la cause avant de rendre « indisponible ». */
function indisponible(chemin: string, cause: unknown): { etat: 'indisponible' } {
  const debut = `Jeux indisponibles : ${chemin} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** La page d'un jeu ouvert, désactivé compris, pour le code exécuté sur le serveur. */
export async function lireFicheJeu(slug: string, langue: Langue): Promise<LectureFicheJeu> {
  // Vérifié avant l'appel : un segment « .. » atteindrait une autre route de l'API
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(slug)) return { etat: 'introuvable' };

  const chemin = `/api/v1/jeux/${slug}`;
  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/jeux/{slug}', {
      params: { path: { slug }, query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return { etat: 'introuvable' };
    return response.status === 200 && data ? { etat: 'ok', jeu: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}
