import Link from 'next/link';
import type { ReactNode } from 'react';
import { type Calendrier, type TournoiCalendrier, tournoisDuJour } from '@/api/calendrier';
import type { Adresse } from '@/api/annuaires';
import type { Langue } from '@/i18n/langues';
import { formaterJourMois, formaterMoisEntier } from './dates';
import { codeDesJeux, langDe, periodeEntiere, textesDe } from './tournoi';
import './calendar.scss';

/** Au-delà, la case renvoie au jour par « + n ». */
const PAR_CASE = 3;

type Proprietes = {
  langue: Langue;
  calendrier: Calendrier;
  /** AAAA-MM-JJ choisi */
  jour: string;
  adresse: Adresse;
  /** Adresse d'un jour, filtres compris */
  adresseJour: (jour: string) => string;
};

function Entree({ tournoi, langue, adresse }: { tournoi: TournoiCalendrier; langue: Langue; adresse: Adresse }) {
  const href = adresse(tournoi.slug);
  const code = codeDesJeux(tournoi, langue);
  const periode = periodeEntiere(tournoi, langue);
  const contenu = (
    <>
      {code && (
        <>
          <span className="c-calendar__code">{code}</span>{' '}
        </>
      )}
      <span className="c-calendar__nom" lang={langDe(tournoi, langue)}>
        {tournoi.nom}
      </span>
      {periode && <span className="u-sr-only"> {periode}</span>}
    </>
  );

  // Sans préchargement : il pèserait dans le poids de la page
  return href ? (
    <Link className="c-calendar__entree" href={href} prefetch={false}>
      {contenu}
    </Link>
  ) : (
    <span className="c-calendar__entree">{contenu}</span>
  );
}

function Case({ jour, ...p }: Proprietes & { jour: string; choisi: boolean }) {
  const { langue, calendrier, choisi, adresse, adresseJour } = p;
  const textes = textesDe(langue);
  const tournois = tournoisDuJour(calendrier, jour);
  const dansLeMois = jour.startsWith(calendrier.mois);
  const aujourdhui = jour === calendrier.aujourdhui;
  const autres = tournois.length - PAR_CASE;

  const jourMois = formaterJourMois(jour, langue);
  const mois = jourMois.slice(jourMois.indexOf(' ') + 1);
  const dit = [
    `${mois}, ${textes.nombre(tournois.length)}`,
    choisi && textes.jourAffiche,
    aujourdhui && textes.aujourdhui.toLocaleLowerCase(langue),
  ]
    .filter(Boolean)
    .join(', ');
  const numero = (
    <>
      <time dateTime={jour}>{Number(jour.slice(8))}</time>
      <span className="u-sr-only"> {dit}</span>
    </>
  );
  const plus = (
    <>
      <span aria-hidden="true">{textes.plus(autres)}</span>
      <span className="u-sr-only">{textes.autres(autres, jourMois)}</span>
    </>
  );
  const classes = [
    'c-calendar__case',
    !dansLeMois && 'is-hors-mois',
    choisi && 'is-choisi',
    aujourdhui && 'is-aujourdhui',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <td className={classes} aria-current={aujourdhui ? 'date' : undefined}>
      <div className="c-calendar__tete">
        {dansLeMois ? (
          <Link
            className="c-calendar__numero"
            href={adresseJour(jour)}
            prefetch={false}
            aria-current={choisi ? 'true' : undefined}
          >
            {numero}
          </Link>
        ) : (
          <span className="c-calendar__numero">{numero}</span>
        )}
        {aujourdhui && (
          <span className="c-calendar__aujourdhui" aria-hidden="true">
            {textes.aujourdhuiCourt}
          </span>
        )}
      </div>
      {tournois.length > 0 && (
        <ul role="list" className="c-calendar__liste">
          {tournois.slice(0, PAR_CASE).map((tournoi) => (
            <li key={tournoi.slug}>
              <Entree tournoi={tournoi} langue={langue} adresse={adresse} />
            </li>
          ))}
        </ul>
      )}
      {autres > 0 &&
        (dansLeMois ? (
          <Link className="c-calendar__plus" href={adresseJour(jour)} prefetch={false}>
            {plus}
          </Link>
        ) : (
          <span className="c-calendar__plus">{plus}</span>
        ))}
    </td>
  );
}

/** Grille du mois, à partir de `lg` ; en dessous, `c-agenda` prend sa place. Le titre du mois est à la page. */
export function Calendar(p: Proprietes): ReactNode {
  const { langue, calendrier, jour: choisi } = p;
  const { jours } = calendrier;
  const semaines = Array.from({ length: jours.length / 7 }, (_, i) => jours.slice(i * 7, i * 7 + 7));

  return (
    <table className="c-calendar">
      <caption className="u-sr-only">{formaterMoisEntier(calendrier.mois, langue)}</caption>
      <thead>
        <tr>
          {textesDe(langue).jours.map(({ court, long }) => (
            <th key={long} scope="col" abbr={long} className="c-calendar__colonne">
              <span aria-hidden="true">{court}</span>
              <span className="u-sr-only">{long}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {semaines.map((semaine) => (
          <tr key={semaine[0]?.jour}>
            {semaine.map(({ jour }) => (
              <Case key={jour} {...p} jour={jour} choisi={jour === choisi && jour.startsWith(calendrier.mois)} />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
