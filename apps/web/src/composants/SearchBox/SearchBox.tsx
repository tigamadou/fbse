'use client';

import Form from 'next/form';
import { type ReactNode, useEffect, useId, useRef } from 'react';
import './search-box.scss';

type Proprietes = {
  /** Adresse de la page des résultats, déjà localisée */
  action: string;
  libelle: string;
  bouton: string;
  valeur?: string;
  /** Paramètres à garder dans la recherche, comme le filtre actif */
  caches?: Record<string, string | string[]>;
};

/** Recherche dans une liste : un formulaire ordinaire sans JavaScript, sans rechargement avec. */
export function SearchBox({ action, libelle, bouton, valeur, caches = {} }: Proprietes): ReactNode {
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);
  const appliquee = useRef(valeur);

  // Le champ n'est pas contrôlé et survit à la navigation : il suit l'adresse quand elle change. Pas de « key », qui le
  // recréerait et ferait perdre le focus après l'envoi. Au montage, rien n'est écrit : la frappe d'avant reste.
  useEffect(() => {
    if (appliquee.current === valeur) return;
    appliquee.current = valeur;
    champ.current!.value = valeur ?? '';
  }, [valeur]);

  return (
    <Form className="c-search-box" action={action} role="search" scroll={false} prefetch={false}>
      {Object.entries(caches).flatMap(([nom, contenu]) =>
        [contenu].flat().map((v, rang) => <input key={`${nom}-${rang}`} type="hidden" name={nom} value={v} />),
      )}
      <label className="u-sr-only" htmlFor={id}>
        {libelle}
      </label>
      <input
        id={id}
        ref={champ}
        className="c-search-box__champ"
        type="search"
        name="q"
        maxLength={100}
        placeholder={libelle}
        defaultValue={valeur ?? ''}
      />
      <button className="c-search-box__bouton" type="submit" aria-label={bouton}>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
      </button>
    </Form>
  );
}
