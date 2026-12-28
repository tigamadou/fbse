import type { Langue } from '@/i18n/langues';

/** « 09:05 » → « 9 h 05 », insécable, dans les deux langues : l'heure du Bénin ne se calcule pas. */
export function heureDuBenin(heure: string): string {
  const [heures, minutes] = heure.split(':');
  return `${Number(heures)}\u00a0h\u00a0${minutes}`;
}

/** « 20 octobre » / « 20 October ». Bâti et lu en UTC : le jour ne glisse jamais. */
export function jourEtMois(jour: string, langue: Langue): string {
  const texte = new Intl.DateTimeFormat(langue === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${jour}T00:00:00Z`));
  // « Intl » écrit « 1 janvier »
  return langue === 'fr' ? texte.replace(/^1 /, '1er ') : texte;
}
