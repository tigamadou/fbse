import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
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
};

/** Un match sur une ligne : le vainqueur se lit par la graisse et un texte caché, jamais par la couleur. */
export function MatchRow({ langue, camps, score, heure, direct, vainqueur }: Proprietes) {
  const textes = choisir(langue, { fr: cartesFr, en: cartesEn });
  const camp = (rang: 0 | 1) => {
    const issue = vainqueur === undefined ? '' : vainqueur === rang ? ' is-winner' : ' is-loser';
    return <span className={`c-match-row__camp c-match-row__camp--${rang + 1}${issue}`}>{camps[rang]}</span>;
  };

  return (
    <div className="c-match-row">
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
    </div>
  );
}
