import type { ReactNode } from 'react';
import type { Adresse } from '@/api/annuaires';
import type { ParticipantsTournoi } from '@/api/fiche-tournoi';
import type { ImageServie } from '@/api/images';
import { choisir } from '@/i18n/dictionnaire';
import ficheTournoiEn from '@/i18n/dictionnaires/fiche-tournoi.en';
import ficheTournoiFr from '@/i18n/dictionnaires/fiche-tournoi.fr';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { initiales } from '../Card/initiales';
import { Photo } from '../Photo/Photo';
import './participant-list.scss';

type Proprietes = {
  participants: ParticipantsTournoi;
  langue: Langue;
  adresseJoueur: Adresse;
  adresseTeam: Adresse;
};

/** Décorative : le nom est écrit à côté. */
function Vignette({ image, repli }: { image: ImageServie | null; repli: string }): ReactNode {
  return (
    <span className="c-participant-list__vignette" aria-hidden="true">
      {image ? <Photo image={image} sizes="(min-width: 768px) 52px, 36px" /> : repli}
    </span>
  );
}

/** Un lien si la page est ouverte, le texte seul sinon. */
function nommer(texte: string, adresse: string | undefined): ReactNode {
  return adresse ? <a href={adresse}>{texte}</a> : <span>{texte}</span>;
}

/**
 * Les participants d'un jeu, dans l'ordre reçu : ni numéro, ni titulaires distingués, ni nombre d'alignés, qui diraient
 * où se place un inscrit non affiché. Ni pagination ni filtre : ils sont à la page.
 */
export function ParticipantList({ participants, langue, adresseJoueur, adresseTeam }: Proprietes): ReactNode {
  const { base, non_affiches, format, joueurs, teams } = participants;
  if (base === 0) return null;

  const t = choisir(langue, { fr: ficheTournoiFr, en: ficheTournoiEn }).participants;
  const enTeams = format.participants === 'teams';
  const phrase = enTeams ? t.teamsMasquees : t.masques;

  const cartes = enTeams
    ? teams.map(({ slug, nom, tag, logo, alignes }) => (
        <li key={slug} className="c-participant-list__carte">
          <Vignette image={logo} repli={tag} />
          <div className="c-participant-list__corps">
            <p className="c-participant-list__nom">{nommer(nom, adresseTeam(slug))}</p>
            <p className="c-participant-list__detail">{tag}</p>
            {alignes.length > 0 && (
              <ul className="c-participant-list__alignes" role="list" aria-label={t.alignes}>
                {alignes.map((aligne) => (
                  <li key={aligne.slug}>
                    {nommer(aligne.pseudo, adresseJoueur(aligne.slug))}
                    {aligne.nom && <span className="c-participant-list__detail">{` ${aligne.nom}`}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))
    : joueurs.map((joueur) => (
        <li key={joueur.slug} className="c-participant-list__carte">
          <Vignette image={joueur.image} repli={initiales(joueur.pseudo)} />
          <div className="c-participant-list__corps">
            <p className="c-participant-list__nom">{nommer(joueur.pseudo, adresseJoueur(joueur.slug))}</p>
            {joueur.nom && <p className="c-participant-list__detail">{joueur.nom}</p>}
            {joueur.departement && <p className="c-participant-list__detail">{joueur.departement.nom}</p>}
            {joueur.teams.map((team) => (
              <p key={team.slug} className="c-participant-list__team">
                {nommer(team.nom, adresseTeam(team.slug))}
                <span className="c-participant-list__detail">{` ${team.tag}`}</span>
              </p>
            ))}
          </div>
        </li>
      ));

  return (
    <div className="c-participant-list">
      {cartes.length > 0 && (
        <ul className="c-participant-list__liste" role="list">
          {cartes}
        </ul>
      )}
      {non_affiches > 0 && (
        <p className="c-participant-list__masques">
          {phrase(formaterNombre(base, langue), base, formaterNombre(non_affiches, langue), non_affiches)}
        </p>
      )}
    </div>
  );
}
