import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import type { Langue } from '@/i18n/langues';
import './status.scss';

export const STATUTS = ['a-venir', 'inscriptions-ouvertes', 'en-cours', 'en-direct', 'termine', 'annule'] as const;
export type Statut = (typeof STATUTS)[number];

/** Le statut se lit en toutes lettres : la couleur et la pastille ne portent rien seules. */
export function Status({ statut, langue, surPhoto }: { statut: Statut; langue: Langue; surPhoto?: boolean }) {
  const { statuts } = choisir(langue, { fr: cartesFr, en: cartesEn });
  const classes = ['c-status', `c-status--${statut}`, surPhoto && 'c-status--sur-photo'].filter(Boolean).join(' ');

  return (
    <span className={classes}>
      <span className="c-status__point" aria-hidden="true" />
      {statuts[statut]}
    </span>
  );
}
