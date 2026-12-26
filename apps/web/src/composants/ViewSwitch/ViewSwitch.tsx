import type { ReactNode } from 'react';
import type { Liste } from '@/api/annuaires';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import { localiser } from '@/i18n/langues';
import { adresseAvec } from '../FilterChips/adresse';
import './view-switch.scss';

export type Vue = 'tableau' | 'cartes';

/** Bascule Tableau / Cartes : deux liens, la vue par défaut en premier et sans paramètre. */
export function ViewSwitch({ langue, chemin, parametres, vue, defaut }: Liste & { vue: Vue; defaut: Vue }): ReactNode {
  const textes = choisir(langue, { fr: annuairesFr, en: annuairesEn }).vue;
  const choix: Vue[] = [defaut, defaut === 'tableau' ? 'cartes' : 'tableau'];

  return (
    <nav className="c-view-switch" aria-label={textes.titre}>
      <ul role="list">
        {choix.map((valeur) => (
          <li key={valeur}>
            <a
              className="c-view-switch__choix"
              href={localiser(
                langue,
                adresseAvec(chemin, parametres, { vue: valeur === defaut ? null : valeur, page: null }),
              )}
              aria-current={valeur === vue ? 'true' : undefined}
            >
              {textes[valeur]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
