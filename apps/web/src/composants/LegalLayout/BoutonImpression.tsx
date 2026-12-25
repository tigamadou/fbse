'use client';

import { type ReactNode, useSyncExternalStore } from 'react';
import { Button } from '@/composants/Button/Button';

const sansAbonnement = () => () => {};

/** Ouvre la fenêtre d'impression du navigateur, qui sait aussi enregistrer en PDF. */
export function BoutonImpression({ libelle }: { libelle: string }): ReactNode {
  // Sans JavaScript, rien ne pourrait l'ouvrir : pas de bouton mort
  const hydrate = useSyncExternalStore(
    sansAbonnement,
    () => true,
    () => false,
  );
  if (!hydrate) return null;

  return (
    <Button variante="secondaire" taille={44} className="c-legal-layout__imprimer" onClick={() => window.print()}>
      {libelle}
    </Button>
  );
}
