import type { ReactNode } from 'react';
import { choisir } from '@/i18n/dictionnaire';
import listesEn from '@/i18n/dictionnaires/listes.en';
import listesFr from '@/i18n/dictionnaires/listes.fr';
import { type Langue, localiser } from '@/i18n/langues';
import { adresseAvec, type Parametres } from './adresse';
import './filter-chips.scss';

export type FiltreActif = { parametre: string; valeur: string; libelle: string };

type Proprietes = {
  langue: Langue;
  /** Sans préfixe de langue */
  chemin: string;
  parametres: Parametres;
  filtres: FiltreActif[];
};

/** Les filtres actifs : chaque puce est un lien vers la page sans ce filtre. */
export function FilterChips({ langue, chemin, parametres, filtres }: Proprietes): ReactNode {
  if (filtres.length === 0) return null;
  const textes = choisir(langue, { fr: listesFr, en: listesEn }).filtres;
  // Changer les filtres ramène à la première page
  const adresse = (changements: Record<string, string[] | null>) =>
    localiser(langue, adresseAvec(chemin, parametres, { ...changements, page: null }));

  return (
    <ul role="list" className="c-filter-chips" aria-label={textes.titre}>
      {filtres.map(({ parametre, valeur, libelle }) => (
        <li key={`${parametre}=${valeur}`} className="c-filter-chips__element">
          <a
            className="c-filter-chips__lien"
            href={adresse({ [parametre]: [parametres[parametre] ?? []].flat().filter((v) => v !== valeur) })}
          >
            <span className="c-filter-chips__puce">
              <span className="u-sr-only">{textes.retirer}</span> {libelle}
              <span className="c-filter-chips__croix" aria-hidden="true">
                ×
              </span>
            </span>
          </a>
        </li>
      ))}
      <li className="c-filter-chips__element">
        <a
          className="c-filter-chips__lien"
          href={adresse(Object.fromEntries(filtres.map(({ parametre }) => [parametre, null])))}
        >
          <span className="c-filter-chips__tout">{textes.toutEffacer}</span>
        </a>
      </li>
    </ul>
  );
}
