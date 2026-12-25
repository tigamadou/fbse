import type { ReactNode } from 'react';
import type { Langue } from '@/i18n/langues';
import { Compteur } from './Compteur';
import './stat-tile.scss';

/** Tuile d'un chiffre clé : « sombre » (défaut) pour un fond sombre, « clair » pour un fond blanc. */
export function StatTile({
  valeur,
  libelle,
  langue,
  ton = 'sombre',
}: {
  valeur: number;
  libelle: string;
  langue: Langue;
  ton?: 'sombre' | 'clair';
}): ReactNode {
  return (
    <p className={ton === 'clair' ? 'c-stat-tile c-stat-tile--clair' : 'c-stat-tile'}>
      <span className="c-stat-tile__valeur">
        <Compteur valeur={valeur} langue={langue} />
      </span>{' '}
      <span className="c-stat-tile__libelle">{libelle}</span>
    </p>
  );
}
