import type { ReactNode } from 'react';
import type { Accueil } from '@/api/contenus';
import { choisir } from '@/i18n/dictionnaire';
import coverflowEn from '@/i18n/dictionnaires/coverflow.en';
import coverflowFr from '@/i18n/dictionnaires/coverflow.fr';
import type { Langue } from '@/i18n/langues';
import { Coverflow } from './Coverflow';

type Proprietes = {
  jeux: Accueil['jeux'];
  langue: Langue;
  /** adresses[i] est la page de jeux[i], déjà localisée ; absente : aucun lien */
  adresses: (string | undefined)[];
};

/** Section « Les jeux officiels » de l'accueil, fond pleine largeur compris. Sans jeu, rien. */
export function GamesCoverflow({ jeux, langue, adresses }: Proprietes): ReactNode {
  if (jeux.length === 0) return null;

  const { afficher, voirPage, position, ...textes } = choisir(langue, { fr: coverflowFr, en: coverflowEn });
  const prets = jeux.map((jeu, i) => ({
    ...jeu,
    adresse: adresses[i],
    afficher: afficher(jeu.nom),
    voirPage: voirPage(jeu.nom),
    position: position(jeu.nom, i + 1, jeux.length),
  }));

  return <Coverflow jeux={prets} textes={textes} />;
}
