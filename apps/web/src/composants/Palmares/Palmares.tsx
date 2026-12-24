import type { ReactNode } from 'react';
import type { Resultat } from '@/api/selections';
import { choisir } from '@/i18n/dictionnaire';
import selectionsEn from '@/i18n/dictionnaires/selections.en';
import selectionsFr from '@/i18n/dictionnaires/selections.fr';
import { formaterMois } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './palmares.scss';

type Proprietes = {
  resultats: Resultat[];
  langue: Langue;
  /** Nomme le joueur ou la sélection, la date à part : pour une page qui mêle plusieurs sélections */
  avecSelection?: boolean;
};

const METAUX: Record<number, string> = { 1: 'or', 2: 'argent', 3: 'bronze' };

/** Résultats dans l'ordre reçu, sans titre ; rien sans résultat. */
export function Palmares({ resultats, langue, avecSelection }: Proprietes): ReactNode {
  if (resultats.length === 0) return null;
  const textes = choisir(langue, { fr: selectionsFr, en: selectionsEn });

  return (
    <ul role="list" className={avecSelection ? 'c-palmares c-palmares--selection' : 'c-palmares'}>
      {resultats.map((resultat, position) => {
        const { rang, mois, joueur } = resultat;
        const metal = METAUX[rang];
        const date = <time dateTime={mois}>{formaterMois(mois, langue)}</time>;

        return (
          // Aucun champ n'identifie un résultat, et la liste n'est jamais réordonnée
          <li key={position} className="c-palmares__ligne">
            {/* Le chiffre dit le rang, le liseré ne fait que le redire */}
            <span
              className={metal ? `c-palmares__rang c-palmares__rang--${metal}` : 'c-palmares__rang'}
              aria-hidden="true"
            >
              {metal ? rang : textes.rang(rang)}
            </span>
            <span className="c-palmares__texte">
              <span className="u-sr-only">{textes.place(rang)}</span>
              <span className="c-palmares__competition" lang={resultat.langue === langue ? undefined : resultat.langue}>
                {resultat.competition}
              </span>
              <span className="c-palmares__detail">
                {avecSelection ? (
                  (joueur ?? textes.selection(resultat.jeu, textes.categories[resultat.categorie]))
                ) : (
                  <>
                    {joueur !== null && `${joueur} · `}
                    {date}
                  </>
                )}
              </span>
            </span>
            {avecSelection && (
              <time className="c-palmares__date" dateTime={mois}>
                {formaterMois(mois, langue)}
              </time>
            )}
          </li>
        );
      })}
    </ul>
  );
}
