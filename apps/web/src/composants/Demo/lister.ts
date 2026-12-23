import { existsSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import path from 'node:path';

/** Sous-dossiers qui ont une page : ajouter une démonstration ne touche aucune liste. */
export async function listerComposants(dossier: string): Promise<string[]> {
  const entrees = await readdir(dossier, { withFileTypes: true });
  return entrees
    .filter((entree) => entree.isDirectory() && existsSync(path.join(dossier, entree.name, 'page.tsx')))
    .map((entree) => entree.name)
    .sort();
}
