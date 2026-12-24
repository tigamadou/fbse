import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';

const UNITES: Record<Langue, { ko: string; mo: string }> = {
  fr: { ko: 'Ko', mo: 'Mo' },
  en: { ko: 'KB', mo: 'MB' },
};

/** Base 1000 : en kilo-octets entiers, puis en méga-octets à une décimale au plus. */
export function formaterTaille(octets: number, langue: Langue): string {
  const { ko, mo } = UNITES[langue];
  // À partir de 999 500 octets, l'arrondi écrirait « 1000 Ko »
  const [nombre, unite] =
    octets < 999_500 ? [Math.max(1, Math.round(octets / 1000)), ko] : [Math.round(octets / 100_000) / 10, mo];
  // Espace insécable : le nombre garde son unité
  return `${formaterNombre(nombre, langue)}\u00a0${unite}`;
}
