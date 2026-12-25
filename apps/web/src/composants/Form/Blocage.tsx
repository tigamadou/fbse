'use client';

import { type ReactNode, useEffect, useId, useRef } from 'react';
import './form.scss';

/** Refus qui ne tient à aucun champ : il prend la place et le focus du résumé des erreurs. */
export function Blocage({ titre, focaliser, children }: { titre: string; focaliser?: boolean; children: ReactNode }) {
  const idTitre = useId();
  const bloc = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focaliser) bloc.current?.focus();
  }, [focaliser]);

  return (
    // autoFocus : l'attribut du HTML serveur est le seul moyen de donner le focus sans JavaScript
    <div
      className="c-form__resume"
      ref={bloc}
      tabIndex={-1}
      role="group"
      aria-labelledby={idTitre}
      autoFocus={focaliser}
    >
      <h2 className="c-form__titre-resume" id={idTitre}>
        {titre}
      </h2>
      {children}
    </div>
  );
}
