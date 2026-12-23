import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import type { Langue } from '@/i18n/langues';
import './label.scss';

type Proprietes = { type: 'officiel' | 'communautaire'; langue: Langue; dense?: boolean };

/** Origine d'une compétition : encadrée sur sa fiche, dense en liste. */
export function Label({ type, langue, dense }: Proprietes) {
  const textes = choisir(langue, { fr: cartesFr, en: cartesEn });
  const classes = ['c-label', `c-label--${type}`, dense && 'c-label--dense'].filter(Boolean).join(' ');

  return (
    <span className={classes}>
      {dense && type === 'officiel' && <span className="c-label__point" aria-hidden="true" />}
      {textes[type]}
    </span>
  );
}
