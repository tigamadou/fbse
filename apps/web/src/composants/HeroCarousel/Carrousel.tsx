'use client';

import { type PointerEvent, type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ImageServie } from '@/api/images';
import { Button } from '@/composants/Button/Button';
import { Photo } from '@/composants/Photo/Photo';
import { BoutonPause } from '@/defilement/BoutonPause';
import { useDefilement } from '@/defilement/useDefilement';

export type Diapositive = {
  slug: string;
  categorie: string;
  date: string;
  titre: string;
  chapo: string;
  /** Seulement si l'article n'est pas dans la langue de la page */
  lang?: 'fr' | 'en';
  image: ImageServie | null;
  /** Absente : la page de l'article n'existe pas encore */
  href?: string;
  position: string;
};

export type Libelles = {
  region: string;
  roledescription: string;
  diapositive: string;
  lire: string;
  toutes: string;
  precedent: string;
  suivant: string;
  pause: string;
  reprendre: string;
  /** « {position} : {titre} » */
  annonce: string;
};

type Proprietes = { diapositives: Diapositive[]; toutes?: string; libelles: Libelles };

const DUREE = 6500;
/** La photo suivante est demandée ce temps avant d'être montrée */
const AVANCE = 1500;
/** Écart horizontal, en pixels, à partir duquel un geste du doigt change d'image */
const BALAYAGE = 50;

const sansAbonnement = () => () => {};
const deuxChiffres = (n: number) => String(n).padStart(2, '0');
const avec = (vues: number[], rang: number) => (vues.includes(rang) ? vues : [...vues, rang]);

/** Articles en vedette, un à la fois. Le premier est lisible sans JavaScript ; les commandes viennent ensuite. */
export function Carrousel({ diapositives, toutes, libelles }: Proprietes): ReactNode {
  const nombre = diapositives.length;
  const { courant, aller, suivant, precedent, enPause, basculerPause, parVisiteur, automatique, anime, zone } =
    useDefilement({ nombre, duree: DUREE });
  const hydrate = useSyncExternalStore(
    sansAbonnement,
    () => true,
    () => false,
  );
  const depart = useRef<{ x: number; y: number } | null>(null);

  // Ce que le changement d'image laisse derrière lui, ajusté pendant le rendu, sans effet
  const [etat, setEtat] = useState({
    courant,
    precedent: null as number | null,
    vues: [courant],
    anime,
    reprises: 0,
  });
  if (etat.courant !== courant || etat.anime !== anime) {
    setEtat({
      courant,
      precedent: etat.courant === courant ? etat.precedent : etat.courant,
      vues: avec(etat.vues, courant),
      anime,
      // Le minuteur repart d'une durée entière à chaque reprise : la barre aussi
      reprises: anime && !etat.anime ? etat.reprises + 1 : etat.reprises,
    });
  }

  useEffect(() => {
    if (!anime) return;
    const minuteur = setTimeout(
      () => setEtat((e) => ({ ...e, vues: avec(e.vues, (courant + 1) % nombre) })),
      DUREE - AVANCE,
    );
    return () => clearTimeout(minuteur);
  }, [anime, courant, nombre]);

  const commandes = hydrate && nombre > 1;

  function commencerGeste(e: PointerEvent) {
    depart.current = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY };
  }

  function finirGeste(e: PointerEvent) {
    const debut = depart.current;
    depart.current = null;
    if (!debut || !commandes) return;
    const ecart = e.clientX - debut.x;
    if (Math.abs(ecart) < BALAYAGE || Math.abs(ecart) <= Math.abs(e.clientY - debut.y)) return;
    if (ecart < 0) suivant();
    else precedent();
  }

  const annoncee = parVisiteur ? diapositives[courant] : undefined;
  const [avant, apres] = annoncee ? libelles.annonce.replace('{position}', annoncee.position).split('{titre}') : [];

  return (
    <section
      className={etat.precedent === null ? 'c-hero-carousel' : 'c-hero-carousel has-changed'}
      aria-roledescription={libelles.roledescription}
      aria-label={libelles.region}
      {...zone}
      onPointerDown={commencerGeste}
      onPointerUp={finirGeste}
      onPointerCancel={() => (depart.current = null)}
    >
      {diapositives.map((d, rang) => (
        <div
          key={d.slug}
          className={[
            'c-hero-carousel__diapo',
            rang === courant && 'is-active',
            rang === etat.precedent && rang !== courant && 'is-leaving',
          ]
            .filter(Boolean)
            .join(' ')}
          role="group"
          aria-roledescription={libelles.diapositive}
          aria-label={d.position}
          inert={rang !== courant}
        >
          {etat.vues.includes(rang) && d.image && (
            <Photo image={d.image} sizes="(max-width: 767px) 400px, 100vw" prioritaire={rang === 0} />
          )}
          <div className="c-hero-carousel__contenu l-container">
            <p className="c-hero-carousel__surtitre">
              {d.categorie} · {d.date}
            </p>
            <h2 className="c-hero-carousel__titre" lang={d.lang}>
              {d.titre}
            </h2>
            <p className="c-hero-carousel__texte" lang={d.lang}>
              {d.chapo}
            </p>
            <div className="c-hero-carousel__actions">
              {d.href && (
                <Button href={d.href} taille={48}>
                  {libelles.lire}
                </Button>
              )}
              {toutes && (
                <Button href={toutes} variante="secondaire" taille={48}>
                  {libelles.toutes}
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}
      {/* Toujours là : une région créée en même temps que son texte n'est pas annoncée */}
      <p className="u-sr-only" aria-live="polite">
        {annoncee && (
          <>
            {avant}
            <span lang={annoncee.lang}>{annoncee.titre}</span>
            {apres}
          </>
        )}
      </p>
      {commandes && (
        <div className="c-hero-carousel__commandes l-container">
          <div className="c-hero-carousel__onglets">
            {diapositives.map((d, rang) => (
              <button
                key={d.slug}
                type="button"
                className="c-hero-carousel__onglet"
                aria-current={rang === courant ? 'true' : undefined}
                // Revenir sur l'image affichée relancerait le minuteur sans relancer la barre
                onClick={() => rang !== courant && aller(rang)}
              >
                <span className="c-hero-carousel__numero">{deuxChiffres(rang + 1)}</span>{' '}
                <span className="c-hero-carousel__categorie">{d.categorie}</span>
                {rang === courant && (
                  <span
                    key={`${courant}-${etat.reprises}`}
                    className={[
                      'c-hero-carousel__barre',
                      !automatique && 'is-full',
                      automatique && !anime && 'is-paused',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    aria-hidden="true"
                  />
                )}
              </button>
            ))}
          </div>
          <p className="c-hero-carousel__compteur" aria-hidden="true">
            {deuxChiffres(courant + 1)} / {deuxChiffres(nombre)}
          </p>
          <BoutonPause enPause={enPause} onBascule={basculerPause} libelles={libelles} />
          <div className="c-hero-carousel__fleches">
            <button
              type="button"
              className="c-hero-carousel__fleche"
              aria-label={libelles.precedent}
              onClick={precedent}
            >
              <span aria-hidden="true">←</span>
            </button>
            <button type="button" className="c-hero-carousel__fleche" aria-label={libelles.suivant} onClick={suivant}>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
