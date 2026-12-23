'use client';

import { type TextareaHTMLAttributes, useState } from 'react';

/** Zone de texte et son compteur. Sans JavaScript, le compteur reste à la longueur initiale. */
export function ZoneTexte({
  attributs,
  maxLength,
}: {
  attributs: TextareaHTMLAttributes<HTMLTextAreaElement>;
  maxLength: number;
}) {
  const [longueur, setLongueur] = useState(String(attributs.defaultValue ?? '').length);

  return (
    <>
      <textarea
        {...attributs}
        maxLength={maxLength}
        onInput={(e) => {
          setLongueur(e.currentTarget.value.length);
          attributs.onInput?.(e);
        }}
      />
      {/* Sans aria-live : il serait relu à chaque frappe */}
      <span className="c-field__compteur" id={`${attributs.id}-compteur`}>
        {longueur} / {maxLength}
      </span>
    </>
  );
}
