'use client';

import { type ReactNode, useState, useSyncExternalStore } from 'react';
import { Button } from '@/composants/Button/Button';
import { Dialog } from '@/composants/Dialog/Dialog';

type Textes = { declencheur: string; titre: string; sousTitre?: string; fermer: string };

const sansAbonnement = () => () => {};

/** Un déclencheur et son dialogue : le parent porte l'état. Les textes viennent de la page. */
export function Demonstration({ textes, children }: { textes: Textes; children: ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  // Avant hydratation, le déclencheur ne ferait rien : il reste désactivé
  const hydrate = useSyncExternalStore(
    sansAbonnement,
    () => true,
    () => false,
  );

  return (
    <>
      <Button variante="secondaire" disabled={!hydrate} onClick={() => setOuvert(true)}>
        {textes.declencheur}
      </Button>
      <Dialog
        ouvert={ouvert}
        onFermer={() => setOuvert(false)}
        titre={textes.titre}
        sousTitre={textes.sousTitre}
        libelleFermer={textes.fermer}
      >
        {children}
      </Dialog>
    </>
  );
}
