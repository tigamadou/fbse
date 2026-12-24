import type { ReactNode } from 'react';
import type { SelectionResume } from '@/api/selections';
import { formaterEcheance } from '@/composants/Echeances/dates';
import { Photo } from '@/composants/Photo/Photo';
import { choisir } from '@/i18n/dictionnaire';
import selectionsEn from '@/i18n/dictionnaires/selections.en';
import selectionsFr from '@/i18n/dictionnaires/selections.fr';
import type { Langue } from '@/i18n/langues';
import './selection-card.scss';

type Proprietes = {
  selection: SelectionResume;
  langue: Langue;
  /** Absent : la carte n'a aucun lien */
  href?: string;
  niveau?: 2 | 3;
};

/** Carte d'une sélection : photo ou code du jeu, titre, total de joueurs et prochaine échéance. */
export function SelectionCard({ selection, langue, href, niveau = 3 }: Proprietes): ReactNode {
  const textes = choisir(langue, { fr: selectionsFr, en: selectionsEn });
  const { jeu, joueurs, image, prochaine } = selection;
  const categorie = textes.categories[selection.categorie];
  const titre = `${jeu.nom} — ${categorie}`;
  const Titre = `h${niveau}` as const;

  return (
    <article className="c-selection-card">
      {/* Le titre vient en premier dans le document ; la feuille de style place le média */}
      <div className="c-selection-card__corps">
        <Titre className="c-selection-card__titre">
          {href ? (
            <a className="c-selection-card__lien" href={href}>
              {titre}
            </a>
          ) : (
            titre
          )}
        </Titre>
        <p className="c-selection-card__categorie">{`${categorie} · ${textes.joueurs(joueurs)}`}</p>
        {prochaine && (
          <div className="c-selection-card__prochaine">
            <p className="c-selection-card__libelle">{textes.prochaine}</p>
            <p className="c-selection-card__echeance">
              <span lang={prochaine.langue === langue ? undefined : prochaine.langue}>{prochaine.nom}</span>
              {' · '}
              <time dateTime={prochaine.precision === 'mois' ? prochaine.debut.slice(0, 7) : prochaine.debut}>
                {formaterEcheance(prochaine, langue)}
              </time>
            </p>
          </div>
        )}
      </div>
      <div className="c-selection-card__media">
        {image ? (
          // Décorative : le titre nomme la sélection
          <Photo
            image={image}
            sizes="(min-width: 1440px) 450px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 96px"
          />
        ) : (
          <span className="c-selection-card__code" aria-hidden="true">
            {jeu.code}
          </span>
        )}
      </div>
    </article>
  );
}
