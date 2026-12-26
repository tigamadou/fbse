import type { ReactNode } from 'react';
import type { Liste } from '@/api/annuaires';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import { localiser } from '@/i18n/langues';
import { adresseAvec } from '../FilterChips/adresse';
import './alphabet-index.scss';

const LETTRES = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#'];

/** Index de A à Z puis « # » : seule une lettre qui a des résultats, ou la lettre courante, est un lien. */
export function AlphabetIndex({
  langue,
  chemin,
  parametres,
  lettres,
  courante,
}: Liste & { lettres: string[]; courante: string }): ReactNode {
  // Sans aucun lien, la rangée serait un cul-de-sac sans arrêt clavier
  if (!LETTRES.some((lettre) => lettre === courante || lettres.includes(lettre))) return null;
  const textes = choisir(langue, { fr: annuairesFr, en: annuairesEn }).index;

  return (
    <nav className="c-alphabet-index" aria-label={textes.titre}>
      <ul role="list">
        {LETTRES.map((lettre) => {
          const choisie = lettre === courante;
          if (!choisie && !lettres.includes(lettre)) {
            return (
              // Masqué en entier : sinon les lecteurs d'écran annoncent des éléments vides
              <li key={lettre} aria-hidden="true">
                <span className="c-alphabet-index__lettre is-disabled">{lettre}</span>
              </li>
            );
          }
          // La lettre courante la retire ; changer de lettre ramène à la première page
          const changements = { lettre: choisie ? null : lettre, page: null };
          const autres = lettre === '#' ? textes.autres : undefined;
          return (
            <li key={lettre}>
              <a
                className="c-alphabet-index__lettre"
                href={localiser(langue, adresseAvec(chemin, parametres, changements))}
                aria-current={choisie ? 'true' : undefined}
                aria-label={choisie ? textes.retirer(lettre) : autres}
              >
                {lettre}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
