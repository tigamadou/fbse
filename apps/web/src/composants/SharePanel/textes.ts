import { choisir } from '@/i18n/dictionnaire';
import partageEn from '@/i18n/dictionnaires/partage.en';
import partageFr from '@/i18n/dictionnaires/partage.fr';
import type { Langue } from '@/i18n/langues';

export type TextesPrefixe = { titre: string; invitation: string };

export function textesPartage(langue: Langue) {
  return choisir(langue, { fr: partageFr, en: partageEn });
}

/** Titre du panneau et invitation propres au préfixe du lien, ou le texte général. */
export function textesDuPrefixe(t: { general: TextesPrefixe; prefixes: object }, prefixe: string): TextesPrefixe {
  const prefixes = t.prefixes as Record<string, TextesPrefixe>;
  return Object.hasOwn(prefixes, prefixe) ? prefixes[prefixe]! : t.general;
}
