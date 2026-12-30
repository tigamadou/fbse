import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Adresse, FicheJoueur } from '@/api/fiche-joueur';
import type { LienCourt } from '@/api/liens';
import { choisir } from '@/i18n/dictionnaire';
import ficheJoueurEn from '@/i18n/dictionnaires/fiche-joueur.en';
import ficheJoueurFr from '@/i18n/dictionnaires/fiche-joueur.fr';
import { formaterMois, formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { initiales } from '../Card/initiales';
import { Photo } from '../Photo/Photo';
import { SharePanel } from '../SharePanel/SharePanel';
import './profile-header.scss';

type Proprietes = { joueur: FicheJoueur; langue: Langue; lien: LienCourt | null; adresseTeam: Adresse };

/** En-tête d'un profil, pleine largeur : il porte son propre conteneur et le `h1`. Une donnée absente ne laisse rien. */
export function ProfileHeader({ joueur, langue, lien, adresseTeam }: Proprietes): ReactNode {
  const t = choisir(langue, { fr: ficheJoueurFr, en: ficheJoueurEn });
  const { pseudo, nom, image, departement, teams, jeux, depuis, tournois } = joueur;
  // La date est un élément : la phrase est coupée autour d'un repère
  const [avant, apres] = t.depuisBase('\0').split('\0');

  return (
    <header className="c-profile-header">
      <div className="l-container c-profile-header__contenu">
        <div className="c-profile-header__bandeau" />
        <div className="c-profile-header__avatar" aria-hidden={image ? undefined : true}>
          {image ? (
            <Photo image={image} prioritaire sizes="(min-width: 768px) 136px, 88px" />
          ) : (
            <span>{initiales(pseudo)}</span>
          )}
        </div>
        <div className="c-profile-header__texte">
          <h1 className="c-profile-header__pseudo">{pseudo}</h1>
          {nom && <p className="c-profile-header__nom">{nom}</p>}
          <div className="c-profile-header__details">
            {departement && <p className="c-profile-header__departement">{departement.nom}</p>}
            {teams.length > 0 && (
              <ul role="list" className="c-profile-header__teams" aria-label={t.equipes}>
                {teams.map(({ slug, nom, tag }) => {
                  const href = adresseTeam(slug);
                  const contenu = (
                    <>
                      <span className="c-profile-header__tag" aria-hidden="true">
                        {tag}
                      </span>
                      <span>{nom}</span>
                    </>
                  );
                  return (
                    <li key={slug}>
                      {href ? (
                        <Link className="c-profile-header__team" href={href} prefetch={false}>
                          {contenu}
                        </Link>
                      ) : (
                        <span className="c-profile-header__team">{contenu}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            {tournois.nombre > 0 && (
              <p className="c-profile-header__tournois">
                {t.tournoisJoues(formaterNombre(tournois.nombre, langue), tournois.nombre)}
              </p>
            )}
            <p className="c-profile-header__depuis">
              {avant}
              <time dateTime={depuis}>{formaterMois(depuis, langue)}</time>
              {apres}
            </p>
          </div>
          {jeux.length > 0 && (
            <ul role="list" className="c-profile-header__jeux" aria-label={t.jeux}>
              {jeux.map(({ slug, nom }) => (
                <li key={slug}>{nom}</li>
              ))}
            </ul>
          )}
        </div>
        {lien && (
          <div className="c-profile-header__actions">
            <SharePanel lien={lien} langue={langue} />
          </div>
        )}
      </div>
    </header>
  );
}
