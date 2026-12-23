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
};

export type LectureLien = { etat: 'ok'; lien: LienCourt } | { etat: 'introuvable' | 'supprime' | 'indisponible' };

/** Lien court lu dans l'API, pour le code exécuté sur le serveur. */
export async function lireLien(prefixe: string, code: string, langue: Langue): Promise<LectureLien> {
  // Vérifiés avant l'appel : un segment « .. » atteindrait une autre route de l'API
  if (!/^[A-Za-z]$/.test(prefixe) || !/^[A-Za-z0-9-]{2,16}$/.test(code)) return { etat: 'introuvable' };

  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/liens/{prefixe}/{code}', {
      params: { path: { prefixe, code }, query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return { etat: 'introuvable' };
    if (response.status === 410) return { etat: 'supprime' };
    return response.status === 200 && data ? { etat: 'ok', lien: data } : { etat: 'indisponible' };
  } catch {
    return { etat: 'indisponible' };
  }
}
