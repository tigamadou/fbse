export type Etat = 'present' | 'introuvable' | 'supprime' | 'indisponible';
export type Cible = { api: string } | { etat: Etat };

const DEMONSTRATION: Record<string, Etat> = { zzzz: 'introuvable', retire: 'supprime', panne: 'indisponible' };

/** `chemin` sans préfixe de langue ; `null` : ce n'est pas une fiche. */
export function cibleFiche(chemin: string): Cible | null {
  const code = /^\/demo\/fiche\/([^/]+)$/.exec(chemin)?.[1];
  return code === undefined ? null : { etat: DEMONSTRATION[code] ?? 'present' };
}
