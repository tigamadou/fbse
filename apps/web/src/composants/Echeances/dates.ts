import { formaterDate, formaterMois } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';

/** « févr. 2027 » au mois près, « dim. 15 nov. 2026 » au jour près. */
export function formaterEcheance(echeance: { debut: string; precision: 'jour' | 'mois' }, langue: Langue): string {
  const { debut, precision } = echeance;
  if (precision === 'mois') return formaterMois(debut.slice(0, 7), langue);
  // Midi UTC : le jour est le même dans le fuseau du Bénin
  return formaterDate(new Date(`${debut}T12:00:00Z`), langue);
}
