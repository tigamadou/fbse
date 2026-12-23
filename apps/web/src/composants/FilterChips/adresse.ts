/** Forme des `searchParams` d'une page. */
export type Parametres = Record<string, string | string[] | undefined>;

export function premiere(parametres: Parametres, nom: string): string | undefined {
  return [parametres[nom] ?? []].flat()[0];
}

/** `chemin` avec les paramètres de la page, modifiés par `changements` : `null` en supprime un. */
export function adresseAvec(
  chemin: string,
  parametres: Parametres,
  changements: Record<string, string | string[] | null> = {},
): string {
  const recherche = new URLSearchParams();
  // L'étalement garde l'ordre des paramètres déjà présents
  for (const [nom, valeur] of Object.entries({ ...parametres, ...changements })) {
    for (const v of [valeur ?? []].flat()) recherche.append(nom, v);
  }
  const requete = recherche.toString();
  return requete ? `${chemin}?${requete}` : chemin;
}
