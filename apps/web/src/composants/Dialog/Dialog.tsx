'use client';

import { type ReactNode, useEffect, useId, useRef } from 'react';
import './dialog.scss';

type Proprietes = {
  ouvert: boolean;
  onFermer: () => void;
  titre: string;
  sousTitre?: ReactNode;
  libelleFermer: string;
  children: ReactNode;
};

/** Modale, ou feuille en bas sur petit écran. Le parent porte l'état : `onFermer` lui demande de fermer. */
export function Dialog({ ouvert, onFermer, titre, sousTitre, libelleFermer, children }: Proprietes) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const appuiSurVoile = useRef(false);
  const id = useId();
  const idTitre = `${id}-titre`;
  const idSousTitre = `${id}-sous-titre`;

  // Toujours monté, et jamais d'attribut « open » en JSX : le navigateur retient le focus et le rend à la fermeture
  useEffect(() => {
    const element = dialogue.current;
    if (!element || element.open === ouvert) return;
    if (ouvert) element.showModal();
    else element.close();
  }, [ouvert]);

  return (
    // Le clavier ferme par Échap, géré par le navigateur
    <dialog
      ref={dialogue}
      className="c-dialog"
      aria-labelledby={idTitre}
      aria-describedby={sousTitre ? idSousTitre : undefined}
      // Fermeture venue du navigateur seulement : quand le parent ferme, « ouvert » est déjà faux
      onClose={(evenement) => {
        if (ouvert && !evenement.currentTarget.open) onFermer();
      }}
      // Le voile est le dialogue lui-même : appui et relâchement doivent le viser tous les deux, car le clic vise
      // sinon leur ancêtre commun, le dialogue
      onPointerDown={(evenement) => {
        appuiSurVoile.current = evenement.target === evenement.currentTarget;
      }}
      onPointerUp={(evenement) => {
        appuiSurVoile.current &&= evenement.target === evenement.currentTarget;
      }}
      onClick={(evenement) => {
        if (appuiSurVoile.current && evenement.target === evenement.currentTarget) onFermer();
      }}
    >
      <div className="c-dialog__cadre">
        <span className="c-dialog__poignee" aria-hidden="true" />
        <div className="c-dialog__entete">
          <h2 className="c-dialog__titre" id={idTitre}>
            {titre}
          </h2>
          {/* Un « div » : un sous-titre fait de blocs serait invalide dans un paragraphe */}
          {sousTitre && (
            <div className="c-dialog__sous-titre" id={idSousTitre}>
              {sousTitre}
            </div>
          )}
          <button type="button" className="c-dialog__fermer" aria-label={libelleFermer} onClick={onFermer}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
        {/* Focalisable pour défiler au clavier ; le bouton, avant lui, reçoit le focus à l'ouverture */}
        <div className="c-dialog__contenu" tabIndex={0}>
          {children}
        </div>
      </div>
    </dialog>
  );
}
