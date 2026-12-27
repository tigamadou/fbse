'use client';

import { type MouseEvent, type ReactNode, useState, useSyncExternalStore } from 'react';
import { Dialog } from '@/composants/Dialog/Dialog';
import './qr-groupe.scss';

type Proprietes = {
  /** `/qr/k/<code>/<service>`, localisé */
  pleinEcran: string;
  /** `/qr/k/<code>/<service>.svg` */
  image: string;
  /** Affichée, sans schéma */
  adresse: string;
  /** Nom de la communauté */
  titre: string;
  fiche?: string;
  libelles: { ouvrir: string; fermer: string; image: string; consigne: string; fiche: string };
};

const sansAbonnement = () => () => {};

/** Icône QR d'une carte et sa modale. Sans JavaScript, l'icône mène au plein écran. */
export function QrGroupe({ pleinEcran, image, adresse, titre, fiche, libelles }: Proprietes): ReactNode {
  const [ouvert, setOuvert] = useState(false);
  // Avant hydratation, l'icône n'est qu'un lien : elle n'annonce pas de dialogue
  const hydrate = useSyncExternalStore(
    sansAbonnement,
    () => true,
    () => false,
  );

  function ouvrir(evenement: MouseEvent) {
    const { button, ctrlKey, metaKey, shiftKey, altKey } = evenement;
    // Nouvel onglet, nouvelle fenêtre ou enregistrement : le lien garde son effet
    if (button !== 0 || ctrlKey || metaKey || shiftKey || altKey) return;
    evenement.preventDefault();
    setOuvert(true);
  }

  return (
    <>
      <a
        className="c-community-directory__qr"
        href={pleinEcran}
        aria-label={libelles.ouvrir}
        aria-haspopup={hydrate ? 'dialog' : undefined}
        onClick={ouvrir}
      >
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 20h1" />
        </svg>
      </a>
      <Dialog ouvert={ouvert} onFermer={() => setOuvert(false)} titre={titre} libelleFermer={libelles.fermer}>
        <div className="c-community-directory__modale">
          {/* Montée à l'ouverture seulement : les codes ne partent pas tous avec la page */}
          {ouvert && (
            // eslint-disable-next-line @next/next/no-img-element -- SVG produit par le site, à la demande
            <img className="c-community-directory__code" src={image} width={240} height={240} alt={libelles.image} />
          )}
          <p className="c-community-directory__adresse">{adresse}</p>
          <p>{libelles.consigne}</p>
          {fiche && (
            <a className="c-community-directory__fiche" href={fiche}>
              {libelles.fiche}
            </a>
          )}
        </div>
      </Dialog>
    </>
  );
}
