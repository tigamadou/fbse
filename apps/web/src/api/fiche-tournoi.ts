import type { DepartementCite, JeuCite, TeamCitee } from './annuaires';
import { api } from './client';
import type { ImageServie } from './images';
import type { Langue } from '@/i18n/langues';

export type Page = { base: number; total: number; page: number; par_page: number };
export type StatutTournoi = 'a-venir' | 'en-cours' | 'termine' | 'annule';
export type LabelTournoi = 'officiel' | 'homologue' | 'communautaire';
export type CategorieTournoi = 'open' | 'feminin' | 'jeunes' | 'veterans';
export type FormatEpreuve = { participants: 'joueurs' | 'teams'; titulaires: number | null };

/** La fiche d'un tournoi. Une date : AAAA-MM-JJ ; un texte absent : chaîne vide. */
export type FicheTournoi = {
  slug: string;
  nom: string;
  langue: Langue;
  debut: string;
  fin: string;
  statut: StatutTournoi;
  label: LabelTournoi;
  categorie: CategorieTournoi;
  en_ligne: boolean;
  lieu: string;
  departement: DepartementCite | null;
  inscrits: number;
  /** Seulement tant qu'elle est à venir. */
  ouverture: string | null;
  /** HH:MM, heure du Bénin. */
  heure: string | null;
  jeux: (JeuCite & FormatEpreuve & { places: number | null; inscrits: number })[];
  image: ImageServie | null;
  /** null : FBSE ; slug et nom vides : communauté non publiée, rien à montrer. */
  organisateur: { slug: string; nom: string } | null;
  /** null aussi si le lieu n'est pas publié : « lieu » garde nom et ville. */
  lieu_accueil: {
    slug: string;
    nom: string;
    ville: string;
    adresse: string;
    latitude: number | null;
    longitude: number | null;
  } | null;
  presentation: string;
  deroule: { titre: string; phrase: string; horaire: string }[];
  reglement: {
    points: string[];
    document: { format: 'PDF' | 'XLSX'; taille: number; langue_fichier: Langue; adresse: string } | null;
  };
  accueil: string;
  materiel: string;
  spectateurs: string;
  age_minimum: number;
  /** Francs CFA ; 0 : gratuite. */
  participation: number;
  /** ISO 8601 avec fuseau. */
  cloture: string | null;
  annulation: string;
  /** Code vide : aucun lien. */
  lien: { prefixe: string; code: string };
};

export type Epreuve = FicheTournoi['jeux'][number];

/** `base` : inscrits ; `total` : affichables. */
export type ParticipantsTournoi = Page & {
  jeu: string;
  format: FormatEpreuve;
  non_affiches: number;
  joueurs: {
    slug: string;
    pseudo: string;
    nom: string | null;
    image: ImageServie | null;
    departement: DepartementCite | null;
    teams: TeamCitee[];
  }[];
  teams: (TeamCitee & {
    logo: ImageServie | null;
    alignes: { slug: string; pseudo: string; nom: string | null }[];
  })[];
};

// Vérifié avant l'appel : un segment « .. » atteindrait une autre route de l'API
const SLUG = /^[A-Za-z0-9_-]{1,200}$/;

/** Écrit la cause avant de rendre « indisponible ». Seul le chemin demandé est écrit : jamais les critères. */
function indisponible(chemin: string, cause: unknown): { etat: 'indisponible' } {
  const debut = `Tournois indisponibles : ${chemin} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** La fiche d'un tournoi, pour le code exécuté sur le serveur. */
export async function lireFicheTournoi(
  slug: string,
  langue: Langue,
): Promise<{ etat: 'ok'; tournoi: FicheTournoi } | { etat: 'introuvable' | 'indisponible' }> {
  if (!SLUG.test(slug)) return { etat: 'introuvable' };

  const chemin = `/api/v1/tournois/${slug}`;
  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/tournois/{slug}', {
      params: { path: { slug }, query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return { etat: 'introuvable' };
    return response.status === 200 && data ? { etat: 'ok', tournoi: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}

/** Une page des participants d'un jeu ; sans `jeu`, le premier de la fiche. */
export async function lireParticipants(
  slug: string,
  criteres: { jeu?: string; page?: number },
  langue: Langue,
): Promise<{ etat: 'ok'; participants: ParticipantsTournoi } | { etat: 'introuvable' | 'indisponible' }> {
  if (!SLUG.test(slug)) return { etat: 'introuvable' };

  const chemin = `/api/v1/tournois/${slug}/participants`;
  const { jeu, page } = criteres;
  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/tournois/{slug}/participants', {
      params: { path: { slug }, query: { jeu, page: page ? String(page) : undefined, langue } },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return { etat: 'introuvable' };
    return response.status === 200 && data
      ? { etat: 'ok', participants: data }
      : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}
