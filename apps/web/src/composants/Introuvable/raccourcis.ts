import { adresseDisponible } from '@/config/disponibilite';
import type { ClePage } from '@/config/navigation';
import type { Langue } from '@/i18n/langues';

// Spec 2c, § 7 : les quatre premières pages ouvertes de cette liste
const ORDRE: ClePage[] = ['tournois', 'joueurs', 'communautes', 'federation', 'actualites', 'selections', 'contact'];

/** Lit le registre à chaque appel : une page qui ouvre prend sa place d'elle-même. */
export function raccourcis(langue: Langue): { cle: ClePage; href: string }[] {
  return ORDRE.flatMap((cle) => {
    const href = adresseDisponible(cle, langue);
    return href ? [{ cle, href }] : [];
  }).slice(0, 4);
}
