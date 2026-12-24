import { type Langue, localiser } from '@/i18n/langues';
import { type ClePage, PAGES } from './navigation';

/** Adresse d'une page, ou d'une de ses fiches ; `undefined` tant que le registre ne la déclare pas disponible. */
export function adresseDisponible(cle: ClePage, langue: Langue, slug?: string): string | undefined {
  const { chemin, disponible } = PAGES[cle];
  if (!disponible) return undefined;
  return localiser(langue, slug ? `${chemin}/${slug}` : chemin);
}
