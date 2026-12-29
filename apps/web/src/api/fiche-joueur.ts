/** Forme du profil d'un joueur : contrat de la spec 3b, § 18. */
import { api } from './client';
import type { ImageServie } from './images';
import type { Langue } from '@/i18n/langues';
import type { TournoiJoue } from './tournois-joues';

export type JeuCite = { slug: string; nom: string; code: string };
export type TeamCitee = { slug: string; nom: string; tag: string };
export type DepartementCite = { cle: string; nom: string };
/** AAAA-MM */
export type Mois = string;
export type RoleTenu = { role: 'joueur' | 'manager' | 'entraineur'; capitaine: boolean; jeu: JeuCite | null };
export type Periode = { entree: Mois; sortie: Mois | null };

/** Le nombre de tournois joués et les dix derniers. */
export type TournoisDuProfil = { nombre: number; derniers: TournoiJoue[] };

export type FicheJoueur = {
  slug: string;
  pseudo: string;
  /** null : absent ou retenu, sans dire lequel. */
  nom: string | null;
  image: ImageServie | null;
  departement: DepartementCite | null;
  jeux: JeuCite[];
  depuis: Mois;
  teams: TeamCitee[];
  gamertags: { plateforme: string; identifiant: string }[];
  passages: (RoleTenu & Periode & { team: TeamCitee })[];
  tournois: TournoisDuProfil;
  lien: { prefixe: string; code: string };
};

/** Adresse déjà localisée d'un profil ou d'une team ; `undefined` tant que la page n'est pas ouverte : aucun lien. */
export type Adresse = (slug: string) => string | undefined;

/** La fiche d'un joueur affichable, pour le code exécuté sur le serveur. */
export async function lireFicheJoueur(
  slug: string,
  langue: Langue,
): Promise<{ etat: 'ok'; joueur: FicheJoueur } | { etat: 'introuvable' | 'indisponible' }> {
  // Vérifié avant l'appel : un segment « .. » atteindrait une autre route de l'API
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(slug)) return { etat: 'introuvable' };

  const debut = `Joueurs indisponibles : /api/v1/joueurs/${slug} :`;
  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/joueurs/{slug}', {
      params: { path: { slug }, query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return { etat: 'introuvable' };
    if (response.status === 200 && data) return { etat: 'ok', joueur: data };
    console.error(`${debut} statut ${response.status}`);
  } catch (erreur) {
    console.error(debut, erreur);
  }
  return { etat: 'indisponible' };
}
