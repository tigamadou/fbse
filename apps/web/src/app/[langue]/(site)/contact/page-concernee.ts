import type { Objet } from '@/composants/ContactForm/etat';

/** Celle du champ et de l'API. */
const LONGUEUR_MAX = 300;

/**
 * Un chemin du site : une seule barre oblique en tête. La barre inverse, les blancs et les caractères de contrôle sont
 * refusés, parce qu'un navigateur peut les lire comme l'adresse d'un autre site.
 */
const CHEMIN_DU_SITE = /^\/(?!\/)[^\\\s\p{C}]*$/u;

/** Valeur de départ de « Page ou profil concerné » : un chemin du site, pour un signalement seulement. */
export function pageConcernee(objet: Objet, page: string | string[] | undefined): string | undefined {
  if (objet !== 'signalement' || typeof page !== 'string') return undefined;
  // La longueur d'abord : l'expression régulière ne lit jamais un texte démesuré
  return page.length <= LONGUEUR_MAX && CHEMIN_DU_SITE.test(page) ? page : undefined;
}
