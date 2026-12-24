import { type ReactNode, useId } from 'react';
import type { Selection } from '@/api/selections';
import { choisir } from '@/i18n/dictionnaire';
import ficheSelectionEn from '@/i18n/dictionnaires/fiche-selection.en';
import ficheSelectionFr from '@/i18n/dictionnaires/fiche-selection.fr';
import type { Langue } from '@/i18n/langues';
import './method-block.scss';

type Proprietes = {
  methode: NonNullable<Selection['methode']>;
  langue: Langue;
  /** Niveau du titre du bloc ; celui des étapes le suit */
  niveau?: 2 | 3;
};

/** Accroche et étapes numérotées. La mention d'un texte non traduit reste à la charge de la page. */
export function MethodBlock({ methode, langue, niveau = 2 }: Proprietes): ReactNode {
  const id = useId();
  const { methode: titre } = choisir(langue, { fr: ficheSelectionFr, en: ficheSelectionEn });
  const Titre = `h${niveau}` as const;
  const Nom = `h${(niveau + 1) as 3 | 4}` as const;
  const lang = methode.langue === langue ? undefined : methode.langue;

  return (
    <section className="c-method-block" aria-labelledby={id}>
      <div className="c-method-block__tete">
        <Titre className="c-method-block__titre" id={id}>
          {titre}
        </Titre>
        <p className="c-method-block__accroche" lang={lang}>
          {methode.accroche}
        </p>
      </div>
      <ol className="c-method-block__etapes" role="list" lang={lang}>
        {methode.etapes.map((etape, position) => (
          // Ni titre ni texte n'est unique par contrat, et la liste n'est jamais réordonnée
          <li key={position} className="c-method-block__etape">
            <span className="c-method-block__numero" aria-hidden="true">
              {position + 1}
            </span>
            <div>
              <Nom className="c-method-block__nom">{etape.titre}</Nom>
              <p className="c-method-block__texte">{etape.texte}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
