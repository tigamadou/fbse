import { api } from './client';
import type { Langue } from '@/i18n/langues';

export type Contact = {
  coordonnees: {
    siege: string;
    courriel: string;
    telephone: string;
    whatsapp: string;
    horaires: string;
    langue: Langue;
    latitude: number | null;
    longitude: number | null;
  } | null;
  questions: { question: string; reponse: string; langue: Langue }[];
};

export type Envoi = {
  objet: 'general' | 'presse' | 'partenariat' | 'affiliation' | 'tournoi' | 'referencement' | 'signalement';
  media?: string;
  page_concernee?: string;
  nom: string;
  courriel: string;
  message: string;
  accord: boolean;
  langue: Langue;
  /** Champ piège. */
  site_web?: string;
};

export type LectureContact = { etat: 'ok'; contact: Contact } | { etat: 'indisponible' };

export type ResultatEnvoi =
  | { etat: 'envoye'; reference: string }
  | { etat: 'refuse'; champs: Record<string, string[]> }
  | { etat: 'limite' }
  | { etat: 'indisponible' };

/**
 * Écrit la cause avant de rendre « indisponible » : le chemin, puis un statut, ou le seul nom de l'erreur et son code.
 * Son message et sa trace peuvent recopier la saisie du visiteur.
 */
function indisponible(chemin: string, cause: unknown): { etat: 'indisponible' } {
  let detail = `statut ${cause}`;
  if (cause instanceof Error) {
    const code = (cause.cause as { code?: unknown } | undefined)?.code;
    detail = [cause.name, code].filter(Boolean).join(' ');
  }
  console.error(`Contact indisponible : ${chemin} : ${detail}`);
  return { etat: 'indisponible' };
}

/** Coordonnées et questions, pour le code exécuté sur le serveur. */
export async function lireContact(langue: Langue): Promise<LectureContact> {
  const chemin = '/api/v1/contact';
  const client = api();
  try {
    const { data, response } = await client.GET(chemin, {
      params: { query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data ? { etat: 'ok', contact: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}

/**
 * Relaie un message à l'API, qui seule le valide. `visiteur` est l'en-tête `X-Forwarded-For` reçu, recopié tel quel :
 * l'API en lit la dernière valeur, posée par Caddy. « envoye » ne suit qu'un 201 porteur d'une référence.
 */
export async function envoyerMessage(envoi: Envoi, visiteur: string | null, client = api()): Promise<ResultatEnvoi> {
  const chemin = '/api/v1/contact/messages';
  try {
    const { data, error, response } = await client.POST(chemin, {
      body: envoi,
      headers: visiteur === null ? {} : { 'X-Forwarded-For': visiteur },
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 201 && data?.reference) return { etat: 'envoye', reference: data.reference };
    if (response.status === 400 && typeof error === 'object' && error !== null) {
      return { etat: 'refuse', champs: error as Record<string, string[]> };
    }
    if (response.status === 429) return { etat: 'limite' };
    return indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}
