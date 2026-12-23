'use client';

import { type ReactNode, useEffect, useId, useRef } from 'react';
import { rendreInerte } from './inerte';

const FOCALISABLES = 'a[href], button:not(:disabled)';

/**
 * Bouton et panneau du menu. Le navigateur les ouvre et les ferme (API Popover, Échap compris), sans JavaScript ;
 * le script ajoute `aria-expanded`, l'inertie de la page, le blocage du défilement et la boucle du focus.
 */
export function MenuMobile({ libelle, children }: { libelle: string; children: ReactNode }) {
  const id = useId();
  const refBouton = useRef<HTMLButtonElement>(null);
  const refPanneau = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bouton = refBouton.current!;
    const panneau = refPanneau.current!;
    const entete = bouton.closest('header')!;
    let liberer: (() => void) | null = null;

    const boucler = (evenement: KeyboardEvent) => {
      if (evenement.key !== 'Tab') return;
      // Ce qui n'est pas affiché à cette largeur ne prend pas le focus
      const cibles = Array.from(entete.querySelectorAll<HTMLElement>(FOCALISABLES)).filter(
        (cible) => cible.checkVisibility?.() ?? true,
      );
      const bord = evenement.shiftKey ? cibles[0] : cibles.at(-1);
      if (document.activeElement !== bord && entete.contains(document.activeElement)) return;
      evenement.preventDefault();
      (evenement.shiftKey ? cibles.at(-1) : cibles[0])?.focus();
    };

    const ouvrir = () => {
      window.scrollTo(0, 0);
      bouton.setAttribute('aria-expanded', 'true');
      document.documentElement.classList.add('is-menu-ouvert');
      const retirer = rendreInerte(entete);
      document.addEventListener('keydown', boucler);
      liberer = () => {
        retirer();
        document.removeEventListener('keydown', boucler);
        document.documentElement.classList.remove('is-menu-ouvert');
        bouton.setAttribute('aria-expanded', 'false');
      };
    };
    const defaire = () => {
      liberer?.();
      liberer = null;
    };

    const basculer = (evenement: Event) => {
      defaire();
      if ((evenement as ToggleEvent).newState === 'open') ouvrir();
      else bouton.focus();
    };
    const suivre = (evenement: Event) => {
      if (!liberer || !(evenement.target as Element).closest('a')) return;
      panneau.hidePopover();
      // « toggle » arrive trop tard si la page change aussitôt
      defaire();
    };
    const redimensionner = () => {
      // Le bouton n'existe plus en grand écran : un menu resté ouvert y serait sans issue
      if (!liberer || getComputedStyle(bouton).display !== 'none') return;
      panneau.hidePopover();
      defaire();
      entete.querySelector<HTMLElement>('a[href]')?.focus();
    };

    bouton.setAttribute('aria-expanded', 'false');
    // Ouvert avant que le script n'arrive ; un navigateur sans Popover ignore ce sélecteur et lève une erreur
    try {
      if (panneau.matches(':popover-open')) ouvrir();
    } catch {}

    panneau.addEventListener('toggle', basculer);
    panneau.addEventListener('click', suivre);
    window.addEventListener('resize', redimensionner);
    return () => {
      defaire();
      panneau.removeEventListener('toggle', basculer);
      panneau.removeEventListener('click', suivre);
      window.removeEventListener('resize', redimensionner);
    };
  }, []);

  return (
    <>
      <button
        ref={refBouton}
        type="button"
        className="c-menu-mobile__bouton"
        popoverTarget={id}
        aria-controls={id}
        aria-label={libelle}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path className="c-menu-mobile__barres" d="M4 7h16M4 12h16M4 17h16" />
          <path className="c-menu-mobile__croix" d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      <div ref={refPanneau} id={id} popover="auto" className="c-menu-mobile__panneau">
        {children}
      </div>
    </>
  );
}
