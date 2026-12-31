import Link from 'next/link';
import type { ReactNode } from 'react';
import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import matchEn from '@/i18n/dictionnaires/match.en';
import matchFr from '@/i18n/dictionnaires/match.fr';
import { formaterHeure } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './match-row.scss';

type Proprietes = {
  langue: Langue;
  camps: [string, string];
  score?: [number, number];
  heure?: Date;
  direct?: boolean;
  /** Donné par l'appelant, jamais déduit du score (forfaits). */
  vainqueur?: 0 | 1;
  /** Au-dessus des camps : numéro, tour, tournoi, date. */
  contexte?: ReactNode;
  /** Adresse déjà localisée de la fiche : le contexte en devient le lien, qui couvre la ligne. */
  adresse?: string;
  /** Sous les camps : forfait, nul, annulation. */
  mention?: string;
  /** Langue du contexte, si elle diffère de celle de la page. */
  lang?: Langue;
};

/** Un match sur une ligne : le vainqueur se lit par la graisse et un texte caché, jamais par la couleur. */
export function MatchRow(props: Proprietes) {
  const { langue, camps, score, heure, direct, vainqueur, contexte, adresse, mention, lang } = props;
  const textes = choisir(langue, { fr: cartesFr, en: cartesEn });
  const camp = (rang: 0 | 1) => {
    const issue = vainqueur === undefined ? '' : vainqueur === rang ? ' is-winner' : ' is-loser';
    return <span className={`c-match-row__camp c-match-row__camp--${rang + 1}${issue}`}>{camps[rang]}</span>;
  };

  return (
    <div className="c-match-row">
      {contexte &&
        (adresse ? (
          <div className="c-match-row__contexte">
            <Link className="c-match-row__lien" href={adresse} prefetch={false}>
              {lang ? <span lang={lang}>{contexte}</span> : contexte}
              <span className="u-sr-only">{choisir(langue, { fr: matchFr, en: matchEn }).affiche(...camps)}</span>
            </Link>
          </div>
        ) : (
          <div className="c-match-row__contexte" lang={lang}>
            {contexte}
          </div>
        ))}
      <div className="c-match-row__grille">
        {direct ? (
          <span className="c-match-row__direct">{textes.direct}</span>
        ) : heure ? (
          <time className="c-match-row__heure" dateTime={heure.toISOString()}>
            {formaterHeure(heure, langue)}
          </time>
        ) : (
          <span className="c-match-row__heure" />
        )}
        {camp(0)}
        <span className="c-match-row__score">
          {score ? (
            `${score[0]} – ${score[1]}`
          ) : (
            <>
              <span aria-hidden="true">–</span>
              <span className="u-sr-only">{textes.contre}</span>
            </>
          )}
        </span>
        {camp(1)}
        {vainqueur !== undefined && <span className="u-sr-only">{`${textes.vainqueur} ${camps[vainqueur]}`}</span>}
      </div>
      {mention && <div className="c-match-row__mention">{mention}</div>}
    </div>
  );
}
