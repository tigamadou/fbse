import type { ReactNode } from 'react';
import type { FicheMatch, Manche } from '@/api/matchs';
import { nomCamp } from '@/api/matchs-camp';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/match.en';
import fr from '@/i18n/dictionnaires/match.fr';
import type { Langue } from '@/i18n/langues';
import './game-scores.scss';

const AUCUN = '–';

/** Manche par manche : rien sans détail, ni sur un forfait. */
export function GameScores({ match, langue }: { match: FicheMatch; langue: Langue }): ReactNode {
  if (match.detail.length === 0 || match.forfait !== '') return null;
  const textes = choisir(langue, { fr, en });
  const personnages = match.detail.some((manche) => manche.personnages.some(Boolean));

  const gagnant = (manche: Manche, derniere: boolean) => {
    if (manche.vainqueur !== null) return nomCamp(match[manche.vainqueur], langue);
    return derniere && match.etat === 'en-direct' ? textes.manches.enCours : AUCUN;
  };
  const personnage = (manche: Manche, cote: 'a' | 'b') => {
    const nom = manche.personnages[cote === 'a' ? 0 : 1];
    const gras = nom && manche.vainqueur === cote ? ' is-winner' : '';
    return (
      <td className={`c-game-scores__personnage${gras}`} role="cell" key={cote}>
        {nom || AUCUN}
      </td>
    );
  };

  return (
    <table className={`c-game-scores${personnages ? ' c-game-scores--personnages' : ''}`} role="table">
      <caption className="u-sr-only">{textes.manches.legende}</caption>
      <thead className="c-game-scores__entete" role="rowgroup">
        <tr role="row">
          <th className="c-game-scores__manche" scope="col" role="columnheader">
            {textes.manches.manche}
          </th>
          {personnages &&
            (['a', 'b'] as const).map((cote) => (
              <th key={cote} scope="col" role="columnheader">
                {textes.manches.personnages(nomCamp(match[cote], langue))}
              </th>
            ))}
          <th className="c-game-scores__score" scope="col" role="columnheader">
            {textes.manches.score}
          </th>
          <th className="c-game-scores__gagnant" scope="col" role="columnheader">
            {textes.manches.gagnant}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {match.detail.map((manche, i) => (
          <tr className="c-game-scores__ligne" role="row" key={manche.ordre}>
            <th className="c-game-scores__manche" scope="row" role="rowheader">
              {textes.mancheN(manche.ordre)}
            </th>
            {personnages && (['a', 'b'] as const).map((cote) => personnage(manche, cote))}
            <td className="c-game-scores__score" role="cell">
              {manche.score ? `${manche.score[0]} – ${manche.score[1]}` : AUCUN}
            </td>
            <td className="c-game-scores__gagnant" role="cell">
              {gagnant(manche, i === match.detail.length - 1)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
