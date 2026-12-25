import Link from 'next/link';
import type { ReactNode } from 'react';
import type { TournoiAnnonce, TournoiPasse } from '@/api/fiche-jeu';
import type { Langue } from '@/i18n/langues';
import { formaterEcheance } from '../Echeances/dates';
import { Status } from '../Status/Status';
import './tournament-list.scss';

type Proprietes = {
  langue: Langue;
  /** `adresses[i]` va avec `tournois[i]`, déjà localisée ; absente, la ligne n'a pas de lien */
  adresses: (string | undefined)[];
} & ({ type: 'a-venir'; tournois: TournoiAnnonce[] } | { type: 'passes'; tournois: TournoiPasse[] });

const Jour = ({ jour, langue }: { jour: string; langue: Langue }): ReactNode => (
  <time dateTime={jour}>{formaterEcheance({ debut: jour, precision: 'jour' }, langue)}</time>
);

/** Les morceaux d'une ligne, séparés par des espaces : le nom accessible du lien reste lisible. */
function Contenu({ tournoi, langue }: { tournoi: TournoiPasse | TournoiAnnonce; langue: Langue }): ReactNode {
  const lang = tournoi.langue === langue ? undefined : tournoi.langue;
  // Seuls les tournois à venir ont un lieu et un statut
  const annonce = 'statut' in tournoi ? tournoi : null;

  return (
    <>
      <span className="c-tournament-list__nom" lang={lang}>
        {tournoi.nom}
      </span>{' '}
      <span className="c-tournament-list__date">
        <Jour jour={tournoi.debut} langue={langue} />
        {tournoi.fin !== tournoi.debut && (
          <>
            {' – '}
            <Jour jour={tournoi.fin} langue={langue} />
          </>
        )}
      </span>
      {annonce && (
        <>
          {annonce.lieu && (
            <>
              {' '}
              <span className="c-tournament-list__lieu" lang={lang}>
                {annonce.lieu}
              </span>
            </>
          )}{' '}
          <span className="c-tournament-list__statut">
            <Status statut={annonce.statut} langue={langue} />
          </span>
        </>
      )}
    </>
  );
}

/** Tournois à venir (rangées) ou passés (cartes), dans l'ordre reçu. Sans titre : il est à la page. */
export function TournamentList({ type, tournois, langue, adresses }: Proprietes): ReactNode {
  if (tournois.length === 0) return null;

  return (
    <ul role="list" className={`c-tournament-list c-tournament-list--${type}`}>
      {tournois.map((tournoi, rang) => {
        // Un tournoi passé ne montre ni lieu ni statut, même s'ils sont transmis
        const { slug, nom, langue: servie, debut, fin } = tournoi;
        const montre = type === 'passes' ? { slug, nom, langue: servie, debut, fin } : tournoi;
        const contenu = <Contenu tournoi={montre} langue={langue} />;
        const adresse = adresses[rang];

        return (
          <li key={slug} className="c-tournament-list__element">
            {adresse ? (
              // Sans préchargement : il pèserait dans le poids de la page
              <Link className="c-tournament-list__ligne" href={adresse} prefetch={false}>
                {contenu}
              </Link>
            ) : (
              <div className="c-tournament-list__ligne">{contenu}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
