import type { ReactNode } from 'react';
import type { Bracket } from '@/api/bracket';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import type { Langue } from '@/i18n/langues';
import { Affichage } from './Affichage';
import './bracket-display.scss';

type Proprietes = {
  initial: Bracket;
  langue: Langue;
  /** Adresse de l'API, relue toutes les 30 secondes ; sans phase, l'écran suit celle en cours. */
  source: string;
  qr: ReactNode;
  /** Le lien court en clair ; vide, le bloc du QR disparaît avec lui. */
  lien: string;
};

/** Le mode affichage : le bracket d'un tournoi, lisible à dix mètres. */
export function BracketDisplay({ initial, langue, source, qr, lien }: Proprietes): ReactNode {
  const textes = choisir(langue, { fr, en }).affichage;

  return (
    <Affichage
      initial={initial}
      langue={langue}
      source={source}
      acces={
        lien ? (
          <div className="c-bracket-display__acces">
            {qr}
            <p className="c-bracket-display__suivez">{textes.suivez}</p>
            <p className="c-bracket-display__lien">{lien}</p>
          </div>
        ) : null
      }
    />
  );
}
