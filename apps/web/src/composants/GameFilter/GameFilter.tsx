import type { ReactNode } from 'react';
import type { JeuCite, Liste } from '@/api/annuaires';
import { choisir } from '@/i18n/dictionnaire';
import tournoisEn from '@/i18n/dictionnaires/tournois.en';
import tournoisFr from '@/i18n/dictionnaires/tournois.fr';
import { localiser } from '@/i18n/langues';
import { adresseAvec } from '../FilterChips/adresse';
import { RangeeJeux } from './RangeeJeux';
import './game-filter.scss';

type Proprietes = Liste & {
  jeux: JeuCite[];
  /** Adresses des jeux déjà filtrés */
  choisis: string[];
};

/** Puces de jeux : chaque lien ajoute son jeu au paramètre « jeu », ou l'en retire. */
export function GameFilter({ langue, chemin, parametres, jeux, choisis }: Proprietes): ReactNode {
  if (jeux.length === 0) return null;
  const textes = choisir(langue, { fr: tournoisFr, en: tournoisEn }).jeux;
  const demandes = [parametres.jeu ?? []].flat();

  return (
    <RangeeJeux titre={textes.titre}>
      {jeux.map(({ slug, nom, code }) => {
        const choisi = choisis.includes(slug);
        const autres = demandes.filter((valeur) => valeur !== slug);
        // Changer les filtres ramène à la première page
        const adresse = adresseAvec(chemin, parametres, { jeu: choisi ? autres : [...autres, slug], page: null });
        return (
          <li key={slug}>
            <a
              className={choisi ? 'c-game-filter__lien is-active' : 'c-game-filter__lien'}
              href={localiser(langue, adresse)}
              aria-current={choisi ? 'true' : undefined}
            >
              <span className="c-game-filter__code" aria-hidden="true">
                {code}
              </span>
              <span className="c-game-filter__nom">{nom}</span>
              {choisi && (
                <>
                  {' '}
                  <span className="u-sr-only">{textes.retirer}</span>
                </>
              )}
            </a>
          </li>
        );
      })}
    </RangeeJeux>
  );
}
