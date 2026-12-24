'use client';

import { type ComponentProps, type ReactNode, useCallback, useState } from 'react';
import { Photo } from './Photo';

type Proprietes = Omit<ComponentProps<typeof Photo>, 'prioritaire'>;

/**
 * `c-photo` demandée seulement à son entrée dans l'écran, sans l'avance que prend `loading="lazy"`. Sans JavaScript, le
 * `noscript` la montre ; avec, le navigateur le lit comme du texte et ne demande rien. À poser dans une case qui réserve
 * sa taille.
 */
export function PhotoALApproche(proprietes: Proprietes): ReactNode {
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

  if (approchee) return <Photo {...proprietes} />;

  return (
    <>
      <noscript>
        <Photo {...proprietes} />
      </noscript>
      <span ref={observer} className="c-photo__attente" />
    </>
  );
}
