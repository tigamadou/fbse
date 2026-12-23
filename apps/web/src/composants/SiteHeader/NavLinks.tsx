'use client';

import { usePathname } from 'next/navigation';
import type { ClePage, Page } from '@/config/navigation';
import { type Langue, decomposer, localiser } from '@/i18n/langues';
import { courant } from './navigation';

type Proprietes = {
  libelle: string;
  liens: Page[];
  libelles: Record<string, string>;
  langue: Langue;
  pages: Record<ClePage, Page>;
  className: string;
};

/** Liens de navigation, qui marquent la page ou la rubrique courante. */
export function NavLinks({ libelle, liens, libelles, langue, pages, className }: Proprietes) {
  const { chemin } = decomposer(usePathname());
  if (liens.length === 0) return null;

  return (
    <nav className={className} aria-label={libelle}>
      <ul role="list" className={`${className}-liste`}>
        {liens.map((lien) => (
          <li key={lien.cle}>
            <a
              className={`${className}-lien`}
              href={localiser(langue, lien.chemin)}
              aria-current={courant(lien, chemin, pages)}
            >
              {libelles[lien.cle]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
