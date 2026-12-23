export const LANGUES = ['fr', 'en'] as const;
export type Langue = (typeof LANGUES)[number];
export const LANGUE_DEFAUT: Langue = 'fr';

export function estLangue(valeur: string): valeur is Langue {
  return (LANGUES as readonly string[]).includes(valeur);
}

/** Adresse, dans une langue, d'un chemin écrit sans préfixe : le français n'en a pas. */
export function localiser(langue: Langue, chemin: string): string {
  if (langue === LANGUE_DEFAUT) return chemin;
  return `/${langue}${chemin.replace(/^\/(?=$|[?#])/, '')}`;
}

/** Inverse de `localiser` ; accepte aussi le préfixe « /fr » que voit le serveur après réécriture. */
export function decomposer(chemin: string): { langue: Langue; chemin: string } {
  const [, prefixe = '', reste = ''] = /^\/([^/?#]*)(.*)$/.exec(chemin) ?? [];
  if (!estLangue(prefixe)) return { langue: LANGUE_DEFAUT, chemin };
  return { langue: prefixe, chemin: reste.startsWith('/') ? reste : `/${reste}` };
}
