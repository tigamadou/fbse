import Link from 'next/link';
import type { ReactNode } from 'react';
import type { FicheJeu } from '@/api/fiche-jeu';
import { choisir } from '@/i18n/dictionnaire';
import ficheJeuEn from '@/i18n/dictionnaires/fiche-jeu.en';
import ficheJeuFr from '@/i18n/dictionnaires/fiche-jeu.fr';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './community-list.scss';

type Proprietes = {
  communautes: FicheJeu['communautes'];
  langue: Langue;
  /** `adresses[i]` va avec `communautes[i]`, déjà localisée ; absente, la ligne n'a pas de lien */
  adresses: (string | undefined)[];
};

/** Communautés d'un jeu, dans l'ordre reçu. Sans titre : il est à la page. */
export function CommunityList({ communautes, langue, adresses }: Proprietes): ReactNode {
  if (communautes.length === 0) return null;
  const t = choisir(langue, { fr: ficheJeuFr, en: ficheJeuEn });

  return (
    <ul role="list" className="c-community-list">
      {communautes.map(({ slug, nom, membres }, rang) => {
        const adresse = adresses[rang];
        // L'espace sépare les deux morceaux dans le nom accessible du lien. Zéro membre déclaré n'est pas affiché
        const contenu = (
          <>
            <span className="c-community-list__nom">{nom}</span>
            {membres > 0 && (
              <>
                {' '}
                <span className="c-community-list__membres">{t.membres(formaterNombre(membres, langue), membres)}</span>
              </>
            )}
          </>
        );

        return (
          <li key={slug}>
            {adresse ? (
              // Sans préchargement : il pèserait dans le poids de la page
              <Link className="c-community-list__ligne" href={adresse} prefetch={false}>
                {contenu}
              </Link>
            ) : (
              <div className="c-community-list__ligne">{contenu}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
