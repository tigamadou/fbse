import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Adresse } from '@/api/fiche-joueur';
import type { TournoiJoue } from '@/api/tournois-joues';
import type { Langue } from '@/i18n/langues';
import { formaterEcheance } from '../Echeances/dates';
import { Status } from '../Status/Status';
import './played-tournaments.scss';

type Proprietes = {
  tournois: TournoiJoue[];
  langue: Langue;
  adresse: Adresse;
};

/** Tournois joués dans l'ordre reçu, sans titre ; rien sans tournoi. */
export function PlayedTournaments({ tournois, langue, adresse }: Proprietes): ReactNode {
  if (tournois.length === 0) return null;

  const jour = (date: string) => (
    <time dateTime={date}>{formaterEcheance({ debut: date, precision: 'jour' }, langue)}</time>
  );
  const nommer = (classe: string, href: string | undefined, texte: string, lang?: Langue) =>
    href ? (
      <Link className={`${classe} c-played-tournaments__lien`} href={href} lang={lang} prefetch={false}>
        {texte}
      </Link>
    ) : (
      <span className={classe} lang={lang}>
        {texte}
      </span>
    );

  return (
    <ul role="list" className="c-played-tournaments">
      {tournois.map(({ slug, nom, langue: servie, debut, fin, statut, jeux }) => (
        <li key={slug} className="c-played-tournaments__ligne">
          <div className="c-played-tournaments__tournoi">
            {nommer('c-played-tournaments__nom', adresse(slug), nom, servie === langue ? undefined : servie)}
            {jeux.length > 0 && (
              <span className="c-played-tournaments__jeux">{jeux.map((jeu) => jeu.nom).join(' · ')}</span>
            )}
          </div>
          <div className="c-played-tournaments__quand">
            <span className="c-played-tournaments__date">
              {jour(debut)}
              {fin !== debut && (
                <>
                  {' – '}
                  {jour(fin)}
                </>
              )}
            </span>
            <Status statut={statut} langue={langue} />
          </div>
        </li>
      ))}
    </ul>
  );
}
