import type { Langue } from '@/i18n/langues';

const LOCALES: Record<Langue, string> = { fr: 'fr-FR', en: 'en-GB' };

/** « 1er juin 2026 », « 24 December 2026 », d'après « AAAA-MM-JJ ». Lu et écrit en UTC : le jour ne glisse jamais. */
export function formaterJour(jour: string, langue: Langue): string {
  const texte = new Intl.DateTimeFormat(LOCALES[langue], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${jour}T00:00:00Z`));

  return langue === 'fr' ? texte.replace(/^1 /, '1er ') : texte;
}
