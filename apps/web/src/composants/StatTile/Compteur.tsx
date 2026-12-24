'use client';

import { useEffect, useRef, useState } from 'react';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';

const DUREE = 1800;

/**
 * La valeur finale est rendue par le serveur et lue telle quelle par les lecteurs d'écran ; la partie visible compte
 * de zéro jusqu'à elle, une seule fois, à son entrée dans l'écran.
 */
export function Compteur({ valeur, langue }: { valeur: number; langue: Langue }) {
  const visible = useRef<HTMLSpanElement>(null);
  const [enCours, setEnCours] = useState<number | null>(null);
  const finale = formaterNombre(valeur, langue);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let image = 0;
    let debut: number | undefined;
    const avancer = (instant: number) => {
      debut ??= instant;
      const t = Math.min(1, (instant - debut) / DUREE);
      setEnCours(Math.round(valeur * (1 - (1 - t) ** 3)));
      if (t < 1) image = requestAnimationFrame(avancer);
    };
    const observateur = new IntersectionObserver(
      (entrees) => {
        if (!entrees.some((entree) => entree.isIntersecting)) return;
        observateur.disconnect();
        image = requestAnimationFrame(avancer);
      },
      { threshold: 0 },
    );
    observateur.observe(visible.current!);

    return () => {
      observateur.disconnect();
      cancelAnimationFrame(image);
      setEnCours(null);
    };
  }, [valeur]);

  return (
    <>
      <span className="u-sr-only">{finale}</span>
      <span ref={visible} aria-hidden="true">
        {enCours === null ? finale : formaterNombre(enCours, langue)}
      </span>
    </>
  );
}
