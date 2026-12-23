'use client';

import { type MouseEvent, type PointerEvent, type ReactNode, useId, useRef, useState } from 'react';
import { Photo } from '@/composants/Photo/Photo';
import { BoutonPause } from '@/defilement/BoutonPause';
import { useDefilement } from '@/defilement/useDefilement';
import { decalage, saute } from './geometrie';
import { balayage } from './gestes';
import { type JeuPret, Panneau, TAILLES, TAILLES_COTE } from './Panneau';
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
  const { courant, parVisiteur, automatique, anime, enPause, aller } = defilement;
  const mode = cote ? 'cote' : automatique ? 'perspective' : 'rangee';
  const perspective = mode === 'perspective';

  // La place d'avant dit quels panneaux changent de bord
  const [pas, setPas] = useState({ courant: 0, precedent: 0 });
  if (pas.courant !== courant) setPas({ courant, precedent: pas.courant });

  // Balayage au doigt ou au stylet : le point de départ, puis le clic que le geste peut encore produire
  const depart = useRef<{ x: number; y: number }>(undefined);
  const balaye = useRef(false);
  const gestes = {
    onPointerDown: (e: PointerEvent) => {
      balaye.current = false;
      depart.current = e.pointerType === 'mouse' ? undefined : { x: e.clientX, y: e.clientY };
    },
    onPointerUp: (e: PointerEvent) => {
      if (!depart.current) return;
      const sens = balayage(e.clientX - depart.current.x, e.clientY - depart.current.y);
      depart.current = undefined;
      if (sens === 0) return;
      balaye.current = true;
      aller(courant + sens);
    },
    onPointerCancel: () => {
      depart.current = undefined;
    },
    // detail vaut 0 au clavier
    onClickCapture: (e: MouseEvent) => {
      if (!balaye.current || e.detail === 0) return;
      balaye.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };

  return (
    <section
      className={`l-section c-games-coverflow is-${mode}`}
      aria-labelledby={id}
      aria-roledescription={perspective ? textes.carrousel : undefined}
      data-anime={anime}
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
          {...(perspective && gestes)}
          {...(mode === 'rangee' && { role: 'region', 'aria-label': textes.liste, tabIndex: 0 })}
        >
          <ul className="c-games-coverflow__piste" role={perspective ? 'presentation' : undefined}>
            {jeux.map((jeu, i) => (
              <Panneau
                key={jeu.slug}
                jeu={jeu}
                tailles={cote ? TAILLES_COTE : TAILLES}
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
            {parVisiteur ? jeux[courant]!.position : ''}
          </p>
        )}
      </div>
    </section>
  );
}
