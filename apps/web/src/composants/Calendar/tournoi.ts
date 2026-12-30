import type { TournoiCalendrier } from '@/api/calendrier';
import { choisir } from '@/i18n/dictionnaire';
import calendrierEn from '@/i18n/dictionnaires/calendrier.en';
import calendrierFr from '@/i18n/dictionnaires/calendrier.fr';
import type { Langue } from '@/i18n/langues';
import { formaterJourMois } from './dates';

/** Ce que la grille, le panneau et l'agenda disent de la même façon d'un tournoi. */
export const textesDe = (langue: Langue) => choisir(langue, { fr: calendrierFr, en: calendrierEn });

/** Code du premier jeu, « + n » au-delà ; vide sans jeu. */
export function codeDesJeux({ jeux }: TournoiCalendrier, langue: Langue): string {
  const [premier, ...autres] = jeux;
  if (!premier) return '';
  return autres.length === 0 ? premier.code : `${premier.code} ${textesDe(langue).plus(autres.length)}`;
}

export const langDe = (tournoi: TournoiCalendrier, langue: Langue) =>
  tournoi.langue === langue ? undefined : tournoi.langue;

/** « du 10 octobre au 12 octobre », années dites si elles diffèrent ; vide pour un seul jour. */
export function periodeEntiere({ debut, fin }: TournoiCalendrier, langue: Langue): string {
  if (debut === fin) return '';
  const annees = debut.slice(0, 4) !== fin.slice(0, 4);
  const ecrire = (jour: string) =>
    annees ? `${formaterJourMois(jour, langue)} ${jour.slice(0, 4)}` : formaterJourMois(jour, langue);
  return textesDe(langue).du(ecrire(debut), ecrire(fin));
}
