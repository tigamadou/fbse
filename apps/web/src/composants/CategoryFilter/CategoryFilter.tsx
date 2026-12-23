import Link from 'next/link';
import type { ReactNode } from 'react';
import './category-filter.scss';

type Proprietes = {
  /** Nom de la navigation, déjà traduit */
  libelle: string;
  /** `href` : adresse finale, déjà localisée */
  filtres: { libelle: string; href: string; actif: boolean }[];
};

/** Un filtre à la fois, chacun un lien : partageable et utilisable sans JavaScript. */
export function CategoryFilter({ libelle, filtres }: Proprietes): ReactNode {
  return (
    <nav className="c-category-filter" aria-label={libelle}>
      <ul role="list" className="c-category-filter__liste">
        {filtres.map((filtre) => (
          <li key={filtre.href}>
            {/* Sans préchargement : il pèserait dans le poids de la page */}
            <Link
              className="c-category-filter__lien"
              href={filtre.href}
              scroll={false}
              prefetch={false}
              aria-current={filtre.actif ? 'true' : undefined}
            >
              <span className="c-category-filter__pastille">{filtre.libelle}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
