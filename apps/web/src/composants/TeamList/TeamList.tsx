import Link from 'next/link';
import type { ReactNode } from 'react';
import type { FicheJeu } from '@/api/fiche-jeu';
import { Photo } from '@/composants/Photo/Photo';
import { choisir } from '@/i18n/dictionnaire';
import ficheJeuEn from '@/i18n/dictionnaires/fiche-jeu.en';
import ficheJeuFr from '@/i18n/dictionnaires/fiche-jeu.fr';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './team-list.scss';

type Proprietes = {
  teams: FicheJeu['teams'];
  langue: Langue;
  /** Adresse localisée de la page d'une team ; absente, la vignette n'a pas de lien */
  adresse: (slug: string) => string | undefined;
};

/** Espace insécable : le point ne commence jamais une ligne */
const SEPARATEUR = '\u00a0· ';

/** Teams d'un jeu, dans l'ordre reçu. Sans titre : il est à la page. */
export function TeamList({ teams, langue, adresse }: Proprietes): ReactNode {
  if (teams.length === 0) return null;
  const t = choisir(langue, { fr: ficheJeuFr, en: ficheJeuEn });

  return (
    <ul role="list" className="c-team-list">
      {teams.map(({ slug, nom, tag, logo, ville, membres }) => {
        const href = adresse(slug);
        // Sous un logo, le tag passe dans le détail : il n'est jamais perdu
        // Le nombre ne se sépare pas de son mot au passage à la ligne
        const compte = t.membres(formaterNombre(membres, langue), membres).replace(' ', '\u00a0');
        const detail = [...(logo ? [tag] : []), ville, compte];
        // Les espaces séparent les morceaux dans le nom accessible du lien
        const contenu = (
          <>
            {logo ? (
              <span className="c-team-list__sigle c-team-list__sigle--logo">
                <Photo image={logo} sizes="36px" />
              </span>
            ) : (
              <span className="c-team-list__sigle">{tag}</span>
            )}{' '}
            <span className="c-team-list__texte">
              <span className="c-team-list__nom">{nom}</span>{' '}
              <span className="c-team-list__detail">{detail.join(SEPARATEUR)}</span>
            </span>
          </>
        );

        return (
          <li key={slug}>
            {href ? (
              // Sans préchargement : il pèserait dans le poids de la page
              <Link className="c-team-list__ligne" href={href} prefetch={false}>
                {contenu}
              </Link>
            ) : (
              <div className="c-team-list__ligne">{contenu}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
