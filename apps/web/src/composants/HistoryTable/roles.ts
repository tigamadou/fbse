import type { RoleTenu } from '@/api/fiche-joueur';
import { choisir } from '@/i18n/dictionnaire';
import ficheJoueurEn from '@/i18n/dictionnaires/fiche-joueur.en';
import ficheJoueurFr from '@/i18n/dictionnaires/fiche-joueur.fr';
import type { Langue } from '@/i18n/langues';

/**
 * « Tekken 8 · capitaine » ; avec `nommerJoueur`, « Joueur · Tekken 8 · capitaine ». Les autres rôles sont toujours
 * nommés, et seul un joueur est capitaine.
 */
export function libelleRole({ role, capitaine, jeu }: RoleTenu, langue: Langue, nommerJoueur = false): string {
  const t = choisir(langue, { fr: ficheJoueurFr, en: ficheJoueurEn }).roles;
  const joueur = role === 'joueur';

  return [(!joueur || nommerJoueur || !jeu) && t[role], jeu?.nom, joueur && capitaine && t.capitaine]
    .filter(Boolean)
    .join(' · ');
}
