import type { Langue } from '@/i18n/langues';

const LOCALES: Record<Langue, string> = { fr: 'fr-FR', en: 'en-GB' };

/** Une date « AAAA-MM-JJ » bâtie et lue en UTC : le jour ne glisse jamais, où que soit le serveur. */
const lire = (jour: string) => new Date(`${jour}T00:00:00Z`);

const ecrire = (date: Date, langue: Langue, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(LOCALES[langue], { timeZone: 'UTC', ...options }).format(date);

export function morceaux(
  jour: string,
  langue: Langue,
): { numero: string; semaine: string; mois: string; annee: string } {
  const date = lire(jour);
  return {
    numero: String(date.getUTCDate()),
    semaine: ecrire(date, langue, { weekday: 'short' }),
    mois: ecrire(date, langue, { month: 'short' }),
    annee: String(date.getUTCFullYear()),
  };
}

/** « 20 oct. » */
export function jourCourt(jour: string, langue: Langue): string {
  return ecrire(lire(jour), langue, { day: 'numeric', month: 'short' });
}

/** L'année qu'il est au Bénin. */
export function anneeEnCours(): string {
  return new Intl.DateTimeFormat('en-GB', { year: 'numeric', timeZone: 'Africa/Porto-Novo' }).format(new Date());
}
