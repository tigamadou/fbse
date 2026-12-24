'use client';

import { type ReactNode, useCallback, useState } from 'react';
import './photo.scss';

/**
 * Ne rend une image (`img`) qu'à son entrée dans l'écran, sans l'avance que prend `loading="lazy"`. Sans JavaScript, le
 * `noscript` la montre ; avec, le navigateur le lit comme du texte et ne demande rien. À poser dans une case qui réserve
 * sa taille.
 */
export function ALApproche({ children }: { children: ReactNode }): ReactNode {
  const [approchee, setApprochee] = useState(false);

  const observer = useCallback((attente: HTMLSpanElement) => {
    if (typeof IntersectionObserver === 'undefined') return setApprochee(true);

    const observateur = new IntersectionObserver(
      (entrees) => {
        if (entrees.some((entree) => entree.isIntersecting)) setApprochee(true);
      },
      { rootMargin: '0px' },
    );
    observateur.observe(attente);
    return () => observateur.disconnect();
  }, []);

  if (approchee) return children;

  return (
    <>
      <noscript>{children}</noscript>
      <span ref={observer} className="c-photo__attente" />
    </>
  );
}
