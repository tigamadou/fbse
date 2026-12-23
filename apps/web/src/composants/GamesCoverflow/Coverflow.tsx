'use client';

import { type ReactNode, useId, useState } from 'react';
import { Photo } from '@/composants/Photo/Photo';
import { BoutonPause } from '@/defilement/BoutonPause';
import { useDefilement } from '@/defilement/useDefilement';
import { decalage, saute } from './geometrie';
import { type JeuPret, Panneau, TAILLES } from './Panneau';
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
  const defilement = useDefilement({ nombre: cote ? 1 : jeux.length, duree: 3800 });
  const { courant, parVisiteur, automatique, enPause, aller } = defilement;
  const mode = cote ? 'cote' : automatique ? 'perspective' : 'rangee';
  const perspective = mode === 'perspective';

  // La place d'avant dit quels panneaux changent de bord
  const [pas, setPas] = useState({ courant: 0, precedent: 0 });
  if (pas.courant !== courant) setPas({ courant, precedent: pas.courant });

  return (
    <section
      className={`l-section c-games-coverflow is-${mode}`}
      aria-labelledby={id}
      aria-roledescription={perspective ? textes.carrousel : undefined}
      {...defilement.zone}
    >
      {perspective && (
        <>
          {jeux.map(
            (jeu, i) =>
              jeu.image && (
                <span
                  key={jeu.slug}
                  className={i === courant ? 'c-games-coverflow__fond is-actif' : 'c-games-coverflow__fond'}
                  aria-hidden="true"
                >
                  <Photo image={jeu.image} sizes={TAILLES} />
                </span>
              ),
          )}
          <span className="c-games-coverflow__ombre" aria-hidden="true" />
        </>
      )}
      <div className="l-container c-games-coverflow__contenu">
        <div className="l-section-head c-games-coverflow__entete">
          <div className="c-games-coverflow__titres">
            <p className="l-section-head__kicker c-games-coverflow__surtitre">{textes.surtitre}</p>
            <h2 className="l-section-head__title" id={id}>
              {textes.titre}
            </h2>
          </div>
          {perspective && (
            <div className="c-games-coverflow__commandes">
              <div className="c-games-coverflow__points" role="group" aria-label={textes.choix}>
                {jeux.map((jeu, i) => (
                  <button
                    key={jeu.slug}
                    type="button"
                    className="c-games-coverflow__point"
                    aria-label={jeu.afficher}
                    aria-current={i === courant || undefined}
                    onClick={() => aller(i)}
                  />
                ))}
              </div>
              <button
                type="button"
                className="c-games-coverflow__fleche"
                aria-label={textes.precedent}
                onClick={defilement.precedent}
              >
                ←
              </button>
              <button
                type="button"
                className="c-games-coverflow__fleche"
                aria-label={textes.suivant}
                onClick={defilement.suivant}
              >
                →
              </button>
              <BoutonPause enPause={enPause} onBascule={defilement.basculerPause} libelles={textes} />
            </div>
          )}
        </div>
        <div
          className="c-games-coverflow__scene"
          {...(mode === 'rangee' && { role: 'region', 'aria-label': textes.liste, tabIndex: 0 })}
        >
          <ul className="c-games-coverflow__piste" role={perspective ? 'presentation' : undefined}>
            {jeux.map((jeu, i) => (
              <Panneau
                key={jeu.slug}
                jeu={jeu}
                perspective={
                  perspective
                    ? {
                        place: decalage(i, courant, jeux.length),
                        saut: saute(i, pas.precedent, pas.courant, jeux.length),
                        diapositive: textes.diapositive,
                        onChoisir: () => aller(i),
                      }
                    : undefined
                }
              />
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
