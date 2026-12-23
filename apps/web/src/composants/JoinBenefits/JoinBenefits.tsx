import type { ReactNode } from 'react';
import { Button } from '@/composants/Button/Button';
import { choisir } from '@/i18n/dictionnaire';
import accueilCartesEn from '@/i18n/dictionnaires/accueil-cartes.en';
import accueilCartesFr from '@/i18n/dictionnaires/accueil-cartes.fr';
import type { Langue } from '@/i18n/langues';
import { Icone, ICONES } from './icones';
import './join-benefits.scss';

type Proprietes = {
  langue: Langue;
  /** Adresses des deux boutons : absente, le bouton disparaît */
  rejoindre?: string;
  enSavoirPlus?: string;
};

/** Bloc « Pourquoi nous rejoindre » : présentation, six avantages et boutons. */
export function JoinBenefits({ langue, rejoindre, enSavoirPlus }: Proprietes): ReactNode {
  const textes = choisir(langue, { fr: accueilCartesFr, en: accueilCartesEn }).rejoindre;

  return (
    <div className="c-join-benefits">
      <div className="c-join-benefits__intro">
        <p className="c-join-benefits__sur-titre">{textes.surTitre}</p>
        <h2 className="c-join-benefits__titre">{textes.titre}</h2>
        <p className="c-join-benefits__chapo">{textes.chapo}</p>
      </div>
      <ul className="c-join-benefits__liste">
        {(Object.keys(ICONES) as (keyof typeof ICONES)[]).map((cle, rang) => (
          <li key={cle} className="c-join-benefits__avantage">
            <span className="c-join-benefits__icone" aria-hidden="true">
              <Icone nom={cle} />
            </span>
            <span className="c-join-benefits__numero" aria-hidden="true">
              {String(rang + 1).padStart(2, '0')}
            </span>
            <h3 className="c-join-benefits__nom">{textes.avantages[cle].titre}</h3>
            <p className="c-join-benefits__texte">{textes.avantages[cle].texte}</p>
          </li>
        ))}
      </ul>
      {(rejoindre || enSavoirPlus) && (
        <div className="c-join-benefits__actions">
          {rejoindre && (
            <Button href={rejoindre} taille={48}>
              {textes.rejoindre}
            </Button>
          )}
          {enSavoirPlus && (
            <Button href={enSavoirPlus} variante="secondaire" taille={48} className="c-join-benefits__savoir">
              {textes.enSavoirPlus}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
