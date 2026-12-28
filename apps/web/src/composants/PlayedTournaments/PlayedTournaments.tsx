import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Adresse } from '@/api/fiche-joueur';
import type { TournoiJoue } from '@/api/tournois-joues';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import type { Langue } from '@/i18n/langues';
import { formaterEcheance } from '../Echeances/dates';
import { Status } from '../Status/Status';
import './played-tournaments.scss';

type Proprietes = {
  tournois: TournoiJoue[];
  langue: Langue;
  adresse: Adresse;
  /** Absente, ou rendant `undefined` : la team reste du texte. */
  adresseTeam?: Adresse;
};

/** Tournois joués dans l'ordre reçu, sans titre ; rien sans tournoi. */
export function PlayedTournaments({ tournois, langue, adresse, adresseTeam }: Proprietes): ReactNode {
  if (tournois.length === 0) return null;
  const { alignePar } = choisir(langue, { fr: annuairesFr, en: annuairesEn });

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
      {tournois.map(({ slug, nom, langue: servie, debut, fin, statut, jeux, team }) => (
        <li key={slug} className="c-played-tournaments__ligne">
          <div className="c-played-tournaments__tournoi">
            {nommer('c-played-tournaments__nom', adresse(slug), nom, servie === langue ? undefined : servie)}
            {jeux.length > 0 && (
              <span className="c-played-tournaments__jeux">{jeux.map((jeu) => jeu.nom).join(' · ')}</span>
            )}
            {team && (
              <span className="c-played-tournaments__team">
                {`${alignePar} `}
                {nommer('c-played-tournaments__equipe', adresseTeam?.(team.slug), `[${team.tag}] ${team.nom}`)}
              </span>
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
