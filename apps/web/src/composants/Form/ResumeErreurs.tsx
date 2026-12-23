'use client';

import { useEffect, useId, useRef } from 'react';
import type { ErreurChamp } from './etat';
import './form.scss';

export function ResumeErreurs({
  titre,
  erreurs,
  focaliser,
}: {
  titre: string;
  erreurs: ErreurChamp[];
  focaliser?: boolean;
}) {
  const idTitre = useId();
  const resume = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focaliser) resume.current?.focus();
  }, [focaliser]);

  return (
    // autoFocus : l'attribut du HTML serveur est le seul moyen de donner le focus sans JavaScript
    <div
      className="c-form__resume"
      ref={resume}
      tabIndex={-1}
      role="group"
      aria-labelledby={idTitre}
      autoFocus={focaliser}
    >
      <h2 className="c-form__titre-resume" id={idTitre}>
        {titre}
      </h2>
      <ul>
        {erreurs.map(({ champ, message }) => (
          <li key={champ}>
            <a href={`#champ-${champ}`} onClick={() => document.getElementById(`champ-${champ}`)?.focus()}>
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
