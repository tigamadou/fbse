import { readFileSync } from 'node:fs';
import type { APIRequestContext } from '@playwright/test';

/**
 * Pages déclarées disponibles. Le conteneur e2e ne voit pas le registre (src/config/navigation.ts) : la liste est
 * tenue dans adresses.json, et src/config/navigation.test.ts échoue dès qu'elle en diffère.
 */
export const ADRESSES_DISPONIBLES: string[] = JSON.parse(
  readFileSync(new URL('./adresses.json', import.meta.url), 'utf8'),
);

/** Adresses, en français et en anglais, qui ne répondent pas 200 sans redirection. */
export async function adressesEnEchec(request: APIRequestContext, chemin: string): Promise<string[]> {
  const echecs: string[] = [];
  for (const adresse of [chemin, chemin === '/' ? '/en' : `/en${chemin}`]) {
    const statut = (await request.get(adresse, { maxRedirects: 0 })).status();
    if (statut !== 200) echecs.push(`${adresse} : ${statut}`);
  }
  return echecs;
}
