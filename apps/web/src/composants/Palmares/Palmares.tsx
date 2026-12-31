import type { ReactNode } from 'react';
import { libellePlace } from '@/api/resultats-places';
import type { Resultat } from '@/api/selections';
import { choisir } from '@/i18n/dictionnaire';
import selectionsEn from '@/i18n/dictionnaires/selections.en';
import selectionsFr from '@/i18n/dictionnaires/selections.fr';
import { formaterMois } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './palmares.scss';

/** `a` : dernière place d'une place partagée ; `href` : adresse de la compétition. */
type Complements = { a?: number; href?: string };

/** Une ligne sans la sélection : le jeu et la catégorie ne s'y écrivent pas. */
export type ResultatAffiche = Pick<Resultat, 'rang' | 'competition' | 'langue' | 'mois' | 'joueur'> &
  Partial<Pick<Resultat, 'jeu' | 'categorie'>> &
  Complements;

type Proprietes = { langue: Langue } & (
  | {
      /** Nomme le joueur ou la sélection, la date à part : pour une page qui mêle plusieurs sélections */
      avecSelection: true;
      resultats: (Resultat & Complements)[];
    }
  | { avecSelection?: false; resultats: ResultatAffiche[] }
);

const METAUX: Record<number, string> = { 1: 'or', 2: 'argent', 3: 'bronze' };

const estPartagee = ({ rang, a }: ResultatAffiche) => a !== undefined && a > rang;

/** Résultats dans l'ordre reçu, sans titre ; rien sans résultat. */
export function Palmares({ langue, ...liste }: Proprietes): ReactNode {
  if (liste.resultats.length === 0) return null;
  const textes = choisir(langue, { fr: selectionsFr, en: selectionsEn });
  const classes = [
    'c-palmares',
    liste.avecSelection && 'c-palmares--selection',
    liste.resultats.some(estPartagee) && 'c-palmares--partage',
  ];

  const ligne = (resultat: ResultatAffiche, position: number, selection: string | null) => {
    const { rang, a, href, mois, joueur, competition } = resultat;
    const metal = METAUX[rang];
    const partagee = estPartagee(resultat) ? libellePlace(rang, a!, langue) : null;
    const date = <time dateTime={mois}>{formaterMois(mois, langue)}</time>;
    const autreLangue = resultat.langue === langue ? undefined : resultat.langue;

    return (
      // Aucun champ n'identifie un résultat, et la liste n'est jamais réordonnée
      <li key={position} className="c-palmares__ligne">
        {/* Le chiffre dit le rang, le liseré ne fait que le redire */}
        <span
          className={[
            'c-palmares__rang',
            partagee && 'c-palmares__rang--partage',
            metal && `c-palmares__rang--${metal}`,
          ]
            .filter(Boolean)
            .join(' ')}
          aria-hidden="true"
        >
          {partagee?.court ?? (metal ? rang : textes.rang(rang))}
        </span>
        <span className="c-palmares__texte">
          <span className="u-sr-only">{partagee?.long ?? textes.place(rang)}</span>
          {href ? (
            <a className="c-palmares__competition" href={href} lang={autreLangue}>
              {competition}
            </a>
          ) : (
            <span className="c-palmares__competition" lang={autreLangue}>
              {competition}
            </span>
          )}
          <span className="c-palmares__detail">
            {selection ?? (
              <>
                {joueur !== null && `${joueur} · `}
                {date}
              </>
            )}
          </span>
        </span>
        {selection !== null && (
          <time className="c-palmares__date" dateTime={mois}>
            {formaterMois(mois, langue)}
          </time>
        )}
      </li>
    );
  };

  return (
    <ul role="list" className={classes.filter(Boolean).join(' ')}>
      {liste.avecSelection
        ? liste.resultats.map((r, position) =>
            ligne(r, position, r.joueur ?? textes.selection(r.jeu, textes.categories[r.categorie])),
          )
        : liste.resultats.map((r, position) => ligne(r, position, null))}
    </ul>
  );
}
