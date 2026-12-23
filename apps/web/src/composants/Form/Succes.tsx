'use client';

import { type ReactNode, useEffect, useId, useRef } from 'react';
import './form.scss';

export function Succes({ titre, focaliser, children }: { titre: string; focaliser?: boolean; children: ReactNode }) {
  const idTitre = useId();
  const succes = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focaliser) succes.current?.focus();
  }, [focaliser]);

  return (
    <div
      className="c-form__succes"
      ref={succes}
      tabIndex={-1}
      role="group"
      aria-labelledby={idTitre}
      autoFocus={focaliser}
    >
      <span className="c-form__pastille" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m4 10.5 4 4 8-9" />
        </svg>
      </span>
      <h2 className="c-form__titre-succes" id={idTitre}>
        {titre}
      </h2>
      <div className="c-form__texte">{children}</div>
    </div>
  );
}
