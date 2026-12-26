'use client';

import { type ReactNode, useSyncExternalStore } from 'react';
import { Button } from '@/composants/Button/Button';

const sansAbonnement = () => () => {};

/** Ouvre la fenêtre d'impression du navigateur, qui sait aussi enregistrer en PDF. */
export function BoutonImpression({ libelle }: { libelle: string }): ReactNode {
  // Sans JavaScript, rien ne pourrait l'ouvrir : le serveur ne rend pas de bouton mort, seulement un gabarit invisible
  // du même dessin, qui tient sa place (largeur comprise) pour que rien ne bouge à l'hydratation
  const hydrate = useSyncExternalStore(
    sansAbonnement,
    () => true,
    () => false,
  );
  if (!hydrate) {
    return (
      <span className="c-button c-button--secondaire c-button--44 c-legal-layout__place" aria-hidden="true">
        {libelle}
      </span>
    );
  }

  return (
    <Button variante="secondaire" taille={44} className="c-legal-layout__imprimer" onClick={() => window.print()}>
      {libelle}
    </Button>
  );
}
