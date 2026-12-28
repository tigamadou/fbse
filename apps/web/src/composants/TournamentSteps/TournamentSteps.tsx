import type { ReactNode } from 'react';
import type { FicheTournoi } from '@/api/fiche-tournoi';
import type { Langue } from '@/i18n/langues';
import './tournament-steps.scss';

/** Le déroulé d'un tournoi. Sans titre de bloc ni conteneur ; `lang` : celle des textes servis, si autre que la page. */
export function TournamentSteps({ etapes, lang }: { etapes: FicheTournoi['deroule']; lang?: Langue }): ReactNode {
  if (etapes.length === 0) return null;

  return (
    <ol className="c-tournament-steps" role="list" lang={lang}>
      {etapes.map(({ titre, phrase, horaire }, rang) => (
        <li key={rang} className="c-tournament-steps__etape">
          {/* La liste ordonnée dit déjà le rang */}
          <span className="c-tournament-steps__numero" aria-hidden="true">
            {rang + 1}
          </span>
          <div className="c-tournament-steps__texte">
            <h3 className="c-tournament-steps__titre">{titre}</h3>
            {phrase && <p className="c-tournament-steps__phrase">{phrase}</p>}
            {horaire && <p className="c-tournament-steps__horaire">{horaire}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
