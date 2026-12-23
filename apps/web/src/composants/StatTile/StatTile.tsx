import type { ReactNode } from 'react';
import type { Langue } from '@/i18n/langues';
import { Compteur } from './Compteur';
import './stat-tile.scss';

/** Tuile d'un chiffre clé, à poser sur un fond sombre. */
export function StatTile({ valeur, libelle, langue }: { valeur: number; libelle: string; langue: Langue }): ReactNode {
  return (
    <p className="c-stat-tile">
      <span className="c-stat-tile__valeur">
        <Compteur valeur={valeur} langue={langue} />
      </span>{' '}
      <span className="c-stat-tile__libelle">{libelle}</span>
    </p>
  );
}
