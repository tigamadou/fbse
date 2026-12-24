'use client';

import { type FocusEvent, type PointerEvent, useEffect, useState, useSyncExternalStore } from 'react';

const MOUVEMENT_REDUIT = '(prefers-reduced-motion: reduce)';

function suivreReglage(prevenir: () => void) {
  const requete = window.matchMedia(MOUVEMENT_REDUIT);
  requete.addEventListener('change', prevenir);
  return () => requete.removeEventListener('change', prevenir);
}
const mouvementReduit = () => window.matchMedia(MOUVEMENT_REDUIT).matches;

function suivreOnglet(prevenir: () => void) {
  document.addEventListener('visibilitychange', prevenir);
  return () => document.removeEventListener('visibilitychange', prevenir);
}
const ongletCache = () => document.visibilityState === 'hidden';

const jamais = () => () => {};
const oui = () => true;
const non = () => false;

type Defilement = {
  courant: number;
  aller(n: number): void;
  suivant(): void;
  precedent(): void;
  enPause: boolean;
  basculerPause(): void;
  parVisiteur: boolean;
  automatique: boolean;
  anime: boolean;
  zone: {
    onPointerEnter(e: PointerEvent): void;
    onPointerLeave(e: PointerEvent): void;
    onFocus(e: FocusEvent): void;
    onBlur(e: FocusEvent): void;
  };
};

/**
 * Défilement automatique de `nombre` images, toutes les `duree` millisecondes. `zone` se pose sur l'élément qui les
 * contient : la souris qui le survole et le focus visible à l'intérieur suspendent le défilement.
 */
export function useDefilement({ nombre, duree }: { nombre: number; duree: number }): Defilement {
  // Un nouvel objet à chaque changement, même vers la même image : le minuteur repart
  const [position, setPosition] = useState({ rang: 0, parVisiteur: false });
  const [enPause, setEnPause] = useState(false);
  const [survol, setSurvol] = useState(false);
  const [focus, setFocus] = useState(false);
  const hydrate = useSyncExternalStore(jamais, oui, non);
  const reduit = useSyncExternalStore(suivreReglage, mouvementReduit, non);
  const cache = useSyncExternalStore(suivreOnglet, ongletCache, non);

  if (position.rang > 0 && position.rang >= nombre) setPosition({ rang: 0, parVisiteur: false });

  const automatique = nombre > 1 && hydrate && !reduit;
  const anime = automatique && !enPause && !survol && !focus && !cache;
  const boucler = (rang: number) => (nombre > 0 ? ((rang % nombre) + nombre) % nombre : 0);
  const avancer = (pas: number) => setPosition((p) => ({ rang: boucler(p.rang + pas), parVisiteur: true }));

  useEffect(() => {
    if (!anime) return;
    const minuteur = setTimeout(() => setPosition({ rang: (position.rang + 1) % nombre, parVisiteur: false }), duree);
    return () => clearTimeout(minuteur);
  }, [anime, position, nombre, duree]);

  return {
    courant: position.rang,
    aller: (n: number) => setPosition({ rang: boucler(n), parVisiteur: true }),
    suivant: () => avancer(1),
    precedent: () => avancer(-1),
    enPause,
    basculerPause: () => setEnPause((pause) => !pause),
    parVisiteur: position.parVisiteur,
    automatique,
    anime,
    zone: {
      // Un toucher n'est pas un survol, et le focus qu'il laisse sur un bouton n'est pas visible
      onPointerEnter: (e: PointerEvent) => {
        if (e.pointerType === 'mouse') setSurvol(true);
      },
      onPointerLeave: () => setSurvol(false),
      onFocus: (e: FocusEvent) => setFocus(e.target.matches(':focus-visible')),
      onBlur: (e: FocusEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
      },
    },
  };
}
