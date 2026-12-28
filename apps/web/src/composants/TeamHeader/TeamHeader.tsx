import type { ReactNode } from 'react';
import type { Adresse } from '@/api/annuaires';
import type { FicheTeam } from '@/api/fiche-team';
import type { LienCourt } from '@/api/liens';
import { choisir } from '@/i18n/dictionnaire';
import ficheTeamEn from '@/i18n/dictionnaires/fiche-team.en';
import ficheTeamFr from '@/i18n/dictionnaires/fiche-team.fr';
import { formaterMois, formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { Photo } from '../Photo/Photo';
import { SharePanel } from '../SharePanel/SharePanel';
import './team-header.scss';

type Proprietes = {
  team: FicheTeam;
  langue: Langue;
  lien: LienCourt | null;
  /** Absente, ou rendant `undefined` : le club reste du texte. */
  adresseClub?: Adresse;
};

/** En-tête d'une team, pleine largeur : il porte son propre conteneur et le `h1`. Une donnée absente ne laisse rien. */
export function TeamHeader({ team, langue, lien, adresseClub }: Proprietes): ReactNode {
  const t = choisir(langue, { fr: ficheTeamFr, en: ficheTeamEn });
  const { nom, tag, logo, jeux, ville, departement, club, creation, tournois } = team;
  // La date est un élément : la phrase est coupée autour d'un repère
  const [avant, apres] = t.creee('\0').split('\0');
  const hrefClub = club && adresseClub?.(club.slug);
  const [avantClub, apresClub] = t.club('\0').split('\0');

  return (
    <header className="c-team-header">
      <div className="l-container c-team-header__contenu">
        <div className="c-team-header__logo" aria-hidden="true">
          {logo ? (
            <Photo image={logo} prioritaire sizes="(min-width: 768px) 136px, 72px" />
          ) : (
            <span className="c-team-header__repli">{tag}</span>
          )}
        </div>
        <div className="c-team-header__nom">
          <h1 className="c-team-header__titre">{nom}</h1>
          <p className="c-team-header__tag">[{tag}]</p>
        </div>
        <ul role="list" className="c-team-header__infos">
          {jeux.length > 0 && <li>{jeux.map((jeu) => jeu.nom).join(' · ')}</li>}
          <li>{`${ville}, ${departement.nom}`}</li>
          {club && (
            <li>
              {hrefClub ? (
                <>
                  {avantClub}
                  <a className="c-team-header__club" href={hrefClub}>
                    {club.nom}
                  </a>
                  {apresClub}
                </>
              ) : (
                t.club(club.nom)
              )}
            </li>
          )}
          {tournois.nombre > 0 && (
            <li>{t.tournoisJoues(formaterNombre(tournois.nombre, langue), tournois.nombre)}</li>
          )}
          {creation && (
            <li>
              {avant}
              <time dateTime={creation}>{formaterMois(creation, langue)}</time>
              {apres}
            </li>
          )}
        </ul>
        {lien && (
          <div className="c-team-header__actions">
            <SharePanel lien={lien} langue={langue} />
          </div>
        )}
      </div>
    </header>
  );
}
