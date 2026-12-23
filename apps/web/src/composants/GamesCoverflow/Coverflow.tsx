'use client';

import { type ReactNode, useId } from 'react';
import { useDefilement } from '@/defilement/useDefilement';
import { type JeuPret, Panneau } from './Panneau';
import './games-coverflow.scss';

export type Textes = {
  surtitre: string;
  titre: string;
  liste: string;
  choix: string;
  precedent: string;
  suivant: string;
  pause: string;
  reprendre: string;
  carrousel: string;
  diapositive: string;
};

/** Le rendu serveur est la rangée à faire défiler ; le navigateur la met en perspective si le mouvement est permis. */
export function Coverflow({ jeux, textes }: { jeux: JeuPret[]; textes: Textes }): ReactNode {
  const id = useId();
  // Moins de trois jeux : côte à côte, sans boucle ni défilement
  const cote = jeux.length < 3;
  const { courant, parVisiteur, automatique } = useDefilement({ nombre: cote ? 1 : jeux.length, duree: 3800 });
  const mode = cote ? 'cote' : automatique ? 'perspective' : 'rangee';

  return (
    <section className={`l-section c-games-coverflow is-${mode}`} aria-labelledby={id}>
      <div className="l-container c-games-coverflow__contenu">
        <div className="l-section-head c-games-coverflow__entete">
          <div className="c-games-coverflow__titres">
            <p className="l-section-head__kicker c-games-coverflow__surtitre">{textes.surtitre}</p>
            <h2 className="l-section-head__title" id={id}>
              {textes.titre}
            </h2>
          </div>
        </div>
        <div
          className="c-games-coverflow__scene"
          {...(mode === 'rangee' && { role: 'region', 'aria-label': textes.liste, tabIndex: 0 })}
        >
          <ul className="c-games-coverflow__piste">
            {jeux.map((jeu) => (
              <Panneau key={jeu.slug} jeu={jeu} />
            ))}
          </ul>
        </div>
        {!cote && (
          <p className="u-sr-only" aria-live="polite">
            {parVisiteur ? jeux[courant].position : ''}
          </p>
        )}
      </div>
    </section>
  );
}
