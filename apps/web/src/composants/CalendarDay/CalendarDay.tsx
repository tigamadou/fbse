import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Adresse } from '@/api/annuaires';
import type { TournoiCalendrier } from '@/api/calendrier';
import { adresseDisponible } from '@/config/disponibilite';
import type { Langue } from '@/i18n/langues';
import { formaterJour, formaterPeriode } from '../Calendar/dates';
import { codeDesJeux, langDe, textesDe } from '../Calendar/tournoi';
import { Status } from '../Status/Status';
import './calendar-day.scss';

function formatDe({ format }: TournoiCalendrier, langue: Langue): string {
  if (!format) return '';
  const textes = textesDe(langue).format;
  if (format.participants === 'joueurs') return textes.joueurs;
  return format.titulaires === null ? textes.teams : textes.teamsDe(format.titulaires);
}

function Carte({ tournoi, langue, adresse }: { tournoi: TournoiCalendrier; langue: Langue; adresse: Adresse }) {
  const lang = langDe(tournoi, langue);
  const code = codeDesJeux(tournoi, langue);
  const href = adresse(tournoi.slug);
  const format = formatDe(tournoi, langue);
  const periode = tournoi.debut === tournoi.fin ? '' : formaterPeriode(tournoi.debut, tournoi.fin, langue);

  return (
    <li className="c-calendar-day__carte">
      <div className="c-calendar-day__entete">
        {code && (
          <>
            <span className="c-calendar-day__code" aria-hidden="true">
              {code}
            </span>
            <span className="u-sr-only">{tournoi.jeux.map((jeu) => jeu.nom).join(', ')}</span>{' '}
          </>
        )}
        <Status statut={tournoi.statut} langue={langue} />
      </div>
      <p className="c-calendar-day__nom" lang={lang}>
        {href ? (
          // Sans préchargement : il pèserait dans le poids de la page
          <Link href={href} prefetch={false}>
            {tournoi.nom}
          </Link>
        ) : (
          tournoi.nom
        )}
      </p>
      {(tournoi.lieu || format || periode) && (
        // Les séparateurs sont posés par la feuille ; les espaces gardent les mots distincts à la lecture
        <p className="c-calendar-day__detail">
          {tournoi.lieu && <span lang={lang}>{tournoi.lieu}</span>}
          {tournoi.lieu && format && ' '}
          {format && <span>{format}</span>}
          {(tournoi.lieu || format) && periode && ' '}
          {periode && <span>{periode}</span>}
        </p>
      )}
    </li>
  );
}

type Proprietes = {
  langue: Langue;
  /** AAAA-MM-JJ */
  jour: string;
  tournois: TournoiCalendrier[];
  adresse: Adresse;
};

/** Panneau du jour choisi, à partir de `lg` : en dessous, `c-agenda` le remplace. */
export function CalendarDay({ langue, jour, tournois, adresse }: Proprietes): ReactNode {
  const textes = textesDe(langue);
  const contact = adresseDisponible('contact', langue);

  return (
    <section className="c-calendar-day">
      <div className="c-calendar-day__tete">
        <h2 className="c-calendar-day__jour">{formaterJour(jour, langue)}</h2>
        <p className="c-calendar-day__nombre">{textes.nombre(tournois.length)}</p>
      </div>
      {tournois.length === 0 ? (
        <div className="c-calendar-day__vide">
          <p>{textes.jourVide}</p>
          {contact && (
            <Link href={`${contact}?objet=tournoi`} prefetch={false}>
              {textes.organiser}
            </Link>
          )}
        </div>
      ) : (
        <ul role="list">
          {tournois.map((tournoi) => (
            <Carte key={tournoi.slug} tournoi={tournoi} langue={langue} adresse={adresse} />
          ))}
        </ul>
      )}
    </section>
  );
}
