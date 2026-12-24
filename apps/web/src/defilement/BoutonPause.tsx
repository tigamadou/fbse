'use client';

import { type ReactNode, useSyncExternalStore } from 'react';
import './bouton-pause.scss';

type Proprietes = { enPause: boolean; onBascule(): void; libelles: { pause: string; reprendre: string } };

const sansAbonnement = () => () => {};

/** Arrête et relance un défilement automatique (WCAG 2.2.2). Son nom dit l'action possible. */
export function BoutonPause({ enPause, onBascule, libelles }: Proprietes): ReactNode {
  // Sans JavaScript, rien ne défile : pas de bouton mort
  const hydrate = useSyncExternalStore(
    sansAbonnement,
    () => true,
    () => false,
  );
  if (!hydrate) return null;

  return (
    <button
      type="button"
      className="c-bouton-pause"
      aria-label={enPause ? libelles.reprendre : libelles.pause}
      onClick={onBascule}
    >
      <svg className="c-bouton-pause__icone" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        {enPause ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h4v14H7zM13 5h4v14h-4z" />}
      </svg>
    </button>
  );
}
