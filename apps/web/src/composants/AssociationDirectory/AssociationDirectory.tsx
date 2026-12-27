import type { ReactNode } from 'react';
import type { Adresse } from '@/api/annuaires';
import type { LigneAssociation } from '@/api/associations';
import { choisir } from '@/i18n/dictionnaire';
import associationsEn from '@/i18n/dictionnaires/associations.en';
import associationsFr from '@/i18n/dictionnaires/associations.fr';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { Photo } from '../Photo/Photo';
import './association-directory.scss';

type Proprietes = { langue: Langue; associations: LigneAssociation[]; adresse: Adresse };

/** Annuaire des associations. Il ne trie ni ne filtre ; les états vides et le `h1` sont à la page. */
export function AssociationDirectory({ langue, associations, adresse }: Proprietes): ReactNode {
  if (associations.length === 0) return null;
  const textes = choisir(langue, { fr: associationsFr, en: associationsEn });

  return (
    <ul role="list" className="c-association-directory">
      {associations.map(({ slug, nom, sigle, logo, ville, departement, teams }) => {
        const href = adresse(slug);

        return (
          <li key={slug}>
            <article className="c-association-directory__carte">
              <div className="c-association-directory__logo" aria-hidden="true">
                {logo ? (
                  <Photo image={logo} sizes="52px" />
                ) : (
                  <span className="c-association-directory__sigle" aria-hidden="true">
                    {sigle}
                  </span>
                )}
              </div>
              <div className="c-association-directory__corps">
                <h2 className="c-association-directory__nom">
                  {href ? (
                    <a className="c-association-directory__lien" href={href}>
                      {nom}
                    </a>
                  ) : (
                    nom
                  )}
                </h2>
                <p className="c-association-directory__lieu">{`${ville} · ${departement.nom}`}</p>
                {teams > 0 && (
                  <p className="c-association-directory__teams">{textes.teams(formaterNombre(teams, langue), teams)}</p>
                )}
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
