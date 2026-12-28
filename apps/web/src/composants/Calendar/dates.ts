import type { Langue } from '@/i18n/langues';

const LOCALES: Record<Langue, string> = { fr: 'fr-FR', en: 'en-GB' };

/**
 * Parties d'un jour « AAAA-MM-JJ », lu et écrit en UTC : il ne glisse jamais. La ponctuation est composée ici, pour ne
 * pas dépendre de celle d'ICU.
 */
function parties(jour: string, langue: Langue, options: Intl.DateTimeFormatOptions) {
  const format = new Intl.DateTimeFormat(LOCALES[langue], { ...options, timeZone: 'UTC' });
  const lues = Object.fromEntries(
    format.formatToParts(new Date(`${jour}T00:00:00Z`)).map(({ type, value }) => [type, value]),
  ) as Partial<Record<Intl.DateTimeFormatPartTypes, string>>;
  // « 1er » est le seul rang écrit en français
  if (langue === 'fr' && lues.day === '1') lues.day = '1er';
  return lues;
}

const majuscule = (texte: string) => texte.charAt(0).toUpperCase() + texte.slice(1);

/** « Samedi 10 octobre », « Saturday 10 October » */
export function formaterJour(jour: string, langue: Langue): string {
  const { weekday, day, month } = parties(jour, langue, { weekday: 'long', day: 'numeric', month: 'long' });
  return majuscule(`${weekday} ${day} ${month}`);
}

/** « 10 octobre », « 1er octobre » */
export function formaterJourMois(jour: string, langue: Langue): string {
  const { day, month } = parties(jour, langue, { day: 'numeric', month: 'long' });
  return `${day} ${month}`;
}

/** « Octobre 2026 », d'après « AAAA-MM » */
export function formaterMoisEntier(mois: string, langue: Langue): string {
  const { month, year } = parties(`${mois}-01`, langue, { month: 'long', year: 'numeric' });
  return majuscule(`${month} ${year}`);
}

/** « 10 – 12 oct. », « 28 sept. – 3 oct. » ; les deux années sont écrites si elles diffèrent. */
export function formaterPeriode(debut: string, fin: string, langue: Langue): string {
  const options = { day: 'numeric', month: 'short', year: 'numeric' } as const;
  const d = parties(debut, langue, options);
  const f = parties(fin, langue, options);

  if (d.year !== f.year) return `${d.day} ${d.month} ${d.year} – ${f.day} ${f.month} ${f.year}`;
  const depart = d.month === f.month ? d.day : `${d.day} ${d.month}`;
  return `${depart} – ${f.day} ${f.month}`;
}
