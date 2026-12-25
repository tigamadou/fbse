// apps/web/src/composants/GameCard/GameCard.tsx
import type { ReactNode } from 'react';
import type { JeuResume } from '@/api/jeux';
import { Photo } from '@/composants/Photo/Photo';
import { choisir } from '@/i18n/dictionnaire';
import jeuxEn from '@/i18n/dictionnaires/jeux.en';
import jeuxFr from '@/i18n/dictionnaires/jeux.fr';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './game-card.scss';

type Proprietes = {
  jeu: JeuResume;
  langue: Langue;
  /** Absent : la carte n'a aucun lien */
  href?: string;
  niveau?: 2 | 3;
  /** Logo au-dessus de la ligne de flottaison */
  prioritaire?: boolean;
};

/** Espace insécable : le point ne commence jamais une ligne */
const SEPARATEUR = '\u00a0· ';

/** Carte d'un jeu reconnu : logo ou code, nom, éditeur, genre, format, plateformes et nombre de tournois. */
export function GameCard({ jeu, langue, href, niveau = 3, prioritaire }: Proprietes): ReactNode {
  const textes = choisir(langue, { fr: jeuxFr, en: jeuxEn });
  const { nom, code, editeur, genre, format, plateformes, logo, tournois } = jeu;
  const Titre = `h${niveau}` as const;
  const caracteristiques = [
    { cle: 'format', texte: format },
    { cle: 'plateformes', texte: plateformes.join(SEPARATEUR) },
  ].filter(({ texte }) => texte);
  const mot = new Intl.PluralRules(langue).select(tournois) === 'one' ? textes.tournoi : textes.tournois;

  return (
    <article className="c-game-card">
      {/* Le titre vient en premier dans le document ; la feuille de style place le média */}
      <div className="c-game-card__corps">
        <Titre className="c-game-card__titre">
          {href ? (
            <a className="c-game-card__lien" href={href}>
              {nom}
            </a>
          ) : (
            nom
          )}
        </Titre>
        {(editeur || genre) && (
          <p className="c-game-card__origine">
            {editeur}
            {editeur && genre && SEPARATEUR}
            {genre && <span lang={jeu.langue === langue ? undefined : jeu.langue}>{genre}</span>}
          </p>
        )}
        {caracteristiques.length > 0 && (
          <ul role="list" className="c-game-card__caracteristiques" aria-label={textes.caracteristiques}>
            {caracteristiques.map(({ cle, texte }) => (
              <li key={cle} className={`c-game-card__caracteristique c-game-card__caracteristique--${cle}`}>
                {texte}
              </li>
            ))}
          </ul>
        )}
        {tournois > 0 && (
          <p className="c-game-card__tournois">
            <b>{formaterNombre(tournois, langue)}</b> {mot}
          </p>
        )}
      </div>
      <div className="c-game-card__media">
        {logo ? (
          // Décoratif : le titre nomme le jeu
          <Photo
            image={logo}
            sizes="(min-width: 1440px) 450px, (min-width: 1024px) 31vw, 46vw"
            prioritaire={prioritaire}
          />
        ) : (
          <span className="c-game-card__code" aria-hidden="true">
            {code}
          </span>
        )}
        <span className="c-game-card__officiel">
          <span className="c-game-card__point" aria-hidden="true" />
          {textes.officiel}
        </span>
      </div>
    </article>
  );
}
