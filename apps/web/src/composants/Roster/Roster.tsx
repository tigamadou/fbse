import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Adresse, Mois } from '@/api/fiche-joueur';
import type { FicheTeam } from '@/api/fiche-team';
import { choisir } from '@/i18n/dictionnaire';
import ficheTeamEn from '@/i18n/dictionnaires/fiche-team.en';
import ficheTeamFr from '@/i18n/dictionnaires/fiche-team.fr';
import { formaterMois, formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { initiales } from '../Card/initiales';
import { libelleRole } from '../HistoryTable/roles';
import { Photo } from '../Photo/Photo';
import './roster.scss';

type Proprietes = { team: FicheTeam; langue: Langue; adresse: Adresse };

/** Effectif actuel : le nombre de membres, puis une carte par personne affichable, dans l'ordre reçu. */
export function Roster({ team, langue, adresse }: Proprietes): ReactNode {
  const { membres, non_affiches, effectif } = team;
  if (membres === 0) return null;

  const t = choisir(langue, { fr: ficheTeamFr, en: ficheTeamEn });
  // La date est un élément : la phrase est coupée autour d'un repère
  const [avant, apres] = t.depuis('\0').split('\0');
  const depuis = (mois: Mois) => (
    <span className="c-roster__depuis">
      {avant}
      <time dateTime={mois}>{formaterMois(mois, langue)}</time>
      {apres}
    </span>
  );

  return (
    <div className="c-roster">
      <p className="c-roster__nombre">
        {t.membres(formaterNombre(membres, langue), membres, formaterNombre(non_affiches, langue), non_affiches)}
      </p>
      {effectif.length > 0 && (
        <ul role="list" className="c-roster__liste">
          {effectif.map(({ joueur, roles, depuis: mois }) => {
            const href = adresse(joueur.slug);
            return (
              <li key={joueur.slug} className="c-roster__carte">
                <span className="c-roster__avatar" aria-hidden="true">
                  {joueur.image ? <Photo image={joueur.image} sizes="52px" /> : initiales(joueur.pseudo)}
                </span>
                <span className="c-roster__texte">
                  {href ? (
                    <Link className="c-roster__pseudo" href={href} prefetch={false}>
                      {joueur.pseudo}
                    </Link>
                  ) : (
                    <span className="c-roster__pseudo">{joueur.pseudo}</span>
                  )}
                  {joueur.nom && (
                    <>
                      {' '}
                      <span className="c-roster__nom">{joueur.nom}</span>
                    </>
                  )}
                  {roles.map((role, rang) => (
                    <span key={rang} className="c-roster__role">
                      {libelleRole(role, langue)}
                    </span>
                  ))}
                  {depuis(mois)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
