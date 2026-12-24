import type { Langue } from './langues';

const FUSEAU = 'Africa/Porto-Novo';
const LOCALES: Record<Langue, string> = { fr: 'fr-FR', en: 'en-GB' };

/** « sam. 10 oct. 2026 » */
export function formaterDate(date: Date, langue: Langue): string {
  return new Intl.DateTimeFormat(LOCALES[langue], {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: FUSEAU,
  }).format(date);
}

/** « 9 h 05 » en français, « 09:05 » en anglais */
export function formaterHeure(date: Date, langue: Langue): string {
  const format = new Intl.DateTimeFormat(LOCALES[langue], {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: FUSEAU,
  });
  if (langue !== 'fr') return format.format(date);

  const parties = Object.fromEntries(format.formatToParts(date).map(({ type, value }) => [type, value]));
  // Espaces insécables : l'heure ne se coupe pas en fin de ligne
  return `${Number(parties.hour)}\u00a0h\u00a0${parties.minute}`;
}

export function formaterNombre(nombre: number, langue: Langue): string {
  return new Intl.NumberFormat(LOCALES[langue]).format(nombre);
}

/** « févr. 2027 », d'après « AAAA-MM ». Bâti et lu en UTC : le mois ne glisse jamais. */
export function formaterMois(mois: string, langue: Langue): string {
  return new Intl.DateTimeFormat(LOCALES[langue], { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${mois}-01T00:00:00Z`),
  );
}
