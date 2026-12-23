import type { ReactNode } from 'react';
import { choisir } from '@/i18n/dictionnaire';
import listesEn from '@/i18n/dictionnaires/listes.en';
import listesFr from '@/i18n/dictionnaires/listes.fr';
import { type Langue, localiser } from '@/i18n/langues';
import { Button } from '../Button/Button';
import { adresseAvec, type Parametres } from '../FilterChips/adresse';
import './error-state.scss';

type Proprietes = {
  langue: Langue;
  /** Sans préfixe de langue */
  chemin: string;
  parametres: Parametres;
  titre: string;
  explication: string;
  niveau?: 2 | 3;
};

/** Un chargement a échoué. « Réessayer » est un lien vers la même adresse, filtres, tri et page compris. */
export function ErrorState({ langue, chemin, parametres, titre, explication, niveau = 2 }: Proprietes): ReactNode {
  const { reessayer } = choisir(langue, { fr: listesFr, en: listesEn }).erreur;
  const Titre = `h${niveau}` as const;
  return (
    <div className="c-error-state">
      <span className="c-error-state__signe" aria-hidden="true">
        !
      </span>
      <Titre className="c-error-state__titre">{titre}</Titre>
      <p className="c-error-state__explication">{explication}</p>
      <Button href={localiser(langue, adresseAvec(chemin, parametres))}>{reessayer}</Button>
    </div>
  );
}
