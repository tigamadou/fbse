import { api } from './client';
import type { Langue } from '@/i18n/langues';

export type LienCourt = {
  prefixe: string;
  code: string;
  /** Adresse complète, `http(s)://` compris. */
  adresse_courte: string;
  page: string;
  titre: string;
  surtitre: string;
  /** Langue réellement servie. */
  langue: Langue;
  /** Lien à trois parties : le service externe vers lequel il redirige. */
  service?: { cle: string; nom: string };
};

export type LectureLien = { etat: 'ok'; lien: LienCourt } | { etat: 'introuvable' | 'supprime' | 'indisponible' };

// Vérifiés avant l'appel : un segment « .. » atteindrait une autre route de l'API
const bienForme = (prefixe: string, code: string) => /^[A-Za-z]$/.test(prefixe) && /^[A-Za-z0-9-]{2,16}$/.test(code);

/** Traduit la réponse de l'API en état ; trois secondes au plus. */
async function traduire(
  appeler: (signal: AbortSignal) => Promise<{ data?: LienCourt; response: Response }>,
): Promise<LectureLien> {
  try {
    const { data, response } = await appeler(AbortSignal.timeout(3000));
    if (response.status === 404) return { etat: 'introuvable' };
    if (response.status === 410) return { etat: 'supprime' };
    return response.status === 200 && data ? { etat: 'ok', lien: data } : { etat: 'indisponible' };
  } catch {
    return { etat: 'indisponible' };
  }
}

/** Lien court lu dans l'API, pour le code exécuté sur le serveur. */
export async function lireLien(prefixe: string, code: string, langue: Langue): Promise<LectureLien> {
  if (!bienForme(prefixe, code)) return { etat: 'introuvable' };

  const client = api();
  return traduire((signal) =>
    client.GET('/api/v1/liens/{prefixe}/{code}', { params: { path: { prefixe, code }, query: { langue } }, signal }),
  );
}

/** Le même pour un lien à trois parties ; l'adresse du service externe n'est pas rendue par l'API. */
export async function lireLienService(
  prefixe: string,
  code: string,
  service: string,
  langue: Langue,
): Promise<LectureLien> {
  if (!bienForme(prefixe, code) || !/^[A-Za-z]{2}$/.test(service)) return { etat: 'introuvable' };

  const client = api();
  return traduire((signal) =>
    client.GET('/api/v1/liens/{prefixe}/{code}/{service}', {
      params: { path: { prefixe, code, service }, query: { langue } },
      signal,
    }),
  );
}
