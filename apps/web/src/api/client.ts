import createClient from 'openapi-fetch';
import type { components, paths } from './schema';

export type Sante = components['schemas']['Sante'];

/** Client typé de l'API, pour le code exécuté sur le serveur. */
export function api() {
  const baseUrl = process.env.API_URL;
  if (!baseUrl) throw new Error("Variable d'environnement API_URL absente");
  return createClient<paths>({ baseUrl, cache: 'no-store' });
}

/** État de l'API, ou `null` si elle ne répond pas dans le délai (en millisecondes). */
export async function lireSante(delai = 3000): Promise<Sante | null> {
  const client = api();
  try {
    // Un 503 porte aussi un état : l'API répond, mais un de ses services est en panne
    const { data, error } = await client.GET('/api/v1/sante', { signal: AbortSignal.timeout(delai) });
    const sante = data ?? error;
    return typeof sante === 'object' && 'statut' in sante ? sante : null;
  } catch {
    return null;
  }
}
