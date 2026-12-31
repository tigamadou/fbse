import type { ReactNode } from 'react';
import { BracketDisplay } from '@/composants/BracketDisplay/BracketDisplay';
import { Qr } from '@/composants/Qr/Qr';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import { type Langue, localiser } from '@/i18n/langues';
import { CAS, type Cas } from './cas';

export function Salle({ cas, langue }: { cas: Cas; langue: Langue }): ReactNode {
  const nom = choisir(langue, { fr, en }).demo.affichage.qr;

  return (
    <BracketDisplay
      key={cas}
      initial={CAS[cas]()}
      langue={langue}
      source={`${localiser(langue, '/demo/composants/c-bracket-display/source')}?cas=${cas}`}
      qr={<Qr adresse="https://fbse.bj/b/otk3" taille={240} nom={nom} />}
      lien="fbse.bj/b/otk3"
    />
  );
}
