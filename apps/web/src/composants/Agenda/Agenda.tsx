import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Adresse } from '@/api/annuaires';
import { type Calendrier, type TournoiCalendrier, tournoisDuJour } from '@/api/calendrier';
import type { Langue } from '@/i18n/langues';
import { formaterJour, formaterPeriode } from '../Calendar/dates';
import { codeDesJeux, langDe, textesDe } from '../Calendar/tournoi';
import { Status } from '../Status/Status';
import './agenda.scss';

function Ligne({ tournoi, langue, adresse }: { tournoi: TournoiCalendrier; langue: Langue; adresse: Adresse }) {
  const lang = langDe(tournoi, langue);
  const code = codeDesJeux(tournoi, langue);
  const href = adresse(tournoi.slug);
  const contenu = (
    <>
      {code && (
        <>
          <span className="c-agenda__code" aria-hidden="true">
            {code}
          </span>
          <span className="u-sr-only">{tournoi.jeux.map((jeu) => jeu.nom).join(', ')}</span>{' '}
        </>
      )}
      <span className="c-agenda__texte">
        <span className="c-agenda__nom" lang={lang}>
          {tournoi.nom}
        </span>{' '}
        <span className="c-agenda__detail">
          {tournoi.lieu && (
            <>
              <span className="c-agenda__lieu" lang={lang}>
                {tournoi.lieu}
              </span>{' '}
            </>
          )}
          <Status statut={tournoi.statut} langue={langue} />
        </span>
        {tournoi.debut !== tournoi.fin && (
          <>
            {' '}
            <span className="c-agenda__periode">{formaterPeriode(tournoi.debut, tournoi.fin, langue)}</span>
          </>
        )}
      </span>
    </>
  );

  // Sans préchargement : il pèserait dans le poids de la page
  return href ? (
    <Link className="c-agenda__ligne" href={href} prefetch={false}>
      {contenu}
    </Link>
  ) : (
    <span className="c-agenda__ligne">{contenu}</span>
  );
}

type Proprietes = {
  langue: Langue;
  calendrier: Calendrier;
  /** AAAA-MM-JJ : premier jour montré */
  depuis: string;
  adresse: Adresse;
};

/** Le mois jour par jour, sous `lg`. Sans jour à montrer, rien : l'état vide est à la page. */
export function Agenda({ langue, calendrier, depuis, adresse }: Proprietes): ReactNode {
  const jours = calendrier.jours
    .filter(({ jour }) => jour.startsWith(calendrier.mois) && jour >= depuis)
    .map(({ jour }) => ({ jour, tournois: tournoisDuJour(calendrier, jour) }))
    .filter(({ tournois }) => tournois.length > 0);
  if (jours.length === 0) return null;

  const textes = textesDe(langue);

  return (
    <ol role="list" className="c-agenda">
      {jours.map(({ jour, tournois }) => (
        <li key={jour}>
          <h2 className="c-agenda__jour">
            <span>{formaterJour(jour, langue)}</span>{' '}
            <span className="c-agenda__nombre">{textes.nombre(tournois.length)}</span>
          </h2>
          <ul role="list">
            {tournois.map((tournoi) => (
              <li key={tournoi.slug} className="c-agenda__element">
                <Ligne tournoi={tournoi} langue={langue} adresse={adresse} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
