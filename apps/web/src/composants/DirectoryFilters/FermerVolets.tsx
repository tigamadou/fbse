'use client';

import { type ReactNode, useEffect, useRef } from 'react';

/**
 * Au-delà de son point de rupture, un volet est dans la page et son bouton disparaît. Resté ouvert, il demeurerait dans
 * la couche supérieure, posé en haut de la page : il se ferme. La feuille de style reste seule à connaître les largeurs.
 */
export function FermerVolets(): ReactNode {
  const repere = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const racine = repere.current!.parentElement!;
    const fermer = () => {
      for (const volet of racine.querySelectorAll<HTMLElement>('[popover]')) {
        // Sans « popover », le sélecteur « :popover-open » lèverait une erreur
        if (!volet.hidePopover || !volet.matches(':popover-open')) continue;
        const bouton = racine.querySelector(`[popovertarget="${volet.id}"]`)!;
        if (bouton.getClientRects().length === 0) volet.hidePopover();
      }
    };
    window.addEventListener('resize', fermer);
    return () => window.removeEventListener('resize', fermer);
  }, []);

  return <span ref={repere} hidden />;
}
