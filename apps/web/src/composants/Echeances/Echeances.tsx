import type { ReactNode } from 'react';
import type { Echeance } from '@/api/selections';
import { choisir } from '@/i18n/dictionnaire';
import selectionsEn from '@/i18n/dictionnaires/selections.en';
import selectionsFr from '@/i18n/dictionnaires/selections.fr';
import type { Langue } from '@/i18n/langues';
import { formaterEcheance } from './dates';
import './echeances.scss';

type Proprietes = {
  echeances: Echeance[];
  langue: Langue;
  /** Nomme les sélections concernées : pour une page qui mêle plusieurs sélections */
  avecSelection?: boolean;
};

/** Échéances dans l'ordre reçu, sans titre ; rien sans échéance. */
export function Echeances({ echeances, langue, avecSelection }: Proprietes): ReactNode {
  if (echeances.length === 0) return null;
  const { categories } = choisir(langue, { fr: selectionsFr, en: selectionsEn });

  return (
    <ul role="list" className={avecSelection ? 'c-echeances c-echeances--selections' : 'c-echeances'}>
      {echeances.map((echeance, position) => {
        const { nom, lieu, debut, precision } = echeance;
        const lang = echeance.langue === langue ? undefined : echeance.langue;
        const noms = avecSelection
          ? echeance.selections.map(({ jeu, categorie }) => `${jeu} ${categories[categorie]}`).join(', ')
          : '';

        return (
          // Aucun champ n'identifie une échéance, et la liste n'est jamais réordonnée
          <li key={position} className="c-echeances__ligne">
            <time className="c-echeances__date" dateTime={precision === 'mois' ? debut.slice(0, 7) : debut}>
              {formaterEcheance(echeance, langue)}
            </time>
            <span className="c-echeances__texte">
              <span className="c-echeances__nom" lang={lang}>
                {nom}
              </span>
              {(lieu || noms) && (
                <span className="c-echeances__detail">
                  {lieu && <span lang={lang}>{lieu}</span>}
                  {lieu && noms && ' · '}
                  {noms}
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
