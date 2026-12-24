import createClient from 'openapi-fetch';
import type { paths } from './schema';

/** Client typé de l'API, pour le code exécuté sur le serveur. */
export function api() {
  const baseUrl = process.env.API_URL;
  if (!baseUrl) throw new Error("Variable d'environnement API_URL absente");
  return createClient<paths>({ baseUrl, cache: 'no-store' });
}
